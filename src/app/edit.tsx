import { useEffect, useState } from 'react';
import {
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

import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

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

export default function EditListingScreen() {
  const { id } = useLocalSearchParams();

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Kitap / Ders Notu');
  const [selectedCondition, setSelectedCondition] = useState('Az Kullanılmış');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isTradeable, setIsTradeable] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      if (!id) return;

      try {
        const docRef = doc(db, 'listings', id as string);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();

          setTitle(data.title || '');
          setPrice(data.price || '');
          setSelectedCategory(data.category || 'Kitap / Ders Notu');
          setSelectedCondition(data.condition || 'Az Kullanılmış');
          setImageBase64(data.image || null);
          setIsTradeable(data.isTradeable || false);
        }

      } catch (error: any) {
        Alert.alert(
          'Hata',
          'İlan bilgileri yüklenemedi: ' + error.message
        );
      }
    };

    fetchListing();
  }, [id]);

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        'İzin Gerekli',
        'Fotoğraf seçebilmek için galeri izni vermelisiniz.'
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
      setImageBase64(
        `data:image/jpeg;base64,${result.assets[0].base64}`
      );
    }
  };

  const handleUpdateListing = async () => {
    if (!title.trim() || !price.trim()) {
      Alert.alert(
        'Uyarı',
        'Lütfen tüm alanları doldurun.'
      );
      return;
    }

    setLoading(true);

    try {
      const docRef = doc(db, 'listings', id as string);

      await updateDoc(docRef, {
        title: title.trim(),
        price: price.trim(),
        category: selectedCategory,
        condition: selectedCondition,
        isTradeable: isTradeable,
        image: imageBase64,
      });

      Alert.alert('Başarılı', 'İlanınız güncellendi!');
      router.back();

    } catch (error: any) {
      Alert.alert('Hata', error.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>İlanı Düzenle</Text>

      <View style={styles.form}>

        {/* Fotoğraf Seçme Alanı */}
        <TouchableOpacity
          style={styles.imagePickerButton}
          onPress={pickImage}
        >
          {imageBase64 ? (
            <Image
              source={{ uri: imageBase64 }}
              style={styles.previewImage}
            />
          ) : (
            <Text style={styles.imagePickerText}>
              + Ürün Fotoğrafı Ekle / Değiştir
            </Text>
          )}
        </TouchableOpacity>

        {imageBase64 && (
          <TouchableOpacity
            onPress={() => setImageBase64(null)}
          >
            <Text style={styles.removeImageText}>
              Fotoğrafı Kaldır
            </Text>
          </TouchableOpacity>
        )}

        {/* Kategori Seçimi */}
        <Text style={styles.label}>Kategori Seçin</Text>

        <View style={styles.categoryContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.chipButton,
                selectedCategory === cat && styles.selectedChipButton
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text
                style={[
                  styles.chipButtonText,
                  selectedCategory === cat && styles.selectedChipButtonText
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Ürün Durumu Seçimi */}
        <Text style={styles.label}>Ürün Durumu (Kondisyon)</Text>

        <View style={styles.categoryContainer}>
          {CONDITIONS.map((cond) => (
            <TouchableOpacity
              key={cond}
              style={[
                styles.chipButton,
                selectedCondition === cond && styles.selectedChipButton
              ]}
              onPress={() => setSelectedCondition(cond)}
            >
              <Text
                style={[
                  styles.chipButtonText,
                  selectedCondition === cond && styles.selectedChipButtonText
                ]}
              >
                {cond}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Takas Seçeneği */}
        <View style={styles.switchRow}>
          <Text style={styles.label}>
            Bu ürünü takas etmeye açık mısınız?
          </Text>

          <Switch
            value={isTradeable}
            onValueChange={setIsTradeable}
            trackColor={{
              false: '#cbd5e1',
              true: '#0056b3'
            }}
            thumbColor={'#fff'}
          />
        </View>

        {/* İlan Başlığı */}
        <Text style={styles.label}>
          İlan Başlığı / Ürün Adı
        </Text>

        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
        />

        {/* Fiyat */}
        <Text style={styles.label}>Fiyat</Text>

        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
        />

        {/* Kaydet Butonu */}
        <TouchableOpacity
          style={[
            styles.button,
            loading && { opacity: 0.7 }
          ]}
          onPress={handleUpdateListing}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading
              ? 'Güncelleniyor...'
              : 'Değişiklikleri Kaydet'}
          </Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
    paddingTop: 60
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0056b3',
    marginBottom: 20,
    textAlign: 'center'
  },

  form: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    marginBottom: 40
  },

  imagePickerButton: {
    height: 150,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    overflow: 'hidden'
  },

  imagePickerText: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '600'
  },

  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
    backgroundColor: '#f1f5f9'
  },

  removeImageText: {
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '600'
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 10
  },

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fafafa',
    marginBottom: 10
  },

  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 5,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },

  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10
  },

  chipButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#0056b3',
    backgroundColor: '#fff'
  },

  selectedChipButton: {
    backgroundColor: '#0056b3'
  },

  chipButtonText: {
    color: '#0056b3',
    fontSize: 12,
    fontWeight: '600'
  },

  selectedChipButtonText: {
    color: '#fff'
  },

  button: {
    backgroundColor: '#0056b3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});