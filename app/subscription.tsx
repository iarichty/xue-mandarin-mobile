import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as WebBrowser from 'expo-web-browser';
import { AppButton } from '@/components/ui/AppButton';
import { ErrorState } from '@/components/ui/ErrorState';
import { MobileConfig } from '@/config/env';
import { useThemePalette } from '@/hooks/useThemePalette';
import { api } from '@/lib/api';
import type { ApiEnvelope } from '@/types/auth';

interface PlanItem {
  id: number;
  code: string;
  name: string;
  description: string | null;
  priceMonthly: number;
  currency: string;
  durationDays: number;
}

interface SubscriptionMe {
  isPremium: boolean;
  plan: { code: string; name: string; priceMonthly: number; currency: string } | null;
  subscription: { status: string; expiresAt: string | null } | null;
}

function formatPrice(amount: number, currency: string) {
  if (amount <= 0) return 'Gratis';
  if (currency === 'IDR') {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  }
  return `${currency} ${amount}`;
}

export default function SubscriptionScreen() {
  const { colors } = useThemePalette();
  const [busyCode, setBusyCode] = useState<string | null>(null);

  const meQ = useQuery({
    queryKey: ['subscription-me'],
    queryFn: async () => {
      const res = await api.get<ApiEnvelope<SubscriptionMe>>('/subscription/me');
      return res.data.data;
    },
  });

  const plansQ = useQuery({
    queryKey: ['plans'],
    queryFn: async () => {
      const res = await api.get<ApiEnvelope<PlanItem[]>>('/plans');
      return res.data.data;
    },
  });

  async function handleCheckout(plan: PlanItem) {
    setBusyCode(plan.code);
    try {
      const res = await api.post<
        ApiEnvelope<{
          provider?: 'iarty' | 'midtrans';
          orderId?: string;
          amount?: number;
          redirectUrl?: string;
          snapToken?: string;
        }>
      >('/subscription/checkout', { planCode: plan.code });
      const data = res.data.data;
      if (data?.redirectUrl) {
        await WebBrowser.openBrowserAsync(data.redirectUrl);
        meQ.refetch();
      } else if (data?.provider === 'iarty') {
        Alert.alert(
          'Transaksi QRIS Dibuat',
          `Order ${data.orderId || ''} sebesar ${formatPrice(data.amount ?? plan.priceMonthly, plan.currency)}. Selesaikan pembayaran QRIS di halaman web.`,
          [
            { text: 'Nanti', style: 'cancel' },
            {
              text: 'Buka Web',
              onPress: () => {
                WebBrowser.openBrowserAsync(`${MobileConfig.webUrl}/pricing`).then(() => {
                  meQ.refetch();
                });
              },
            },
          ]
        );
      } else {
        Alert.alert(
          'Checkout Dibuat',
          'Order dibuat. Lanjutkan pembayaran melalui web XueMandarin atau integrasi Play Billing (rilis Play Store).'
        );
      }
    } catch {
      Alert.alert('Checkout Gagal', 'Tidak dapat memulai pembayaran saat ini.');
    } finally {
      setBusyCode(null);
    }
  }

  if (meQ.isLoading || plansQ.isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (meQ.isError || plansQ.isError) {
    return (
      <ErrorState
        onRetry={() => {
          meQ.refetch();
          plansQ.refetch();
        }}
      />
    );
  }

  const currentCode = meQ.data?.plan?.code;

  return (
    <>
      <Stack.Screen options={{ title: 'Langganan' }} />
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textMuted }]}>Paket Aktif</Text>
          <Text style={[styles.title, { color: colors.text }]}>
            {meQ.data?.plan?.name || 'Gratis'}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 13 }}>
            {meQ.data?.isPremium
              ? `Status: ${meQ.data.subscription?.status || 'active'}`
              : 'Akses HSK dasar. Upgrade untuk membuka semua level & AI Tutor.'}
          </Text>
        </View>

        {(plansQ.data || []).map((plan) => {
          const isCurrent = plan.code === currentCode;
          return (
            <View
              key={plan.id}
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: isCurrent ? colors.primary : colors.border,
                  borderWidth: isCurrent ? 1.5 : StyleSheet.hairlineWidth,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.planName, { color: colors.text }]}>{plan.name}</Text>
                <Text style={[styles.price, { color: colors.primary }]}>
                  {formatPrice(plan.priceMonthly, plan.currency)}
                </Text>
              </View>
              {plan.description ? (
                <Text style={{ color: colors.textMuted, fontSize: 14 }}>{plan.description}</Text>
              ) : null}
              {!isCurrent && plan.priceMonthly > 0 && (
                <AppButton
                  label="Pilih Paket"
                  loading={busyCode === plan.code}
                  onPress={() => handleCheckout(plan)}
                />
              )}
              {isCurrent && (
                <Text style={{ color: colors.success, fontSize: 13, fontWeight: '600' }}>
                  Sedang digunakan
                </Text>
              )}
            </View>
          );
        })}

        <Text style={{ color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 4 }}>
          Catatan rilis Play Store: aktifkan Google Play Billing (RevenueCat) sebelum submit AAB produksi.
        </Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    gap: 8,
  },
  label: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  title: { fontSize: 22, fontWeight: '700' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planName: { fontSize: 17, fontWeight: '700' },
  price: { fontSize: 16, fontWeight: '700' },
});
