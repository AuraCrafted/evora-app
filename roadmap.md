# Apple Review Fixes (5.1.1(i) / 5.1.2(i))

- [x] 1. Fix missing `isEvolve`/`pickEntitlement` imports in coach-chat + journey-coach
- [x] 2. Server-side AI consent enforcement (user_state `ai_consent`, fail closed) in coach-chat, journey-coach, generate-task
- [x] 3. Consent UI: AiConsentDialog (Agree & Continue / Not Now), Settings withdrawal, removed PrivacyConsent dead end
- [x] 4. Privacy Policy AI disclosures (providers, data categories, consent/withdrawal)
- [x] 5. Tests (30 pass) + typecheck clean + functions deployed + live 401/403/200 verified

Manual steps remaining for the user: App Store Connect App Privacy answers, resubmit build.

## Apple refund policy and support links
- [x] Replace refund guarantee and cancellation wording with Apple's process across policy pages.
- [x] Link directly to Feedback from refund, terms, and privacy pages.
- [x] Verify policy pages and Feedback navigation in the preview (all three links work; no runtime errors).

## Purchase-history privacy wording
- [x] Separate subscription verification/support/fraud/legal use from website analytics in Evora's Privacy Notice.
- [x] Verify the revised notice in the preview (visible after opening screen; no runtime errors; build OK).
- [x] Check AuraCrafted's privacy wording and existing link to Evora's policy.
- [ ] Update AuraCrafted's broad privacy wording — blocked: the other project is read-only here; open its project chat to edit.

## iPad login crash (Guideline 2.1(a))
- [x] Audit all frontend files for conditional hooks and reproduce the confirmed privacy prompt violation in regression tests.
- [x] Move privacy dismissal state before every render guard and add a dedicated hook-order lint command.
- [x] Run regression tests (40 passing), hook-order lint, real signup/password-login/logout, existing-account session/logout, and screen navigation at wide iPad size.
- [x] Document exact files changed, verification limits, and required iOS rebuild.
- [x] User reports clean installation, demo-account login, repeated login, logout, and session persistence passed on iPad Air 11-inch (M4) Simulator; visible requests returned HTTP 200. Independent native testing remains unavailable here.

## Build 17 web crash and native login investigation
- [x] Confirm live bundle still contains the privacy prompt's conditional hook; current source passes the audit.
- [x] Reproduce and fix session restoration rejection and stale-snapshot races; add credential-free auth failure diagnostics.
- [x] Complete browser regression checks and document results: 44 tests, hook lint, signup/password login/logout/restart, consent controls, guest Roll/Journeys, existing-account session, iPhone/iPad browser sizes.
- [ ] Publish the existing web hook fix — awaiting permission to publish.
- [x] Reassess native "Load failed": user reports it is no longer reproducible; supplied refresh-token warning is not evidence of a failed password login. Keep authentication architecture unchanged; collect a failed-request trace only if it recurs.
- [x] Add regression coverage for manual sign-in, signup, and password-reset retries after network failures; no automatic resubmission or production authentication changes.
