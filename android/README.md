# CampusMate AI — Android Studio Project

This `/android` folder is a ready-to-build **Android Studio (Kotlin + Gradle)** project for **CampusMate AI**.

## How to Build the APK in Android Studio

1. Download/export this project to your computer.
2. Open **Android Studio** (Ladybug / 2024.2+ recommended) and select **File > Open**.
3. Choose the **`android`** folder inside this project and wait for Gradle Sync to finish.
4. Click **Build > Build Bundle(s) / APK(s) > Build APK(s)** (or **Run** on an emulator / Android phone).
5. Your APK will be generated at:
   `android/app/build/outputs/apk/debug/app-debug.apk`

## Changing the App URL

To point the Android app to a different deployed URL later, edit `APP_URL` inside `android/app/build.gradle.kts` and rebuild.

## Included Native Features

- Full-screen Material 3 Android shell with Cobalt Blue adaptive app icon
- Persistent local storage & session state on device
- Native Android file & photo picker for Upload & AI Breakdown (PDFs and images)
- Hardware Back button navigation inside the app
- Pull-to-refresh and offline retry screen
- HTTPS-only network security config (keeps `GEMINI_API_KEY` safely on the server, never inside the APK)
