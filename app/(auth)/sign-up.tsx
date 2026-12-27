import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useDispatch } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { useThemePalette } from '@/hooks/useThemePalette';
import { registerWithEmail } from '@/lib/authApi';
import { setSession } from '@/store/authSlice';
import type { AppDispatch } from '@/store';

export default function SignUpScreen() {
  const { colors } = useThemePalette();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    setError(null);
    const hasLetter = /[A-Za-z]/.test(password);
    const hasDigit = /\d/.test(password);
    if (name.trim().length < 2 || !email.trim() || password.length < 8 || !hasLetter || !hasDigit) {
      setError('Isi nama (min 2 karakter), email valid, dan password (min 8 karakter, huruf+angka).');
      return;
    }
    setLoading(true);
    try {
      const data = await registerWithEmail(name.trim(), email.trim().toLowerCase(), password);
      dispatch(setSession({ user: data.user, accessToken: data.accessToken }));
    } catch (err) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : null;
      setError(msg || 'Registrasi gagal.');
    } finally {
      setLoading(false);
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
          <Text style={[styles.title, { color: colors.text }]}>Buat Akun</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Mulai belajar Mandarin dari HSK 1 hingga HSK 9.
          </Text>
        </View>

        {error && (
          <View style={[styles.banner, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
            <Text style={{ color: colors.danger, fontSize: 14 }}>{error}</Text>
          </View>
        )}

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <AppInput label="Nama" value={name} onChangeText={setName} placeholder="Nama lengkap" />
          <AppInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="nama@email.com"
          />
          <AppInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Min 8 karakter, huruf & angka"
          />
          <AppButton label="Daftar" onPress={handleRegister} loading={loading} />
        </View>

        <View style={styles.footer}>
          <Text style={{ color: colors.textMuted }}>Sudah punya akun? </Text>
          <Link href="/(auth)/sign-in" style={{ color: colors.primary, fontWeight: '600' }}>
            Masuk
          </Link>
        </View>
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
  card: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    gap: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});
