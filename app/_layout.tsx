import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/AppButton';
import { store, type AppDispatch, type RootState } from '@/store';
import { clearSession, setSession } from '@/store/authSlice';
import { refreshMobileSession } from '@/lib/api';
import { onSessionLost } from '@/lib/tokenStore';
import { useThemePalette } from '@/hooks/useThemePalette';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function AuthGate() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const segments = useSegments();
  const status = useSelector((s: RootState) => s.auth.status);
  const { colors, isDark } = useThemePalette();
  const [networkBlocked, setNetworkBlocked] = useState(false);

  const bootstrap = useCallback(async () => {
    setNetworkBlocked(false);
    const result = await refreshMobileSession();
    if (result.accessToken && result.user) {
      dispatch(setSession({ user: result.user, accessToken: result.accessToken }));
    } else if (result.reason === 'NETWORK') {
      // Keep stored refresh token intact on transient offline / cold-start errors.
      setNetworkBlocked(true);
    } else {
      dispatch(
        clearSession(
          result.reason === 'SESSION_REVOKED'
            ? 'Sesi Anda telah berakhir karena login di perangkat lain.'
            : null
        )
      );
    }
  }, [dispatch]);

  useEffect(() => {
    bootstrap();

    const unsub = onSessionLost((reason) => {
      queryClient.clear();
      dispatch(
        clearSession(
          reason === 'SESSION_REVOKED'
            ? 'Sesi Anda telah berakhir karena login di perangkat lain.'
            : reason === 'EXPIRED'
            ? 'Sesi berakhir. Silakan login kembali.'
            : null
        )
      );
    });

    const notifSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const url = response.notification.request.content.data?.url;
      if (typeof url === 'string' && url.includes('review')) {
        router.push('/(tabs)/review');
      } else {
        router.push('/(tabs)');
      }
    });

    return () => {
      unsub();
      notifSub.remove();
    };
  }, [bootstrap, dispatch, router]);

  useEffect(() => {
    if (status === 'bootstrapping') return;
    const inAuthGroup = segments[0] === '(auth)';
    if (status === 'authenticated' && inAuthGroup) {
      router.replace('/(tabs)');
    } else if (status === 'unauthenticated' && !inAuthGroup) {
      queryClient.clear();
      router.replace('/(auth)/sign-in');
    }
  }, [status, segments, router]);

  if (status === 'bootstrapping') {
    if (networkBlocked) {
      return (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.bg,
            padding: 24,
            gap: 14,
          }}
        >
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center' }}>
            Koneksi bermasalah
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 14, textAlign: 'center' }}>
            Tidak dapat terhubung ke server. Periksa internet Anda lalu coba lagi.
          </Text>
          <AppButton label="Coba Lagi" onPress={bootstrap} />
          <AppButton
            label="Masuk Ulang"
            variant="ghost"
            onPress={() => {
              setNetworkBlocked(false);
              dispatch(clearSession(null));
            }}
          />
        </View>
      );
    }

    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="level/[level]" options={{ headerShown: true, title: 'Daftar Pelajaran' }} />
        <Stack.Screen name="lesson/[id]" options={{ headerShown: true, title: 'Pelajaran' }} />
        <Stack.Screen name="word/[id]" options={{ headerShown: true, title: 'Latihan Hanzi' }} />
        <Stack.Screen name="tutor" options={{ headerShown: true, title: 'AI Tutor' }} />
        <Stack.Screen name="subscription" options={{ headerShown: true, title: 'Langganan' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <AuthGate />
        </QueryClientProvider>
      </Provider>
    </SafeAreaProvider>
  );
}
