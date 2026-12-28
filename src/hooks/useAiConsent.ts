import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/useAuth";
import {
  AI_CONSENT_KEY,
  AI_CONSENT_VERSION,
  clearLocalAiConsent,
  readLocalAiConsent,
  resolveAiConsent,
  writeLocalAiConsent,
  type AiConsentRecord,
  type AiConsentStatus,
} from "@/lib/aiConsent";

/**
 * AI consent gate. For signed-in users the server copy in user_state is
 * authoritative (edge functions enforce it); the local cache mirrors it so
 * the UI can reflect the saved choice. A device-local choice is never
 * copied onto a different account.
 */
export function useAiConsent() {
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState<AiConsentStatus>("unknown");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setStatus(resolveAiConsent(readLocalAiConsent()));
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setStatus("unknown");
    Promise.resolve(supabase
      .from("user_state")
      .select("value")
      .eq("user_id", user.id)
      .eq("key", AI_CONSENT_KEY)
      .maybeSingle())
      .then(({ data }) => {
        if (cancelled) return;
        const server = data?.value as unknown as AiConsentRecord | undefined;
        if (server && typeof server.granted === "boolean" && server.version === AI_CONSENT_VERSION) {
          writeLocalAiConsent(server.granted, server.at ?? Date.now());
          setStatus(resolveAiConsent(server));
        } else {
          // No valid server choice: do not reuse a choice made by another
          // account on this device. Ask this account explicitly instead.
          clearLocalAiConsent();
          setStatus("unknown");
        }
      })
      .catch(() => {
        if (cancelled) return;
        clearLocalAiConsent();
        setStatus("unknown");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const setConsent = useCallback(
    async (granted: boolean) => {
      const rec: AiConsentRecord = { granted, version: AI_CONSENT_VERSION, at: Date.now() };
      if (user) {
        // A signed-in user's choice is valid only after the authoritative
        // server write succeeds. Never close the dialog or enable AI first.
        const { error } = await supabase.from("user_state").upsert(
          { user_id: user.id, key: AI_CONSENT_KEY, value: rec as unknown as Json },
          { onConflict: "user_id,key" },
        );
        if (error) throw error;
      }
      writeLocalAiConsent(granted, rec.at);
      setStatus(resolveAiConsent(rec));
    },
    [user],
  );

  const grant = useCallback(() => setConsent(true), [setConsent]);
  const decline = useCallback(() => setConsent(false), [setConsent]);
  const reask = useCallback(() => {
    clearLocalAiConsent();
    setStatus("unknown");
  }, []);

  return { status, granted: status === "granted", loading, grant, decline, reask };
}
