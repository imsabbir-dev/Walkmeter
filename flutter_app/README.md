# WalkMeter Offline - Flutter Migration Guide

This folder contains the complete Flutter source code for the **WalkMeter Offline** app.

## How to use this code:

1. **Install Flutter**: Make sure you have the Flutter SDK installed on your machine.
2. **Create a new project**: 
   ```bash
   flutter create walkmeter_offline
   ```
3. **Copy Files**:
   - Replace the `pubspec.yaml` in your new project with the one in this folder.
   - Replace the `lib/` directory contents with the files from `flutter_app/lib/`.
4. **Install Dependencies**:
   ```bash
   flutter pub get
   ```
5. **Run the app**:
   - Connect an Android device with GPS enabled.
   - Run `flutter run`.

## Play Store Requirements:

### 1. Permissions
The app requires the following permissions in `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACTIVITY_RECOGNITION" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
```

### 2. Signing
Before uploading to the Play Store, you must generate a **signing key** and configure your `android/key.properties`.

### 3. Background Services
For professional background tracking on Android 12+, consider adding the `flutter_background_service` package to keep the GPS alive when the app is minimized.

## Features implemented in this code:
- **Offline GPS Tracking**: Using `geolocator`.
- **Steps Counter**: Using `sensors_plus`.
- **Local Persistence**: Using `sqflite` (SQLite).
- **Voice Feedback**: Using `flutter_tts`.
- **Modern UI**: Material 3 + Google Fonts.
