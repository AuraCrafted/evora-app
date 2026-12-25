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
- [ ] Verify the replacement archived build on physical iPad / iOS Simulator — blocked: Xcode and an iOS device are unavailable in this sandbox.

## Build 17 web crash and native login investigation
- [x] Confirm live bundle still contains the privacy prompt's conditional hook; current source passes the audit.
- [x] Reproduce and fix session restoration rejection and stale-snapshot races; add credential-free auth failure diagnostics.
- [x] Complete browser regression checks and document results: 44 tests, hook lint, signup/password login/logout/restart, consent controls, guest Roll/Journeys, existing-account session, iPhone/iPad browser sizes.
- [ ] Publish the existing web hook fix — awaiting permission to publish.
- [ ] Diagnose and verify native "Load failed" — awaiting Xcode/Web Inspector logs and native testing; no native fix claimed.
