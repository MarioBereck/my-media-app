import FileSelector from '@/components/FileSelector';
import MusicPlayer from '@/components/MusicPlayer';
import VideoPlayer from '@/components/VideoPlayer';
import { useMediaStorage } from '@/hooks/useMediaStorage';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ServerVideo {
  name: string;
  url: string;
}

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState<'music' | 'video'>('music');
  const [showServerVideos, setShowServerVideos] = useState(false);
  const [videos, setVideos] = useState<ServerVideo[]>([]);
  const [loading, setLoading] = useState(false);

  const [selectedAudioUri, setSelectedAudioUri] = useState<string | undefined>();
  const [selectedVideoUri, setSelectedVideoUri] = useState<string | undefined>();
  const [selectedAudioName, setSelectedAudioName] = useState<string | undefined>();
  const [selectedVideoName, setSelectedVideoName] = useState<string | undefined>();

  const { addMediaFile } = useMediaStorage();

  const handleAudioFileSelect = async (uri: string, type: 'audio' | 'video', filename?: string) => {
    setSelectedAudioUri(uri);
    setSelectedAudioName(filename);
    if (filename) {
      await addMediaFile({
        id: `${Date.now()}_${Math.random()}`,
        uri,
        filename,
        mediaType: 'audio',
        dateAdded: new Date().toISOString(),
      });
    }
  };

  const handleVideoFileSelect = async (uri: string, type: 'audio' | 'video', filename?: string) => {
    setSelectedVideoUri(uri);
    setSelectedVideoName(filename);
    if (filename) {
      await addMediaFile({
        id: `${Date.now()}_${Math.random()}`,
        uri,
        filename,
        mediaType: 'video',
        dateAdded: new Date().toISOString(),
      });
    }
  };

  // 🔥 Busca vídeos da API Flask local
  const fetchVideos = async () => {
    setLoading(true);
    try {
      // ⚠️ Troque este IP pelo IP da sua máquina
      const response = await fetch("http://192.168.0.105:8080/media/video");
      const data = await response.json();
      setVideos(data.videos || []);
      console.log("✅ Vídeos recebidos:", data.videos);
    } catch (err) {
      console.error("❌ Erro ao buscar vídeos:", err);
    }
    setLoading(false);
  };

  const handleGoPress = () => {
    if (!showServerVideos) fetchVideos();
    setShowServerVideos(!showServerVideos);
  };

  // 🔄 Tela com vídeos do servidor Flask
  if (showServerVideos) {
    return (
      <SafeAreaView style={styles.serverVideosContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>🎥 Vídeos do Servidor</Text>
          <TouchableOpacity onPress={() => setShowServerVideos(false)}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#1DB954" style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={videos}
            keyExtractor={(item) => item.name}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.videoItem}
                onPress={() => {
                  setSelectedVideoUri(item.url);
                  setSelectedVideoName(item.name);
                  setShowServerVideos(false);
                }}
              >
                <Ionicons name="play-circle" size={28} color="#1DB954" />
                <Text style={styles.videoName}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </SafeAreaView>
    );
  }

  // 🔊 Player principal
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🎵 Leitor de Mídia</Text>
      </View>

      {/* Conteúdo */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'music' ? (
          <View style={styles.playerContainer}>
            <View style={styles.card}>
              <FileSelector type="audio" onFileSelected={handleAudioFileSelect} />
            </View>
            <View style={styles.card}>
              <MusicPlayer audioUri={selectedAudioUri} audioName={selectedAudioName} />
            </View>
          </View>
        ) : (
          <View style={styles.playerContainer}>
            <View style={styles.card}>
              <FileSelector type="video" onFileSelected={handleVideoFileSelect} />
            </View>
            <View style={styles.card}>
              <VideoPlayer videoUri={selectedVideoUri} videoName={selectedVideoName} />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Barra inferior */}
      <View style={styles.bottomTab}>
        <TouchableOpacity style={styles.tabButton} onPress={() => setActiveTab('music')}>
          <Ionicons
            name="musical-notes"
            size={28}
            color={activeTab === 'music' ? '#1DB954' : '#888'}
          />
          <Text style={[styles.tabText, activeTab === 'music' && styles.activeTabText]}>
            Música
          </Text>
        </TouchableOpacity>

        {/* Botão GO! */}
        <TouchableOpacity style={styles.goButton} onPress={handleGoPress}>
          <Text style={styles.goText}>GO!</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabButton} onPress={() => setActiveTab('video')}>
          <Ionicons
            name="videocam"
            size={28}
            color={activeTab === 'video' ? '#1DB954' : '#888'}
          />
          <Text style={[styles.tabText, activeTab === 'video' && styles.activeTabText]}>
            Vídeo
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// 🎨 Estilos
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: {
    padding: 20,
    paddingTop: 10,
    backgroundColor: '#121212',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 26, fontWeight: '700', color: '#fff' },
  content: { flex: 1, paddingHorizontal: 20 },
  playerContainer: { flex: 1, paddingVertical: 10 },
  card: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 8,
    elevation: 5,
  },
  bottomTab: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#181818',
    borderTopWidth: 1,
    borderTopColor: '#222',
    paddingVertical: 10,
  },
  tabButton: { alignItems: 'center', justifyContent: 'center' },
  tabText: { color: '#888', fontSize: 12, marginTop: 4 },
  activeTabText: { color: '#1DB954', fontWeight: '600' },
  goButton: {
    backgroundColor: '#1DB954',
    width: 65,
    height: 65,
    borderRadius: 32.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#1DB954',
    shadowOpacity: 0.6,
    shadowRadius: 10,
  },
  goText: { color: '#fff', fontWeight: '700', fontSize: 18 },
  serverVideosContainer: { flex: 1, backgroundColor: '#121212' },
  videoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderBottomColor: '#333',
    borderBottomWidth: 1,
  },
  videoName: { color: '#fff', fontSize: 16, flex: 1 },
});
