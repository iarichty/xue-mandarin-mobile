# XueMandarin Mobile (Android / Expo)

Expo SDK 58 + Expo Router + TypeScript app connecting directly to `backend/`.

## Local Setup

```bash
cp .env.example .env
# Set EXPO_PUBLIC_API_URL (Android emulator: http://10.0.2.2:5000/api, real device: http://<LAN_IP>:5000/api)
npm install --legacy-peer-deps
npx expo start
```

## Type Check

```bash
npx tsc --noEmit
```

## Android Build (EAS Cloud — no macOS needed)

```bash
npx eas-cli login
# Internal test APK
npx eas-cli build --platform android --profile preview
# Play Store AAB
npx eas-cli build --platform android --profile production
```

## Backend Prerequisites

Apply Prisma migration for `DevicePushToken` and `MobileAuthCode`:

```bash
cd ../backend
npx prisma migrate dev --name add_mobile_auth_and_push
```

## Play Store Release Checklist

- Add `extra.eas.projectId` in `app.json` (auto-filled by `eas init`) for Expo Push.
- Configure FCM v1 credentials in EAS for Android push notifications.
- Integrate Google Play Billing (e.g. RevenueCat `react-native-purchases`) + backend webhook before Play Store production submission.
- Add native Google Sign-In (`@react-native-google-signin/google-signin`) with Web Client ID if `AUTH_MODE` is `local`/`hybrid`.
