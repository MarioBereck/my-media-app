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
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);

  

  useEffect(() => {
    if (audioUri) loadAudio();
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
      if (status.isLoaded) setDuration(status.durationMillis || 0);
      newSound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.isLoaded) {
          setPosition(status.positionMillis || 0);
          setIsPlaying(status.isPlaying || false);
          if (status.didJustFinish && isRepeat) newSound.replayAsync();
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
      if (isPlaying) await sound.pauseAsync();
      else await sound.playAsync();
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

  const skipForward = async (ms: number = 10000) => {
    if (!sound) return;
    const newPos = Math.min(position + ms, duration);
    await sound.setPositionAsync(newPos);
  };

  const skipBackward = async (ms: number = 10000) => {
    if (!sound) return;
    const newPos = Math.max(position - ms, 0);
    await sound.setPositionAsync(newPos);
  };

  const formatTime = (millis: number) => {
    const minutes = Math.floor(millis / 60000);
    const seconds = Math.floor((millis % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? position / duration : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎵 Music Player</Text>

      {audioUri ? (
        <View style={styles.playerContainer}>
          <Text style={styles.trackName} numberOfLines={1}>
            {audioName?.replace(/\.[^/.]+$/, '') ||
              audioUri?.split('/').pop()?.replace(/\.[^/.]+$/, '')}
          </Text>

          <Text style={styles.timeText}>
            {formatTime(position)} / {formatTime(duration)}
          </Text>

          <View style={styles.progressBar}>
            <View style={[styles.progress, { width: `${progress * 100}%` }]} />
          </View>

          <View style={styles.controls}>
            <TouchableOpacity onPress={() => setIsShuffle(!isShuffle)}>
              <Ionicons
                name="shuffle"
                size={26}
                color={isShuffle ? '#24e5a3' : '#aaa'}
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => skipBackward()}>
              <Ionicons name="play-back" size={34} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.playButton}
              onPress={playPause}
              disabled={isLoading}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={38}
                color="#fff"
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => skipForward()}>
              <Ionicons name="play-forward" size={34} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setIsRepeat(!isRepeat)}>
              <Ionicons
                name="repeat"
                size={26}
                color={isRepeat ? '#24e5a3' : '#aaa'}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={stop} style={styles.stopButton}>
            <Ionicons name="stop" size={24} color="#ff4b5c" />
            <Text style={styles.stopText}>Parar</Text>
          </TouchableOpacity>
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
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 20,
  },
  playerContainer: {
    width: '100%',
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  trackName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  timeText: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 10,
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#2b2b2b',
    borderRadius: 3,
    marginBottom: 24,
  },
  progress: {
    height: '100%',
    backgroundColor: '#24e5a3',
    borderRadius: 3,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '80%',
    marginBottom: 20,
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#24e5a3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stopText: {
    color: '#ff4b5c',
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#777',
    fontSize: 16,
    marginTop: 10,
  },
});
