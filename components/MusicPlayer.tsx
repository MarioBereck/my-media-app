import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface MusicPlayerProps {
  audioUri?: string;
  audioName?: string;
}

export default function MusicPlayer({ audioUri, audioName }: MusicPlayerProps) {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  useEffect(() => {
    if (audioUri) {
      loadAudio();
    }
  }, [audioUri]);

  const loadAudio = async () => {
    try {
      setIsLoading(true);
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUri! },
        { shouldPlay: false }
      );

      setSound(newSound);

      const status = await newSound.getStatusAsync();
      if (status.isLoaded) {
        setDuration(status.durationMillis || 0);
      }

      newSound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.isLoaded) {
          setPosition(status.positionMillis || 0);
          setIsPlaying(status.isPlaying || false);
        }
      });
    } catch (error) {
      console.error('Erro ao carregar áudio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const playPause = async () => {
    if (!sound) return;
    try {
      if (isPlaying) {
        await sound.pauseAsync();
      } else {
        await sound.playAsync();
      }
    } catch (error) {
      console.error('Erro ao reproduzir/pausar:', error);
    }
  };

  const stop = async () => {
    if (!sound) return;
    try {
      await sound.stopAsync();
      await sound.setPositionAsync(0);
    } catch (error) {
      console.error('Erro ao parar:', error);
    }
  };

  const formatTime = (millis: number) => {
    const minutes = Math.floor(millis / 60000);
    const seconds = Math.floor((millis % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? position / duration : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🎧 My Audio Player</Text>
      </View>

      {audioUri ? (
        <View style={styles.playerContainer}>
          <View style={styles.trackInfo}>
            <Text style={styles.trackName} numberOfLines={1}>
              {isLoading
                ? 'Carregando...'
                : audioName?.replace(/\.[^/.]+$/, '') ||
                  audioUri?.split('/').pop()?.replace(/\.[^/.]+$/, '') ||
                  'Arquivo de áudio'}
            </Text>
            <Text style={styles.timeText}>
              {formatTime(position)} / {formatTime(duration)}
            </Text>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progress, { width: `${progress * 100}%` }]} />
            </View>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={[styles.controlButton, isLoading && styles.disabledButton]}
              onPress={stop}
              disabled={isLoading}
            >
              <Ionicons name="stop" size={22} color={isLoading ? "#555" : "#ff4b5c"} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.playButton, isLoading && styles.disabledPlayButton]}
              onPress={playPause}
              disabled={isLoading}
            >
              <Ionicons
                name={isLoading ? 'hourglass' : (isPlaying ? 'pause' : 'play')}
                size={36}
                color="#fff"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.controlButton, isLoading && styles.disabledButton]}
              disabled={isLoading}
            >
              <Ionicons name="repeat" size={22} color={isLoading ? "#555" : "#24e5a3"} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="musical-notes" size={64} color="#555" />
          <Text style={styles.emptyText}>Nenhum áudio selecionado</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f0f',
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  playerContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  trackInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  trackName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 6,
  },
  timeText: {
    fontSize: 14,
    color: '#aaa',
  },
  progressContainer: {
    marginBottom: 32,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#2b2b2b',
    borderRadius: 3,
  },
  progress: {
    height: '100%',
    backgroundColor: '#24e5a3',
    borderRadius: 3,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  controlButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#1f1f1f',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#24e5a3',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#24e5a3',
    shadowOpacity: 0.6,
    shadowRadius: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    marginTop: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#777',
    marginTop: 16,
    textAlign: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledPlayButton: {
    opacity: 0.5,
  },
});
