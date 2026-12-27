import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { useThemePalette } from '@/hooks/useThemePalette';
import { fetchAuthMode, loginWithEmail, loginWithIartySso } from '@/lib/authApi';
import { clearNotice, setSession } from '@/store/authSlice';
import type { AppDispatch, RootState } from '@/store';
import type { AuthModeInfo } from '@/types/auth';

export default function SignInScreen() {
  const { colors } = useThemePalette();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const notice = useSelector((s: RootState) => s.auth.notice);

  const [mode, setMode] = useState<AuthModeInfo | null>(null);
  const [modeError, setModeError] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ssoLoading, setSsoLoading] = useState(false);

  const loadMode = () => {
    setModeError(false);
    fetchAuthMode()
      .then(setMode)
      .catch(() => {
        setModeError(true);
        // Match production default (iarty_sso) so cold-start failures don't expose disabled local form.
        setMode({ authMode: 'iarty_sso', paymentProvider: 'iarty', iartySsoEnabled: true, localAuthEnabled: false });
      });
  };

  useEffect(() => {
    loadMode();
  }, []);

  const showLocal = mode ? mode.localAuthEnabled : false;
  const showSso = mode ? mode.iartySsoEnabled : true;

  async function handleLogin() {
    setError(null);
    dispatch(clearNotice());
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      const data = await loginWithEmail(email.trim().toLowerCase(), password);
      dispatch(setSession({ user: data.user, accessToken: data.accessToken }));
    } catch (err) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : null;
      setError(msg || 'Gagal login. Periksa koneksi & kredensial.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSso() {
    setError(null);
    dispatch(clearNotice());
    setSsoLoading(true);
    try {
      const data = await loginWithIartySso();
      if (data) {
        dispatch(setSession({ user: data.user, accessToken: data.accessToken }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login SSO gagal.');
    } finally {
      setSsoLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 36, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.hanzi, { color: colors.primary }]}>学中文</Text>
          <Text style={[styles.title, { color: colors.text }]}>XueMandarin</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Masuk untuk melanjutkan progres HSK & SRS.
          </Text>
          {modeError && (
            <AppButton label="Muat Ulang Mode Login" variant="ghost" onPress={loadMode} />
          )}
        </View>

        {(notice || error) && (
          <View style={[styles.banner, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
            <Text style={[styles.bannerText, { color: colors.danger }]}>{error || notice}</Text>
            {modeError && (
            <AppButton label="Muat Ulang Mode Login" variant="ghost" onPress={loadMode} />
          )}
        </View>
        )}

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {showSso && (
            <AppButton
              label="Masuk dengan Akun IARTY"
              onPress={handleSso}
              loading={ssoLoading}
              variant={showLocal ? 'secondary' : 'primary'}
            />
          )}

          {showLocal && (
            <>
              <AppInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="nama@email.com"
              />
              <AppInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
                placeholder="Minimal 8 karakter"
              />
              <AppButton label="Masuk" onPress={handleLogin} loading={loading} />
            </>
          )}
          {modeError && (
            <AppButton label="Muat Ulang Mode Login" variant="ghost" onPress={loadMode} />
          )}
        </View>

        {showLocal && (
          <View style={styles.footer}>
            <Text style={{ color: colors.textMuted }}>Belum punya akun? </Text>
            <Link href="/(auth)/sign-up" style={[styles.link, { color: colors.primary }]}>
              Daftar
            </Link>
            {modeError && (
            <AppButton label="Muat Ulang Mode Login" variant="ghost" onPress={loadMode} />
          )}
        </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
    gap: 20,
  },
  header: {
    alignItems: 'center',
    gap: 6,
  },
  hanzi: {
    fontSize: 40,
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
  },
  banner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  bannerText: {
    fontSize: 14,
  },
  card: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    gap: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  link: {
    fontWeight: '600',
  },
});
