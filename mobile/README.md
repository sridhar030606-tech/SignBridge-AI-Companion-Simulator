# SignBridge – Real-Time Sign Language Translator (Mobile Architecture)

SignBridge is an offline-first Android application that leverages on-device machine learning (MediaPipe and TensorFlow Lite) to translate sign language gestures into readable text in real-time.

---

## 📱 System Architecture

The application is structured using **Clean Architecture** and **MVVM** principles:
- **Presentation Layer**: React Native, Navigation, and Zustand stores.
- **AI Core Layer**: Native C++ JSI bindings to access camera frames synchronously in memory. Uses MediaPipe Hands C++ compilation to regress keypoint coordinates and TensorFlow Lite interpreter to classify labels.
- **Storage Layer**: SQLite storage using Write-Ahead Logging (WAL) to run database write threads concurrently with main frame loops.

---

## 🛠️ Offline Build Instructions

### Prerequisites
- Node.js >= 18
- Android SDK toolchain targeting API level 33 (Android 13)
- Android NDK >= r25c
- Java JDK 17

### 1. Install Dependencies
Initialize the packages:
```bash
npm install
```

### 2. Compile Native Binaries & Run App
Execute compilation with CMake and launch the development application on a connected device:
```bash
# Build native CMake targets
cd android
./gradlew assembleDebug

# Boot the React Native server
cd ..
npm run start

# Launch on connected android device
npm run android
```

---

## 📦 APK Production Release & Splitting

To optimize application size, compile architecture-specific APK packages (`arm64-v8a` for modern devices and `armeabi-v7a` for budget/legacy devices). This compresses download size by removing unneeded C++ compiler libs.

### 1. Build Split APKs
Run the release compiler:
```bash
cd android
./gradlew assembleRelease
```
APKs will be generated in `android/app/build/outputs/apk/release/`.

### 2. ProGuard Configuration (`android/app/proguard-rules.pro`)
Ensure the following keep rules are configured to prevent minification from breaking native reflections:
```proguard
# Keep MediaPipe tracking libraries
-keep class com.google.mediapipe.** { *; }

# Keep TensorFlow Lite classification libraries
-keep class org.tensorflow.lite.** { *; }

# Keep Vision Camera processor bindings
-keep class androidx.camera.core.** { *; }
-keep class com.mrousavy.camera.** { *; }
```

---

## 🧪 Running Tests
Run the Jest verification test suite:
```bash
npm run test
```
