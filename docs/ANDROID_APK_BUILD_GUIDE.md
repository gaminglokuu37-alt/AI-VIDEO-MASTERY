# Android Release APK Build & Signing Guide

> **Environment Note:** Flutter SDK, Java JDK 17, and Android SDK (`sdkmanager` / Gradle) are not installed on the current build machine, so a binary `.apk` file has **not** been pre-compiled here. All Flutter source code, Android manifest, and Gradle release signing configuration are ready under `android_app/`.

## 1. Prerequisites
1. Install **Flutter SDK** (3.24+ / Dart 3.4+) and add `flutter\bin` to `PATH`.
2. Install **Java JDK 17** and **Android Studio** (with Android SDK API 35 & Android SDK Build-Tools).
3. Run `flutter doctor --android-licenses` and accept all licenses.

## 2. Generate a Release Signing Keystore
From `android_app/android/`:
```bash
keytool -genkey -v -keystore avm-release-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias avm-release-key
```
Copy `android_app/android/key.properties.example` to `android_app/android/key.properties` and enter your keystore passwords.

## 3. Build the Signed Release APK
From `android_app/`:
```bash
flutter pub get
flutter build apk --release \
  --dart-define=AVM_API_URL=https://YOUR_DEPLOYED_DOMAIN.com \
  --dart-define=AVM_APP_SECRET=YOUR_ANDROID_APP_CLIENT_SECRET
```
The signed APK is output at:
`android_app/build/app/outputs/flutter-apk/app-release.apk`

## 4. Publish the APK to the Website Download System
1. Copy `app-release.apk` to `web/storage/apk/ai-video-mastery-release.apk` (or upload to your Supabase `apk-releases` bucket).
2. In the **Admin Dashboard → App Versions**, update or publish the new version with `versionName`, `versionCode`, `fileSize`, `releaseNotes`, and `apkUrl` (`/api/apk/download` or the public Supabase Storage URL).
3. Both the `/download-app` webpage and the Android App's built-in **Check for App Updates** button will immediately detect and serve the release.
