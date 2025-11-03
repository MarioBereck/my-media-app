import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import React, { useState } from 'react';
import { Alert, FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface FolderScannerProps {
  onFilesScanned: (files: any[]) => void;
  mediaType: 'audio' | 'video';
}

interface ScannedFile {
  id: string;
  uri: string;
  filename: string;
  duration?: number;
  mediaType: 'audio' | 'video';
  dateAdded: string;
}

export default function FolderScanner({ onFilesScanned, mediaType }: FolderScannerProps) {
  const [showModal, setShowModal] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedFiles, setScannedFiles] = useState<ScannedFile[]>([]);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const requestPermissions = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    setPermissionGranted(status === 'granted');
    return status === 'granted';
  };

  const scanFolderContents = async (folderUri: string): Promise<ScannedFile[]> => {
    try {
      const files = await FileSystem.readDirectoryAsync(folderUri);
      const mediaFiles: ScannedFile[] = [];

      for (const file of files) {
        const filePath = `${folderUri}/${file}`;
        const fileInfo = await FileSystem.getInfoAsync(filePath);
        
        if (fileInfo.isDirectory) {
          // Por enquanto, não escanear subpastas recursivamente
          console.log(`Pasta encontrada: ${filePath}`);
        } else if (isMediaFile(file)) {
          const mediaFile: ScannedFile = {
            id: `${Date.now()}_${Math.random()}`,
            uri: filePath,
            filename: file,
            mediaType,
            dateAdded: new Date().toISOString(),
          };
          mediaFiles.push(mediaFile);
        }
      }

      return mediaFiles;
    } catch (error) {
      console.error('Erro ao escanear pasta:', error);
      return [];
    }
  };

  const scanFolder = async () => {
    try {
      // Selecionar um arquivo individual
      const result = await DocumentPicker.getDocumentAsync({
        type: mediaType === 'audio' ? ['audio/*'] : ['video/*'],
        copyToCacheDirectory: false,
      });

      if (!result.canceled && result.assets[0]) {
        setIsScanning(true);
        
        const asset = result.assets[0];
        const mediaFile: ScannedFile = {
          id: `${Date.now()}_${Math.random()}`,
          uri: asset.uri,
          filename: asset.name || asset.uri.split('/').pop() || 'arquivo',
          mediaType,
          dateAdded: new Date().toISOString(),
        };
        
        setScannedFiles([mediaFile]);
        onFilesScanned([mediaFile]);
        
        Alert.alert(
          'Arquivo Selecionado',
          `1 arquivo de ${mediaType} selecionado`
        );
      }
    } catch (error) {
      console.error('Erro ao selecionar arquivo:', error);
      Alert.alert('Erro', 'Não foi possível selecionar o arquivo');
    } finally {
      setIsScanning(false);
    }
  };

  const isMediaFile = (filename: string): boolean => {
    const audioExtensions = ['.mp3', '.wav', '.aac', '.m4a', '.flac', '.ogg'];
    const videoExtensions = ['.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm'];
    
    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    
    if (mediaType === 'audio') {
      return audioExtensions.includes(ext);
    } else {
      return videoExtensions.includes(ext);
    }
  };

  const scanMediaLibrary = async () => {
    if (!permissionGranted) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert('Permissão necessária', 'É necessário permitir acesso à biblioteca de mídia');
        return;
      }
    }

    setIsScanning(true);
    try {
      const mediaTypeEnum = mediaType === 'audio' ? MediaLibrary.MediaType.audio : MediaLibrary.MediaType.video;
      const assets = await MediaLibrary.getAssetsAsync({
        mediaType: mediaTypeEnum,
        first: 1000,
        sortBy: MediaLibrary.SortBy.creationTime,
      });

      const mediaFiles: ScannedFile[] = assets.assets.map(asset => ({
        id: asset.id,
        uri: asset.uri,
        filename: asset.filename,
        duration: asset.duration,
        mediaType,
        dateAdded: new Date().toISOString(),
      }));

      setScannedFiles(mediaFiles);
      onFilesScanned(mediaFiles);
      
      Alert.alert(
        'Escaneamento Concluído',
        `${mediaFiles.length} arquivo(s) de ${mediaType} encontrado(s) na biblioteca`
      );
    } catch (error) {
      console.error('Erro ao escanear biblioteca:', error);
      Alert.alert('Erro', 'Não foi possível escanear a biblioteca de mídia');
    } finally {
      setIsScanning(false);
    }
  };

  const formatDuration = (milliseconds?: number) => {
    if (!milliseconds) return '';
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const renderFileItem = ({ item }: { item: ScannedFile }) => (
    <View style={styles.fileItem}>
      <View style={styles.fileIcon}>
        <Ionicons
          name={item.mediaType === 'audio' ? 'musical-notes' : 'videocam'}
          size={24}
          color="#007AFF"
        />
      </View>
      <View style={styles.fileInfo}>
        <Text style={styles.fileName} numberOfLines={1}>
          {item.filename.replace(/\.[^/.]+$/, '')}
        </Text>
        {item.duration && (
          <Text style={styles.fileDuration}>
            {formatDuration(item.duration)}
          </Text>
        )}
        <Text style={styles.filePath} numberOfLines={1}>
          {item.uri}
        </Text>
      </View>
    </View>
  );

  return (
    <>
      <TouchableOpacity
        style={styles.scanButton}
        onPress={() => setShowModal(true)}
      >
        <Ionicons name="folder-open" size={24} color="#007AFF" />
        <Text style={styles.scanButtonText}>
          Selecionar Arquivo
        </Text>
      </TouchableOpacity>

      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              Selecionar Arquivos de {mediaType === 'audio' ? 'Áudio' : 'Vídeo'}
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowModal(false)}
            >
              <Ionicons name="close" size={24} color="#1c1c1e" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <TouchableOpacity
              style={[styles.scanOptionButton, isScanning && styles.disabledButton]}
              onPress={scanFolder}
              disabled={isScanning}
            >
              <Ionicons name="folder" size={24} color={isScanning ? "#999" : "#007AFF"} />
              <Text style={[styles.scanOptionText, isScanning && styles.disabledText]}>
                {isScanning ? 'Processando...' : 'Selecionar Arquivo Individual'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.scanOptionButton, isScanning && styles.disabledButton]}
              onPress={scanMediaLibrary}
              disabled={isScanning}
            >
              <Ionicons name="library" size={24} color={isScanning ? "#999" : "#34C759"} />
              <Text style={[styles.scanOptionText, isScanning && styles.disabledText]}>
                {isScanning ? 'Escaneando...' : 'Escanear Biblioteca de Mídia'}
              </Text>
            </TouchableOpacity>

            {scannedFiles.length > 0 && (
              <View style={styles.resultsContainer}>
                <Text style={styles.resultsTitle}>
                  Arquivos Encontrados ({scannedFiles.length})
                </Text>
                <FlatList
                  data={scannedFiles}
                  keyExtractor={(item) => item.id}
                  renderItem={renderFileItem}
                  style={styles.filesList}
                  showsVerticalScrollIndicator={false}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  scanButtonText: {
    marginLeft: 8,
    color: '#007AFF',
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5ea',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1c1c1e',
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  scanOptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  disabledButton: {
    backgroundColor: '#f2f2f7',
    opacity: 0.5,
  },
  scanOptionText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#1c1c1e',
    fontWeight: '500',
  },
  disabledText: {
    color: '#999',
  },
  resultsContainer: {
    flex: 1,
    marginTop: 20,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1c1c1e',
    marginBottom: 12,
  },
  filesList: {
    flex: 1,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1c1c1e',
    marginBottom: 4,
  },
  fileDuration: {
    fontSize: 14,
    color: '#8e8e93',
    marginBottom: 2,
  },
  filePath: {
    fontSize: 12,
    color: '#8e8e93',
  },
});
