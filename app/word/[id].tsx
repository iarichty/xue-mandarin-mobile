import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { HanziWriterView } from '@/components/HanziWriterView';
import { useThemePalette } from '@/hooks/useThemePalette';
import { speakMandarin } from '@/lib/speech';

export default function WordPracticeScreen() {
  const params = useLocalSearchParams<{
    id: string;
    hanzi?: string;
    pinyin?: string;
    meaningId?: string;
  }>();
  const { colors } = useThemePalette();

  const hanzi = (params.hanzi || '你好').trim();
  const chars = Array.from(hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedChar = chars[activeIndex] || hanzi[0] || '你';

  return (
    <>
      <Stack.Screen options={{ title: hanzi }} />
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.hanzi, { color: colors.text }]}>{hanzi}</Text>
          {params.pinyin ? (
            <Text style={[styles.pinyin, { color: colors.primary }]}>{params.pinyin}</Text>
          ) : null}
          {params.meaningId ? (
            <Text style={[styles.meaning, { color: colors.textMuted }]}>{params.meaningId}</Text>
          ) : null}

          <View style={styles.ttsRow}>
            <Pressable
              onPress={() => speakMandarin(hanzi)}
              style={[styles.ttsBtn, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="volume-high" size={18} color="#FFFFFF" />
              <Text style={styles.ttsLabel}>Normal</Text>
            </Pressable>
            <Pressable
              onPress={() => speakMandarin(hanzi, { slow: true })}
              style={[styles.ttsBtn, { backgroundColor: colors.surfaceMuted }]}
            >
              <Ionicons name="speedometer-outline" size={18} color={colors.text} />
              <Text style={[styles.ttsLabel, { color: colors.text }]}>Pelan</Text>
            </Pressable>
          </View>
        </View>

        {chars.length > 1 && (
          <View style={styles.charPicker}>
            {chars.map((ch, idx) => (
              <Pressable
                key={`${ch}-${idx}`}
                onPress={() => setActiveIndex(idx)}
                style={[
                  styles.charChip,
                  {
                    backgroundColor: idx === activeIndex ? colors.primary : colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 22,
                    fontWeight: '700',
                    color: idx === activeIndex ? '#FFFFFF' : colors.text,
                  }}
                >
                  {ch}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <HanziWriterView character={selectedChar} size={230} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  card: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  hanzi: { fontSize: 48, fontWeight: '700' },
  pinyin: { fontSize: 20, fontWeight: '600' },
  meaning: { fontSize: 16, textAlign: 'center' },
  ttsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  ttsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    height: 40,
    borderRadius: 12,
  },
  ttsLabel: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  charPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  charChip: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
