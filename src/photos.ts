import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

// Target photos (user, 2026-11-25). The picker hands back a temporary copy that the phone may clear, so each photo is copied into
// the app's own documents folder, where it stays until the app is removed. On the web the picker's own address is kept.
async function keep(uri: string) {
  if (Platform.OS === 'web') return uri;
  try {
    const folder = new Directory(Paths.document, 'target-photos');
    if (!folder.exists) folder.create({ idempotent: true, intermediates: true });
    const extension = uri.split('?')[0]!.split('.').pop()?.toLowerCase();
    const kept = new File(folder, `target-${Date.now()}.${extension && extension.length <= 4 ? extension : 'jpg'}`);
    await new File(uri).copy(kept);
    return kept.uri;
  } catch {
    return uri;
  }
}

export async function takeTargetPhoto() {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return undefined;
  }
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6 });
  return result.canceled || !result.assets[0] ? undefined : keep(result.assets[0].uri);
}

export async function chooseTargetPhoto() {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
  return result.canceled || !result.assets[0] ? undefined : keep(result.assets[0].uri);
}
