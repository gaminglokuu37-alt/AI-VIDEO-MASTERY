# Android Release APK Build & Signing Guide

> **Environment Note:** Flutter SDK, Java JDK 17, and Android SDK (`sdkmanager` / Gradle) are not installed on this local machine, so an `.apk` binary is not pre-compiled here. You can build it automatically in the cloud via **GitHub Actions** or locally using the steps below.

---

## Option A: Automatic Cloud Build via GitHub Actions (Recommended)

This repository includes [`.github/workflows/build-android-apk.yml`](../.github/workflows/build-android-apk.yml), which:
1. Sets up **Java 17**, **Android SDK**, and **Flutter (stable)**.
2. Bootstraps any missing Android Gradle wrapper files in `android_app/` while preserving `AndroidManifest.xml` and `android/app/build.gradle.kts`.
3. Runs `flutter build apk --release`.
4. Copies the output APK to `web/storage/apk/ai-video-mastery-release.apk`.
5. Uploads `ai-video-mastery-release-apk` as a downloadable GitHub Actions workflow artifact and commits `web/storage/apk/ai-video-mastery-release.apk` back to `main` with `[skip ci]`.

### Optional GitHub Repository Secrets for Release Signing
Add these secrets in **GitHub → Settings → Secrets and variables → Actions** for Play-Store / release-key signing:
- `ANDROID_KEYSTORE_BASE64`: Base64-encoded `avm-release-keystore.jks`
- `ANDROID_KEYSTORE_PASSWORD`: Keystore password
- `ANDROID_KEY_PASSWORD`: Key password
- `ANDROID_KEY_ALIAS`: Key alias (e.g. `avm-release-key`)
- `AVM_API_URL`: Deployed backend URL (e.g. `https://your-backend-domain.com`)
- `ANDROID_APP_CLIENT_SECRET`: Matches `ANDROID_APP_CLIENT_SECRET` on your backend

*(If keystore secrets are not set yet, the workflow still builds an installable release APK signed with the default debug config.)*

---

## Option B: Local Build & Signing

### 1. Prerequisites
1. Install **Flutter SDK** (3.24+ / Dart 3.4+) and add `flutter\bin` to `PATH`.
2. Install **Java JDK 17** and **Android Studio** (Android SDK API 35 & Build-Tools).
3. Run `flutter doctor --android-licenses` and accept all licenses.

### 2. Bootstrap Android Wrapper Files (First Time Only)
From `android_app/`:
```bash
cp android/app/build.gradle.kts /tmp/build.gradle.kts
cp android/app/src/main/AndroidManifest.xml /tmp/AndroidManifest.xml
flutter create --platforms=android --org com.aivideomastery --project-name ai_video_mastery .
cp /tmp/build.gradle.kts android/app/build.gradle.kts
cp /tmp/AndroidManifest.xml android/app/src/main/AndroidManifest.xml
```

### 3. Generate a Release Signing Keystore
From `android_app/android/`:
```bash
keytool -genkey -v -keystore avm-release-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias avm-release-key
```
Copy `android_app/android/key.properties.example` to `android_app/android/key.properties` and fill in your keystore passwords.

### 4. Build the Signed Release APK
From `android_app/`:
```bash
flutter pub get
flutter build apk --release \
  --dart-define=AVM_API_URL=https://YOUR_DEPLOYED_DOMAIN.com \
  --dart-define=AVM_APP_SECRET=YOUR_ANDROID_APP_CLIENT_SECRET
```
The built APK is output at:
`android_app/build/app/outputs/flutter-apk/app-release.apk`

### 5. Publish to Website Download System
1. Copy `app-release.apk` to `web/storage/apk/ai-video-mastery-release.apk` (or upload to your Supabase `apk-releases` bucket).
2. In **Admin Dashboard → App Versions**, update or publish the release version metadata (`versionName`, `versionCode`, `fileSize`, `releaseNotes`, `apkUrl`).
