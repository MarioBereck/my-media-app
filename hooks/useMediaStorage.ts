import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

interface MediaFile {
  id: string;
  uri: string;
  filename: string;
  duration?: number;
  mediaType: 'audio' | 'video';
  dateAdded: string;
}

interface MediaLibrary {
  audioFiles: MediaFile[];
  videoFiles: MediaFile[];
  lastScanDate: string;
}

const STORAGE_KEY = '@media_library';

export function useMediaStorage() {
  const [mediaLibrary, setMediaLibrary] = useState<MediaLibrary>({
    audioFiles: [],
    videoFiles: [],
    lastScanDate: '',
  });
  const [isLoading, setIsLoading] = useState(true);

  // Carregar dados do AsyncStorage
  useEffect(() => {
    loadMediaLibrary();
  }, []);

  const loadMediaLibrary = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: MediaLibrary = JSON.parse(stored);
        setMediaLibrary(parsed);
      }
    } catch (error) {
      console.error('Erro ao carregar biblioteca de mídia:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveMediaLibrary = async (library: MediaLibrary) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(library));
      setMediaLibrary(library);
    } catch (error) {
      console.error('Erro ao salvar biblioteca de mídia:', error);
    }
  };

  const addMediaFile = async (file: MediaFile) => {
    const updatedLibrary = { ...mediaLibrary };
    
    if (file.mediaType === 'audio') {
      // Verificar se o arquivo já existe
      const existingIndex = updatedLibrary.audioFiles.findIndex(f => f.uri === file.uri);
      if (existingIndex >= 0) {
        updatedLibrary.audioFiles[existingIndex] = file;
      } else {
        updatedLibrary.audioFiles.push(file);
      }
    } else {
      const existingIndex = updatedLibrary.videoFiles.findIndex(f => f.uri === file.uri);
      if (existingIndex >= 0) {
        updatedLibrary.videoFiles[existingIndex] = file;
      } else {
        updatedLibrary.videoFiles.push(file);
      }
    }

    updatedLibrary.lastScanDate = new Date().toISOString();
    await saveMediaLibrary(updatedLibrary);
  };

  const addMultipleMediaFiles = async (files: MediaFile[]) => {
    const updatedLibrary = { ...mediaLibrary };
    
    files.forEach(file => {
      if (file.mediaType === 'audio') {
        const existingIndex = updatedLibrary.audioFiles.findIndex(f => f.uri === file.uri);
        if (existingIndex >= 0) {
          updatedLibrary.audioFiles[existingIndex] = file;
        } else {
          updatedLibrary.audioFiles.push(file);
        }
      } else {
        const existingIndex = updatedLibrary.videoFiles.findIndex(f => f.uri === file.uri);
        if (existingIndex >= 0) {
          updatedLibrary.videoFiles[existingIndex] = file;
        } else {
          updatedLibrary.videoFiles.push(file);
        }
      }
    });

    updatedLibrary.lastScanDate = new Date().toISOString();
    await saveMediaLibrary(updatedLibrary);
  };

  const removeMediaFile = async (uri: string, mediaType: 'audio' | 'video') => {
    const updatedLibrary = { ...mediaLibrary };
    
    if (mediaType === 'audio') {
      updatedLibrary.audioFiles = updatedLibrary.audioFiles.filter(f => f.uri !== uri);
    } else {
      updatedLibrary.videoFiles = updatedLibrary.videoFiles.filter(f => f.uri !== uri);
    }

    await saveMediaLibrary(updatedLibrary);
  };

  const clearMediaLibrary = async () => {
    const emptyLibrary: MediaLibrary = {
      audioFiles: [],
      videoFiles: [],
      lastScanDate: '',
    };
    await saveMediaLibrary(emptyLibrary);
  };

  const getMediaFiles = (mediaType: 'audio' | 'video') => {
    return mediaType === 'audio' ? mediaLibrary.audioFiles : mediaLibrary.videoFiles;
  };

  const getTotalFiles = () => {
    return mediaLibrary.audioFiles.length + mediaLibrary.videoFiles.length;
  };

  return {
    mediaLibrary,
    isLoading,
    addMediaFile,
    addMultipleMediaFiles,
    removeMediaFile,
    clearMediaLibrary,
    getMediaFiles,
    getTotalFiles,
    loadMediaLibrary,
  };
}
