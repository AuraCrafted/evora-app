import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { reportAuthFailure } from "@/lib/authDiagnostics";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let receivedAuthEvent = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      if (!active) return;
      receivedAuthEvent = true;
      setSession(s);
      setUser(s?.user ?? null);
      setLoading(false);
      // Password recovery links land with tokens in the URL hash; route the
      // user to the set-new-password screen when that happens.
      if (event === "PASSWORD_RECOVERY") {
        navigate("/reset-password", { replace: true });
      }
    });
    supabase.auth.getSession().then(({ data: { session: s }, error }) => {
      if (!active) return;
      if (error) reportAuthFailure("session", error);
      // A login/logout event may arrive while restoration is still in flight.
      // Never replace that newer state with the initial snapshot.
      if (!receivedAuthEvent) {
        setSession(s);
        setUser(s?.user ?? null);
      }
    }).catch((error: unknown) => {
      if (active) reportAuthFailure("session", error);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [navigate]);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
