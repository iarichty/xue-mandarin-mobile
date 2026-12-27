import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { WebView } from 'react-native-webview';
import { useThemePalette } from '@/hooks/useThemePalette';

interface HanziWriterViewProps {
  character: string;
  size?: number;
}

export function HanziWriterView({ character, size = 220 }: HanziWriterViewProps) {
  const { colors, isDark } = useThemePalette();
  const webRef = useRef<{ injectJavaScript: (script: string) => void } | null>(null);
  const [mode, setMode] = useState<'animate' | 'quiz'>('animate');
  const initialModeRef = useRef(mode);

  const safeChar = character.trim().slice(0, 1) || '你';

  const html = useMemo(() => {
    const strokeColor = isDark ? '#F2F2F7' : '#1C1C1E';
    const outlineColor = isDark ? '#3A3A3C' : '#D1D1D6';
    const bg = colors.surface;

    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <script src="https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.min.js"></script>
  <style>
    html, body {
      margin: 0; padding: 0; width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
      background: ${bg}; overflow: hidden;
    }
    #target { width: ${size}px; height: ${size}px; }
  </style>
</head>
<body>
  <div id="target"></div>
  <script>
    var writer = HanziWriter.create('target', ${JSON.stringify(safeChar)}, {
      width: ${size},
      height: ${size},
      padding: 8,
      showOutline: true,
      strokeColor: ${JSON.stringify(strokeColor)},
      outlineColor: ${JSON.stringify(outlineColor)},
      highlightColor: '#D92D20',
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 180
    });
    function runMode(m) {
      if (m === 'quiz') {
        writer.quiz();
      } else {
        writer.cancelQuiz();
        writer.animateCharacter();
      }
    }
    runMode(${JSON.stringify(initialModeRef.current)});
  </script>
</body>
</html>`;
  }, [safeChar, size, isDark, colors.surface]);

  const sendMode = (next: 'animate' | 'quiz') => {
    setMode(next);
    webRef.current?.injectJavaScript(`if (typeof runMode === 'function') runMode('${next}'); true;`);
  };

  return (
    <View style={[styles.wrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={{ width: size, height: size, alignSelf: 'center' }}>
        <WebView
          ref={webRef as React.RefObject<never>}
          originWhitelist={['*']}
          source={{ html }}
          scrollEnabled={false}
          bounces={false}
          style={{ backgroundColor: colors.surface }}
        />
      </View>
      <View style={styles.actions}>
        <Pressable
          onPress={() => sendMode('animate')}
          style={[
            styles.btn,
            { backgroundColor: mode === 'animate' ? colors.primary : colors.surfaceMuted },
          ]}
        >
          <Text style={{ color: mode === 'animate' ? '#FFFFFF' : colors.text, fontWeight: '600' }}>
            Animasi
          </Text>
        </Pressable>
        <Pressable
          onPress={() => sendMode('quiz')}
          style={[
            styles.btn,
            { backgroundColor: mode === 'quiz' ? colors.primary : colors.surfaceMuted },
          ]}
        >
          <Text style={{ color: mode === 'quiz' ? '#FFFFFF' : colors.text, fontWeight: '600' }}>
            Latihan Goresan
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    gap: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
