const rawApiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:5000/api';
const rawWebUrl = process.env.EXPO_PUBLIC_WEB_URL || 'https://xuemandarin.pages.dev';

export const MobileConfig = {
  apiUrl: rawApiUrl.replace(/\/+$/, ''),
  webUrl: rawWebUrl.replace(/\/+$/, ''),
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
  scheme: 'xuemandarin',
  ssoCallbackUrl: 'xuemandarin://auth/callback',
};
