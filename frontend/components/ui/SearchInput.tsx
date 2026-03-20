import { Animated, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

import { theme } from '@/constants/theme';

type SearchInputProps = {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  enableVoice?: boolean;
};

export function SearchInput({ placeholder, value, onChangeText, enableVoice }: SearchInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const pulse = useRef(new Animated.Value(0)).current;
  const audioCtxRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<any>(null);

  const playBeep = (frequency: number, duration = 0.12) => {
    if (Platform.OS !== 'web') return;
    try {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current!;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      gain.gain.value = 0.06;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // ignore audio errors
    }
  };

  useEffect(() => {
    if (!isListening) {
      pulse.stopAnimation();
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isListening, pulse]);

  const handleVoice = () => {
    if (Platform.OS !== 'web') return;
    if (isListening) {
      recognitionRef.current?.stop?.();
      return;
    }
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('Voice search not supported in this browser.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      setVoiceError('');
      setIsListening(true);
      playBeep(880);
    };
    recognition.onend = () => {
      setIsListening(false);
      playBeep(440);
    };
    recognition.onerror = () => {
      setIsListening(false);
      setVoiceError('Voice search failed. Try again.');
    };
    recognition.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) onChangeText?.(transcript);
    };
    recognition.start();
  };

  return (
    <View style={styles.wrapper}>
      <TextInput
        placeholder={placeholder ?? 'Search'}
        placeholderTextColor={theme.colors.slate}
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
      />
      {value ? (
        <Pressable onPress={() => onChangeText?.('')} style={styles.clearButton}>
          <Ionicons name="close" size={12} color={theme.colors.slate} />
        </Pressable>
      ) : null}
      {enableVoice && Platform.OS === 'web' ? (
        <Pressable onPress={handleVoice} style={[styles.voiceButton, isListening && styles.voiceButtonActive]}>
          {isListening ? (
            <Animated.View
              style={[
                styles.voicePulse,
                {
                  opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }),
                  transform: [
                    {
                      scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }),
                    },
                  ],
                },
              ]}
            />
          ) : null}
          <Ionicons name="mic" size={14} color={isListening ? '#16A34A' : '#22C55E'} />
        </Pressable>
      ) : null}
      {isListening ? <Text style={styles.voiceListening}>Listening…</Text> : null}
      {voiceError ? <Text style={styles.voiceError}>{voiceError}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    position: 'relative',
  },
  input: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    fontFamily: theme.font.body,
    fontSize: 15,
    color: theme.colors.ink,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 2,
    paddingRight: 64,
  },
  clearButton: {
    position: 'absolute',
    right: 36,
    top: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  voiceButton: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  voiceButtonActive: {
    borderColor: '#16A34A',
    backgroundColor: '#DCFCE7',
  },
  voicePulse: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
  },
  voiceListening: {
    marginTop: 6,
    fontFamily: theme.font.body,
    fontSize: 10,
    color: '#16A34A',
  },
  voiceError: {
    marginTop: 6,
    fontFamily: theme.font.body,
    fontSize: 10,
    color: '#DC2626',
  },
});
