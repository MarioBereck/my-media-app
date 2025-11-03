import { Ionicons } from '@expo/vector-icons';
import { VideoView, useVideoPlayer } from 'expo-video';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface VideoPlayerProps {
  videoUri?: string;
  videoName?: string;
}

export default function VideoPlayer({ videoUri, videoName }: VideoPlayerProps) {
  const player = useVideoPlayer(videoUri || '', (player: any) => {
    player.loop = false;
    player.muted = false;
  });

  useEffect(() => {
    if (videoUri) {
      player.replace(videoUri);
    }
  }, [videoUri]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎬 Player de Vídeo</Text>

      {videoUri ? (
        <View style={styles.videoContainer}>
          <VideoView
            style={styles.video}
            player={player}
            allowsFullscreen
            allowsPictureInPicture
            contentFit="contain"
            //useNativeControls // ✅ mostra apenas os controles nativos
          />
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="videocam" size={64} color="#555" />
          <Text style={styles.emptyText}>Nenhum vídeo selecionado</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f0f', padding: 20 },
  title: { fontSize: 24, fontWeight: '700', color: '#fff', marginBottom: 20 },
  videoContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    overflow: 'hidden',
  },
  video: { width: '100%', height: 250 },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    marginTop: 20,
  },
  emptyText: { fontSize: 16, color: '#777', marginTop: 16, textAlign: 'center' },
});
