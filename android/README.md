# Buldabul Android

Native Android application built with Kotlin and Jetpack Compose. This project does not use WebView.

## Requirements
- JDK 17
- Android SDK 35
- Gradle 8.9 (the GitHub Actions workflow provisions this automatically)

## Build a debug APK locally

From the repository root:

```bash
cd android
gradle --no-daemon :app:assembleDebug
```

APK output:

`android/app/build/outputs/apk/debug/app-debug.apk`

With Android Studio, open the `android/` folder and choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

## Remote APK build (no local computer needed)

1. Open the repository's Actions tab.
2. Select **Buldabul Native Android**.
3. Run the workflow or push a change to `android/native-phase1`.
4. When the run succeeds, download the `buldabul-native-phase1-apk` artifact.
5. Extract the ZIP; `app-debug.apk` is the installable debug APK.

Workflow: `.github/workflows/android-native.yml`

## Current implementation status

- Compose home screen, product/category rails.
- Native vertical video feed using AndroidX Media3 / ExoPlayer.
- Native cart UI with price, coupon and shipping calculation ported from `data/cartMath.ts`.
- Native product gallery, image zoom, variant selectors and add-to-cart.
- Category/search grid, filter and sort sheets.
- Favorites grid.
- Splash screen, launcher icon and HTTPS App Links.

## Important integration gaps before production release

The existing customer website uses local mock data for customer authentication, cart, favorites, account and catalog in several flows. The Android app currently uses local sample data for some of those screens. A production-ready release still requires real customer APIs and server-side OTP delivery/verification, complete seller/store/order integration, full screen parity against the supplied design references, automated UI tests, and testing on physical Android devices. The debug APK is not a Play Store release build.
