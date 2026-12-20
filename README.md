# Learn Clean Energy

An offline-first Android app that teaches clean energy, renewable technology and sustainability to young people, students and beginners.

**Stack:** React 19, TypeScript, Vite, Capacitor 9, IndexedDB (via `idb`), LocalStorage, plain CSS design system.
**No** backend, accounts, analytics, ads, AI APIs, Firebase or Supabase. Everything works without internet after installation.

- App ID: `com.learncleanenergy.app`
- App name: Learn Clean Energy
- Android: minSdk 26 (Android 8.0), target/compile SDK 37

---

## 1. Requirements

| Tool | Version |
| --- | --- |
| Node.js | **24 or newer** (the Capacitor 9 CLI requires it) |
| Android Studio | A current stable release, with Android SDK Platform 37 installed |
| JDK | 21 (bundled with Android Studio) |

## 2. Run it in a browser (fastest way to try it)

```bash
npm install
npm run dev          # http://localhost:5173
```

## 3. Open in Android Studio

```bash
npm install
npm run build        # type-checks and builds the web app into dist/
npx cap sync android # copies dist/ and plugins into the Android project
npx cap open android # opens Android Studio
```

In Android Studio, wait for Gradle sync to finish, choose a device or emulator, and press **Run ▶**.

Every time you change the web code, run `npm run build && npx cap sync android` again (or `npm run cap:sync`).

## 4. Build APKs and App Bundles

### Debug APK (for testing on your own phone)

```bash
cd android
./gradlew assembleDebug          # Windows: gradlew.bat assembleDebug
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`

Or in Android Studio: **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.

### Create a signing key (once)

Release builds must be signed. Keep this file and its passwords safe and **never commit it**; you need the same key for every future update.

```bash
keytool -genkeypair -v -keystore learn-clean-energy.jks -alias lce \
  -keyalg RSA -keysize 2048 -validity 10000
```

### Release APK / AAB with Android Studio (easiest)

**Build → Generate Signed App Bundle or APK…** → choose *Android App Bundle* (for Google Play) or *APK* (for direct install) → select your keystore → *release* → Create.

### Release APK / AAB from the command line

Create `android/keystore.properties` (already ignored by git):

```properties
storeFile=/absolute/path/to/learn-clean-energy.jks
storePassword=YOUR_STORE_PASSWORD
keyAlias=lce
keyPassword=YOUR_KEY_PASSWORD
```

The app's `android/app/build.gradle` reads this file automatically when it exists. Then:

```bash
cd android
./gradlew assembleRelease   # → app/build/outputs/apk/release/app-release.apk
./gradlew bundleRelease     # → app/build/outputs/bundle/release/app-release.aab
```

Before each store release, raise `versionCode` (and `versionName`) in `android/app/build.gradle`.

## 5. Icon and splash screen

Source images are generated from code in `scripts/make-icons.mjs` and Android resources are produced with `@capacitor/assets`:

```bash
npm run assets
```

## 6. Tests

```bash
npm test            # 27 unit tests: formulas, content integrity, database, rewards, backup
npm run typecheck
```

---

## Project structure

```
src/
  content/        Bundled educational content (read-only, typed)
    sources.ts        11 energy sources (7 renewable, 4 non-renewable)
    technologies.ts   26 technologies in 5 categories
    lessons-*.ts      25 lessons in 4 learning paths, each with a knowledge check
    quizzes.ts        9 categories × 3 difficulty levels, 81 questions, 5 question types
    glossary.ts       45 terms
    discover.ts       facts and milestones, environment topics, actions, careers
  db/             IndexedDB schema and data access (user data only)
  lib/
    formulas.ts       pure, tested formulas for simulations and calculators
    progress.ts       XP, levels, streaks, challenges, achievements
    engine.ts         records activity and awards rewards (once only)
    backup.ts         JSON export, validation, merge/replace restore, Markdown notes export
    settings.ts       LocalStorage preferences
    platform.ts       Capacitor wrappers (share sheet, system bars, back button)
  illustrations/  Hand-built SVG illustrations and diagrams (no image files needed)
  screens/        home, onboarding, explore/, learn/, tools/, profile/
  components/     shared UI
android/          Capacitor Android project
tests/            Vitest unit tests
```

## Data architecture

Bundled content lives in TypeScript modules and is never written to the database. User records reference content only by stable ids, so content updates never touch user data.

IndexedDB stores (database `learn-clean-energy`, version 1):

| Store | Key | Holds |
| --- | --- | --- |
| `kv` | `id` | UserProfile (`me`) |
| `lessonProgress` | `lessonId` | status, reading %, knowledge-check score, timestamps |
| `quizAttempts` | `id` | quiz, difficulty, score, per-question results |
| `bookmarks` | `kind:refId` | saved sources, technologies, lessons, terms, facts, careers |
| `notes` | `id` | journal entries (title, content, category, topic, tags, favorite) |
| `achievements` | `id` | unlocked badges |
| `challengeProgress` | `challengeId:period` | completed daily/weekly/milestone challenges |
| `activity` | `id` | learning events; **reward events use deterministic ids** so XP can't be earned twice |
| `recent` | `kind:refId` | recently viewed topics (last 30) |

Migrations: `src/db/db.ts` runs `upgrade()` with a `switch (oldVersion)` that falls through, so a future version adds `case 1:` and existing data is preserved.

LocalStorage holds only small preferences (`lce.settings.v1`) and saved tool inputs (`lce.inputs.*`).

## Privacy and permissions

The app requests no runtime permissions. The only manifest permission is `INTERNET`, which Capacitor's template includes; it is granted silently at install and the app makes no network requests (the Content-Security-Policy only allows the app's own files). Backups are shared through the Android share sheet, so no storage permission is needed.
