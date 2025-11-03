import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import React, { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';

interface FileSelectorProps {
  onFileSelected: (uri: string, type: 'audio' | 'video', filename?: string) => void;
  type: 'audio' | 'video';
}

interface MediaFile {
  id: string;
  uri: string;
  filename: string;
  mediaType: 'audio' | 'video';
}

export default function FileSelector({ onFileSelected, type }: FileSelectorProps) {
  const [showModal, setShowModal] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<MediaFile[]>([]);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: type === 'audio' ? ['audio/*'] : ['video/*'],
        copyToCacheDirectory: true,
        multiple: true,
      });

      if (!result.canceled) {
        const assets = result.assets.map((asset: any, index: number) => ({
          id: `${Date.now()}_${index}`,
          uri: asset.uri,
          filename: asset.name,
          mediaType: type,
        }));

        setSelectedFiles(assets);
      }
    } catch (error) {
      console.error('Erro ao selecionar arquivo:', error);
      Alert.alert('Erro', 'Não foi possível selecionar o arquivo');
    }
  };

  const handleFileSelect = (file: MediaFile) => {
    onFileSelected(file.uri, file.mediaType, file.filename);
    setShowModal(false);
  };

  const renderFileItem = ({ item }: { item: MediaFile }) => (
    <TouchableOpacity style={styles.fileItem} onPress={() => handleFileSelect(item)}>
      <View style={styles.fileIcon}>
        <Ionicons name={item.mediaType === 'audio' ? 'musical-notes' : 'videocam'} size={24} color="#24e5a3" />
      </View>
      <Text style={styles.fileName} numberOfLines={1}>{item.filename}</Text>
      <Ionicons name="chevron-forward" size={20} color="#777" />
    </TouchableOpacity>
  );

  return (
    <>
      <TouchableOpacity style={styles.selectButton} onPress={() => setShowModal(true)}>
        <Ionicons name="folder-open" size={24} color="#24e5a3" />
        <Text style={styles.selectButtonText}>
          Selecionar {type === 'audio' ? 'Música' : 'Vídeo'}
        </Text>
      </TouchableOpacity>

      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Selecionar {type === 'audio' ? 'Música' : 'Vídeo'}</Text>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.pickDocumentButton} onPress={pickDocument}>
              <Ionicons name="add-circle" size={24} color="#24e5a3" />
              <Text style={styles.pickDocumentText}>Escolher arquivo do dispositivo</Text>
            </TouchableOpacity>

            {selectedFiles.length > 0 && (
              <FlatList
                data={selectedFiles}
                keyExtractor={(item) => item.id}
                renderItem={renderFileItem}
                style={styles.filesList}
              />
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    marginVertical: 8,
  },
  selectButtonText: {
    marginLeft: 10,
    color: '#24e5a3',
    fontWeight: '600',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#0f0f0f',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#1a1a1a',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#24e5a3',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  pickDocumentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  pickDocumentText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#24e5a3',
    fontWeight: '500',
  },
  filesList: {
    flex: 1,
    marginTop: 10,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  fileName: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});
