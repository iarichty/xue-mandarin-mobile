import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { AppButton } from '@/components/ui/AppButton';
import { useThemePalette } from '@/hooks/useThemePalette';
import { api } from '@/lib/api';
import { speakMandarin } from '@/lib/speech';
import type { ApiEnvelope } from '@/types/auth';

interface TutorQuota {
  enabled: boolean;
  isPro: boolean;
  limit: number;
  used: number;
  remaining: number;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  speakZh?: string;
}

export default function TutorScreen() {
  const { colors } = useThemePalette();
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: '你好 (nǐ hǎo)! Aku Pando. Ketik kata atau kalimat Mandarin untuk latihan.',
      speakZh: '你好！你今天想学什么？',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsUpgrade, setNeedsUpgrade] = useState(false);

  const quotaQ = useQuery({
    queryKey: ['tutor-quota'],
    queryFn: async () => {
      const res = await api.get<ApiEnvelope<TutorQuota>>('/tutor/quota');
      return res.data.data;
    },
  });

  async function handleSend() {
    const text = input.trim();
    if (!text || sending) return;
    setError(null);
    setNeedsUpgrade(false);
    setInput('');

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await api.post<
        ApiEnvelope<{ reply: string; speakZh?: string; remaining?: number }>
      >('/tutor/chat', {
        message: text,
        character: 'panda',
        history: messages.slice(-6).map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          text: m.text,
        })),
      });
      const data = res.data.data;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          speakZh: data.speakZh,
        },
      ]);
      if (data.speakZh) speakMandarin(data.speakZh);
      quotaQ.refetch();
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : null;
      if (status === 402) setNeedsUpgrade(true);
      setInput(text);
      setError(msg || 'Gagal mengirim pesan ke tutor.');
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: 'AI Tutor (Pando)' }} />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.bg }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <View style={[styles.quotaBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Text style={{ color: colors.textMuted, fontSize: 13 }}>
            {quotaQ.data
              ? quotaQ.data.isPro
                ? `Sisa kuota hari ini: ${quotaQ.data.remaining}/${quotaQ.data.limit}`
                : 'Fitur khusus XueMandarin Plus'
              : 'Memuat kuota...'}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <View
                key={m.id}
                style={[
                  styles.bubble,
                  isUser ? styles.userBubble : styles.botBubble,
                  {
                    backgroundColor: isUser ? colors.primary : colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={{ color: isUser ? '#FFFFFF' : colors.text, fontSize: 15, lineHeight: 22 }}>
                  {m.text}
                </Text>
                {m.speakZh ? (
                  <Pressable onPress={() => speakMandarin(m.speakZh!)} style={styles.speakIcon}>
                    <Ionicons name="volume-high-outline" size={18} color={colors.primary} />
                    <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '600' }}>Dengar</Text>
                  </Pressable>
                ) : null}
              </View>
            );
          })}
          {error && (
            <View style={[styles.errorBox, { borderColor: colors.danger, backgroundColor: colors.surface, gap: 10 }]}>
              <Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text>
              {needsUpgrade && (
                <AppButton label="Upgrade Plus" onPress={() => router.push('/subscription')} />
              )}
            </View>
          )}
        </ScrollView>

        <View style={[styles.inputBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ketik pesan..."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              { backgroundColor: colors.bg, color: colors.text, borderColor: colors.border },
            ]}
            onSubmitEditing={handleSend}
          />
          <Pressable
            onPress={handleSend}
            disabled={sending || !input.trim()}
            style={[
              styles.sendBtn,
              { backgroundColor: colors.primary, opacity: sending || !input.trim() ? 0.5 : 1 },
            ]}
          >
            {sending ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Ionicons name="send" size={18} color="#FFFFFF" />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  quotaBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  list: { padding: 16, gap: 10, paddingBottom: 24 },
  bubble: {
    maxWidth: '84%',
    borderRadius: 16,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  userBubble: { alignSelf: 'flex-end', borderWidth: 0 },
  botBubble: { alignSelf: 'flex-start' },
  speakIcon: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  errorBox: { borderRadius: 12, borderWidth: 1, padding: 10 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
