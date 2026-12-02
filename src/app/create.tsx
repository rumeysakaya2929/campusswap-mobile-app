
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { auth, db } from '../firebaseConfig';

const CATEGORIES = [
  'Kitap / Ders Notu',
  'Elektronik',
  'Kırtasiye',
  'Diğer'
];

const CONDITIONS = [
  'Sıfır',
  'Yeni Gibi',
  'Az Kullanılmış',
  'İyi Durumda'
];

export default function CreateListingScreen() {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Kitap / Ders Notu');
  const [condition, setCondition] = useState('Az Kullanılmış');
  const [isTradeable, setIsTradeable] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        'İzin Gerekli',
        'Fotoğraf seçebilmek için galeri erişim izni vermelisiniz.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.4,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleCreate = async () => {
    if (!title.trim() || !price.trim()) {
      Alert.alert(
        'Eksik Bilgi',
        'Lütfen ilan başlığı ve fiyat alanlarını doldurun.'
      );
      return;
    }

    if (!auth.currentUser?.email) {
      Alert.alert(
        'Hata',
        'Oturum bilginiz doğrulanamadı. Lütfen tekrar giriş yapın.'
      );
      return;
    }

    setLoading(true);

    try {
      await addDoc(collection(db, 'listings'), {
        title: title.trim(),
        price: price.trim().includes('TL') || price.trim().includes('₺')
          ? price.trim()
          : `${price.trim()} TL`,
        category,
        condition,
        isTradeable,
        image: image || null,
        userEmail: auth.currentUser.email,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Başarılı', 'İlanınız pazar yerine eklendi!');
      router.replace('/home');

    } catch (error) {
      console.log('İlan ekleme hatası:', error);

      Alert.alert(
        'Hata',
        'İlan eklenirken bir sorun oluştu. Fotoğraf boyutu çok yüksek olabilir.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>← Geri</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Yeni İlan Ekle</Text>

        <View style={{ width: 50 }} />
      </View>

      {/* Fotoğraf Seçme Alanı */}
      <TouchableOpacity
        style={styles.imagePickerBox}
        onPress={pickImage}
        activeOpacity={0.8}
      >
        {image ? (
          <Image
            source={{ uri: image }}
            style={styles.previewImage}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderIcon}>📷</Text>
            <Text style={styles.imagePlaceholderText}>
              Ürün Fotoğrafı Seç
            </Text>
            <Text style={styles.imagePlaceholderSub}>
              (İsteğe bağlı)
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {image && (
        <TouchableOpacity
          onPress={() => setImage(null)}
          style={styles.removeImageButton}
        >
          <Text style={styles.removeImageText}>
            Fotoğrafı Kaldır
          </Text>
        </TouchableOpacity>
      )}

      {/* İlan Başlığı */}
      <Text style={styles.label}>İlan Başlığı *</Text>

      <TextInput
        style={styles.input}
        placeholder="Örn: Casio Bilimsel Hesap Makinesi"
        placeholderTextColor="#888"
        value={title}
        onChangeText={setTitle}
      />

      {/* Fiyat */}
      <Text style={styles.label}>Fiyat (TL) *</Text>

      <TextInput
        style={styles.input}
        placeholder="Örn: 350"
        placeholderTextColor="#888"
        keyboardType="numeric"
        value={price}
        onChangeText={setPrice}
      />

      {/* Kategori Seçimi */}
      <Text style={styles.label}>Kategori</Text>

      <View style={styles.chipContainer}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.chip,
              category === cat && styles.selectedChip
            ]}
            onPress={() => setCategory(cat)}
          >
            <Text
              style={[
                styles.chipText,
                category === cat && styles.selectedChipText
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Ürün Durumu Seçimi */}
      <Text style={styles.label}>Ürün Durumu</Text>

      <View style={styles.chipContainer}>
        {CONDITIONS.map((cond) => (
          <TouchableOpacity
            key={cond}
            style={[
              styles.chip,
              condition === cond && styles.selectedConditionChip
            ]}
            onPress={() => setCondition(cond)}
          >
            <Text
              style={[
                styles.chipText,
                condition === cond && styles.selectedConditionChipText
              ]}
            >
              {cond}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Takas Seçeneği */}
      <View style={styles.switchRow}>
        <View>
          <Text style={styles.switchTitle}>Takasa Açık</Text>

          <Text style={styles.switchSub}>
            Diğer öğrenciler ürün takası teklif edebilir
          </Text>
        </View>

        <Switch
          value={isTradeable}
          onValueChange={setIsTradeable}
          trackColor={{
            false: '#cbd5e1',
            true: '#86efac'
          }}
          thumbColor={isTradeable ? '#16a34a' : '#f4f4f5'}
        />
      </View>

      {/* Yayınla Butonu */}
      <TouchableOpacity
        style={[
          styles.submitButton,
          loading && styles.disabledButton
        ]}
        onPress={handleCreate}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>
            İlanı Yayınla
          </Text>
        )}
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
  },

  contentContainer: {
    padding: 20,
    paddingTop: 55,
    paddingBottom: 40
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },

  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 10
  },

  backButtonText: {
    fontSize: 16,
    color: '#0056b3',
    fontWeight: '600'
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b'
  },

  imagePickerBox: {
    width: '100%',
    height: 220,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 10
  },

  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
    backgroundColor: '#f1f5f9'
  },

  imagePlaceholder: {
    alignItems: 'center'
  },

  imagePlaceholderIcon: {
    fontSize: 32,
    marginBottom: 6
  },

  imagePlaceholderText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569'
  },

  imagePlaceholderSub: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2
  },

  removeImageButton: {
    alignSelf: 'flex-end',
    marginBottom: 10
  },

  removeImageText: {
    color: '#dc2626',
    fontSize: 13,
    fontWeight: '600'
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
    marginTop: 12
  },

  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#1e293b'
  },

  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4
  },

  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
    borderWidth: 1,
    borderColor: '#cbd5e1'
  },

  selectedChip: {
    backgroundColor: '#0056b3',
    borderColor: '#0056b3'
  },

  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569'
  },

  selectedChipText: {
    color: '#fff'
  },

  selectedConditionChip: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b'
  },

  selectedConditionChipText: {
    color: '#92400e'
  },

  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    marginTop: 18,
    marginBottom: 24
  },

  switchTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b'
  },

  switchSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2
  },

  submitButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center'
  },

  disabledButton: {
    opacity: 0.7
  },

  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});