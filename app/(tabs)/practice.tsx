import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemePalette } from '@/hooks/useThemePalette';

export default function PracticeScreen() {
  const { colors } = useThemePalette();
  const router = useRouter();

  const items = [
    {
      title: 'AI Tutor (Pando)',
      sub: 'Ngobrol & latihan Mandarin dengan suara TTS zh-CN',
      icon: 'chatbubbles-outline' as const,
      color: '#D92D20',
      onPress: () => router.push('/tutor'),
    },
    {
      title: 'Latihan Goresan Hanzi',
      sub: 'Animasi urutan goresan & kuis tulis karakter',
      icon: 'brush-outline' as const,
      color: '#2563EB',
      onPress: () =>
        router.push({
          pathname: '/word/[id]',
          params: { id: 'demo', hanzi: '你好', pinyin: 'nǐ hǎo', meaningId: 'Halo' },
        }),
    },
    {
      title: 'Review SRS Cepat',
      sub: 'Ulangi kartu jatuh tempo dengan algoritma SM-2',
      icon: 'layers-outline' as const,
      color: '#16A34A',
      onPress: () => router.push('/(tabs)/review'),
    },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
      {items.map((item) => (
        <Pressable
          key={item.title}
          onPress={item.onPress}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <View style={[styles.iconWrap, { backgroundColor: `${item.color}1A` }]}>
            <Ionicons name={item.icon} size={24} color={item.color} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>{item.sub}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16, fontWeight: '700' },
});
