# How to Build APK for Your Expo App

## Prerequisites
1. Make sure you have an internet connection (disable offline mode)
2. Create an Expo account at https://expo.dev if you don't have one

## Step 1: Login to EAS CLI
```bash
npx eas login
```
Enter your Expo account credentials when prompted.

## Step 2: Configure the build (Already done!)
Your `eas.json` is already configured with APK build settings.

## Step 3: Build the APK
Run one of these commands:

### For a preview APK (recommended for testing):
```bash
npx eas build -p android --profile preview-apk
```

### For a regular preview APK:
```bash
npx eas build -p android --profile preview
```

### For production APK:
```bash
npx eas build -p android --profile production
```

## What happens during the build:
1. EAS will upload your code to Expo's build servers
2. The build process takes about 5-15 minutes
3. You'll get a download link for your APK once it's ready
4. You can also find your builds at https://expo.dev

## Alternative: Local Build (if you have Android SDK)
If you have Android Studio and SDK installed:
```bash
npx eas build --platform android --local
```

## Install the APK:
1. Download the APK from the provided link
2. Transfer it to your Android device
3. Enable "Install from unknown sources" in Android settings
4. Install the APK

## Troubleshooting:
- If you get authentication errors, run `npx eas logout` then `npx eas login` again
- Make sure your internet connection is stable during the build
- Check https://expo.dev for build status and logs

## Your Current Configuration:
- App name: mon-app
- Package: com.anonymous.monapp
- Version: 1.0.0
- Project ID: 29b14f69-fecb-479a-8513-5932442463eb
