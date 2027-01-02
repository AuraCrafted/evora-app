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

## Coach and Journeys Sandbox investigation
- [x] Read the supplied iPhone errors; they do not reveal the response status or exact rejection reason.
- [x] Confirm live Coach and Journeys both return HTTP 200 with isolated Sandbox access and server-recorded AI consent; no model changes or deployments.
- [x] Remove temporary diagnostic access and consent records.
- [x] Fix server-authoritative consent saves, stale account/device consent, dialog save errors and manual retries, and consent-specific recovery in Coach/Journeys.
- [x] Verify 55 regression tests, hook-order lint, clean build, and failed-save recovery on an iPhone-sized browser with simulated requests.
- [x] Match the phone test to the user-identified demo account: Apple Sandbox Evolve record exists, expired at 2026-12-27 22:55:56 UTC; no server AI-consent record at the 2026-12-28 check. Latest saved Coach user message was at 22:50:02 UTC, before expiry, so current expiry alone does not explain that earlier failure; its exact response remains unavailable. Do not grant consent or extend Apple access manually.
- [ ] Delete the isolated diagnostic login/profile (account 0da28ca3-6454-4867-8217-9cb11e038397) — access and consent removed, but its session was lost before account deletion; needs an account-management capability.
- [ ] Ship the new client recovery changes to the installed iOS app — requires a fresh iOS archive; publishing alone does not update the installed app.

## Replacement iOS release preparation
- [x] Confirm the consent fixes and tracked StoreKit bridge are present; preserve authentication and subscription architecture.
- [x] Run hook-order lint and all 55 tests; compile the production web bundle.
- [x] Package and smoke-check the production web bundle for the existing Mac checkout: compiled sign-in manual retries and public privacy screen pass in an iPhone-sized browser; ZIP integrity and checksums verified. Bundle and Mac archive instructions delivered; no signed IPA produced.
- [x] Copy updated web assets into the actual uploaded Build 18 project with cap copy ios; verify all non-generated native files remain byte-identical. No native project regeneration or dependency migration.
- [ ] Compile, sign, validate, and submit the replacement archive — requires Xcode on the user's Mac and the existing signing setup; perform native device and Sandbox purchase checks before submission.

## Build 18 targeted investigation
- [x] Inspect actual uploaded native source and bundled consent/error handling; Build 18 lacks confirmed-save and consent-recovery fixes present in current source.
- [x] Inspect backend/function and Gateway logs (no matching entries returned); directly test both functions as the demo account: HTTP 403 with forbidden. Current verified Evolve record is expired, and no account AI consent exists; do not bypass either gate.
- [x] Identify native overlap: runtime explicitly enables status-bar overlay, and uploaded native configuration defaults to overlay. Disable overlay without changing header styling or authentication.
- [x] Run 57 passing tests and hook lint; production build and phone/wide-screen simulated consent-save and Coach/Journeys recovery checks pass. Copy assets into the actual project; verify unchanged signing, identity, product IDs and StoreKit files.
- [x] Deliver complete file-change/test report and targeted replacement package with the original uploaded iOS folder, refreshed assets, minimal native config change, and checksums; signed archive and physical-device checks remain Mac-only.
