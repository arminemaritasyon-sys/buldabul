# Buldabul Android

Native Android application built with Kotlin and Jetpack Compose. This project does not use WebView, React Native or Expo.

## Requirements

- JDK 17
- Android SDK 35
- Gradle 8.9 (the checked-in Gradle wrapper downloads the matching distribution)

## Build a debug APK locally

From the repository root:

```bash
cd android
./gradlew assembleDebug
```

APK output:

`android/app/build/outputs/apk/debug/app-debug.apk`

On Windows:

```bat
cd android
gradlew.bat assembleDebug
```

## Android Studio

1. Open Android Studio.
2. Choose **Open** and select the repository's `android/` directory.
3. Wait for Gradle sync to finish.
4. Select **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
5. Android Studio shows the generated APK location when the build completes.

## GitHub Actions APK

The `.github/workflows/android.yml` workflow builds on pushes that change `android/**` and can also be started manually from the Actions tab. It uses JDK 17 and runs `./gradlew assembleDebug`. Download the `buldabul-android-debug-apk` artifact from a successful run.

## Design system

The visual foundation lives in:

- `app/src/main/java/com/buldabul/app/ui/theme/Color.kt`
- `app/src/main/java/com/buldabul/app/ui/theme/Type.kt`
- `app/src/main/java/com/buldabul/app/ui/theme/Shape.kt`
- `app/src/main/java/com/buldabul/app/ui/theme/Spacing.kt`
- `app/src/main/java/com/buldabul/app/ui/theme/Theme.kt`
- `app/src/main/java/com/buldabul/app/ui/components/Components.kt`

### Inter font files

To bundle Inter for offline use, place the official static TTF files at:

- `app/src/main/res/font/inter_regular.ttf`
- `app/src/main/res/font/inter_medium.ttf`
- `app/src/main/res/font/inter_semibold.ttf`
- `app/src/main/res/font/inter_bold.ttf`

The current theme uses Android's bundled sans-serif fallback until those four font files are added. No runtime font download is required.

## Backend and data

The existing `MarketplaceRepository`, `CustomerAccountRepository`, and `NeonAuthRepository` remain the data/auth integration points. The public product/video/store feeds continue to use the existing production endpoints; customer cart, favorites and interactions continue to use the existing authenticated endpoints. No API contract was intentionally changed by the visual redesign.

## Build status and release notes

The workflow creates a debug APK, not a Play Store-signed release. Emulator and physical-device testing are not part of this workflow.
