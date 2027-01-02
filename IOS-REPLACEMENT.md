# Evora replacement iOS release — consent recovery

## Prepared here

The production web bundle includes the existing consent recovery fixes, the privacy prompt hook-order fix, and the targeted non-overlay status-bar correction. Hook-order lint and all 57 automated tests pass. Authentication, Apple subscription verification, the native StoreKit bridge, guest access rules, and AI models have not been changed for this release preparation.

This is not a signed iOS app or an App Store archive. The supplied Build 18 iOS project was inspected and copied into a temporary workspace; only its generated web assets and status-bar configuration were updated using `cap copy ios`. Native source, project settings, signing, identity, schemes, icons, StoreKit configuration, and SPM files were verified byte-identical. This Linux environment has no Xcode. The signed archive and device checks must be completed on the Mac. Do not run `cap add ios`, replace the project, or migrate its dependency manager for this update.

## Update the existing Mac project

1. Back up the current Xcode project. Update its web source checkout to the consent-recovery revision, preserving the existing `ios/` folder, app identity, signing team, capabilities, URL schemes, icons, privacy manifest, and native build settings.
2. From that checkout's root, with the existing `ios/` folder present, run:

   ```bash
   bun install --frozen-lockfile
   bun run lint:hooks
   bun run test --maxWorkers=2
   bun run build
   bunx cap sync ios
   bunx cap open ios
   ```

   The build regenerates `dist/` with the fixes; sync copies it into the native app and picks up the tracked `native/evora-storekit` dependency. Do not use `build:dev` or a live-reload server for the submission. Check the sync output includes the `evora-storekit` plugin. Review the native changes from sync before archiving; do not accept unrelated project migrations.
3. Keep the existing marketing version unless intentionally changing it. Set a build number higher than the latest uploaded build shown in App Store Connect; no build number has been guessed or changed here.
4. In Xcode select the existing app scheme and a generic iOS device destination, then use **Product → Archive**. Validate the archive in Organizer, then distribute it to App Store Connect using the existing signing setup.

## Required device checks before submission

- Clean installation: demo-account sign-in, repeated sign-in, sign-out, relaunch and session persistence on iPhone and iPad; no React hook-order crash.
- AI consent: an account with no recorded choice is asked explicitly. Agree only enables AI after the choice saves. A failed save stays visible and can be retried; Not Now and withdrawal keep AI off.
- With an Apple-verified active Evolve Sandbox purchase and saved AI consent, Coach returns a reply and Journeys returns its next question or plan. A missing consent or expired plan shows a useful explanation instead of a generic server error.
- Purchase, restore, cancellation/expiry, and existing subscription access continue to use server-verified Apple transactions. Never extend access or record consent manually to make a test pass.
- Guest Roll/Journeys behavior, privacy notice links, and AI withdrawal remain available as before.

Sandbox subscriptions can expire between test steps. Check access at the time of each AI request, and renew or restore through the normal purchase flow if needed. A replacement app does not itself renew the demo account's subscription or grant consent.

## Verification limits

Automated tests and the production web build are checked here. Native compilation, code signing, real device networking, StoreKit purchases/restores, archive validation, and App Store submission are not verified here. Publishing the website does not update the installed iOS app.

The updated native package contains the original uploaded `ios/` folder with generated web assets refreshed and status-bar overlay disabled. Use it within the same Mac checkout, where its existing relative SPM dependencies resolve to `node_modules/` and `native/evora-storekit/`. Its build number remains 18; choose a new number greater than the latest upload in Xcode before submitting. The accompanying report lists every changed, added, and removed native file. No signed IPA has been produced.