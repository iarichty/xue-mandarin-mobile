const rawApiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:5000/api';

export const MobileConfig = {
  apiUrl: rawApiUrl.replace(/\/+$/, ''),
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
  scheme: 'xuemandarin',
  ssoCallbackUrl: 'xuemandarin://auth/callback',
};
