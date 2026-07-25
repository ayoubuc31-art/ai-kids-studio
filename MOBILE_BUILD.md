# Android APK & Google Play AAB Build Instructions

This SaaS application is built with React, Vite, and Firebase, making it completely ready for mobile packaging using **Capacitor**.

## Prerequisites
1. Install Node.js (v18+) & Android Studio.
2. Install Capacitor CLI in the project:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "AI Kids Studio" "com.aikidsstudio.app"
```

## Step 1: Build Web App
```bash
npm run build
```

## Step 2: Add Android Platform
```bash
npx cap add android
npx cap sync
```

## Step 3: Open in Android Studio & Generate APK/AAB
```bash
npx cap open android
```

In Android Studio:
1. Go to **Build** -> **Generate Signed Bundle / APK**.
2. Select **Android App Bundle (AAB)** for Google Play Store upload or **APK** for direct device installation.
3. Choose your release Keystore and build.

## Google Play Billing & AdMob Integration
- Firebase Auth, Firestore, and Stripe/Google Play Billing work directly through WebViews or Capacitor native plugins (`@capacitor-community/admob` and `@capgo/inapp-purchases`).
