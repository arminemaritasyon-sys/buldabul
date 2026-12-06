# Buldabul Android

Native Android application foundation built with Kotlin and Jetpack Compose. This project does not embed the website or use WebView.

## Build
`gradle :app:assembleDebug`

## Permissions
- Internet/network access: required for Buldabul services.
- Notifications: requested on Android 13+.
- Location: declared for address/location-assisted experiences; request at point of use.
- Photo selection: use Android Photo Picker (no broad media-library permission).
- Camera: request only when a camera capture flow is implemented.

The initial project foundation is not a feature-complete parity release. Customer and seller flows must be connected to the production APIs and visually validated against the website before release.
