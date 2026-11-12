import { Colors } from '@/constants/theme';
import { Upload } from '@/lib/lucide';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type PetPhotoPickerProps = Readonly<{
  photoUri: string | null;
  onPickPhoto: (uri: string) => void;
  onPermissionError?: (message: string) => void;
  accessibilityLabel?: string;
}>;

export function PetPhotoPicker({
  photoUri,
  onPickPhoto,
  onPermissionError,
  accessibilityLabel = 'Adicionar foto do pet',
}: PetPhotoPickerProps) {
  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      onPermissionError?.(
        'Permita o acesso às fotos nas configurações do dispositivo.',
      );
      return;
    }
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!r.canceled) {
      onPickPhoto(r.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      onPermissionError?.(
        'Permita o acesso à câmera nas configurações do dispositivo.',
      );
      return;
    }
    const r = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!r.canceled) {
      onPickPhoto(r.assets[0].uri);
    }
  };

  const openPhotoChooser = () => {
    Alert.alert('Foto do pet', undefined, [
      { text: 'Tirar foto', onPress: takePhoto },
      { text: 'Escolher da galeria', onPress: pickFromLibrary },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const photoBorderStyle =
    Platform.OS === 'ios'
      ? { borderStyle: 'dashed' as const }
      : { borderStyle: 'solid' as const };

  return (
    <Pressable
      style={[styles.photoBox, photoBorderStyle]}
      onPress={openPhotoChooser}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {photoUri ? (
        <>
          <Image
            source={{ uri: photoUri }}
            style={styles.photoPreview}
            contentFit="cover"
          />
          <View style={styles.photoOverlay}>
            <Text style={styles.photoOverlayText}>Trocar foto</Text>
          </View>
        </>
      ) : (
        <>
          <Upload size={32} color={Colors.orangeMedium} strokeWidth={2} />
          <Text style={styles.photoLabel}>Adicionar Foto</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photoBox: {
    alignSelf: 'center',
    width: 128,
    height: 128,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.orangeMedium,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
    overflow: 'hidden',
  },
  photoPreview: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingVertical: 8,
    alignItems: 'center',
  },
  photoOverlayText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  photoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.orangeMedium,
  },
});
