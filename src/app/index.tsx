import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Firebase bağlantımızı ve Auth fonksiyonlarını içeri aktarıyoruz
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true); // Kullanıcı giriş ekranında mı yoksa kayıt ekranında mı?
  const [focused, setFocused] = useState<'email' | 'password' | null>(null); // Hangi alan seçili (mavi çerçeve için)
  const [showPassword, setShowPassword] = useState(false); // Şifre görünür mü?
  const [checking, setChecking] = useState(true); // Kayıtlı oturum kontrol ediliyor mu?

  // Uygulama açılınca kayıtlı oturum var mı diye bak
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) router.replace('/home'); // Zaten giriş yapılmışsa ana sayfaya git
      else setChecking(false);           // Değilse giriş formunu göster
    });
    return unsubscribe;
  }, []);

  const handleAuthentication = async () => {
    // 1. Boş alan kontrolü
    if (email === '' || password === '') {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    // 2. Sadece üniversite mailine izin verme
    if (!email.endsWith('@usr.aku.edu.tr')) {
      Alert.alert("Erişim Reddedildi", "Sadece @usr.aku.edu.tr uzantılı okul e-postası ile işlem yapabilirsiniz.");
      return;
    }

    // 3. Firebase'e bağlanma ve kayıt/giriş yapma işlemleri
    // Başarılı olunca yukarıdaki onAuthStateChanged dinleyicisi ana sayfaya yönlendirir
    try {
      if (isLogin) {
        // Zaten hesabı varsa giriş yap
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Yeni hesap oluştur
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      // Şifre 6 karakterden kısaysa veya mail zaten kayıtlıysa Firebase'in vereceği hatayı göster
      Alert.alert("İşlem Başarısız", error.message);
    }
  };

  // Oturum kontrol edilirken form yerine yükleme göstergesi
  if (checking) {
    return (
      <View style={[styles.container, { alignItems: 'center' }]}>
        <ActivityIndicator color="#208AEF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>CS</Text>
      </View>

      <Text style={styles.title}>CampusSwap</Text>
      <Text style={styles.subtitle}>Öğrenciler arası pazar yeri</Text>

      <View style={styles.segment}>
        <TouchableOpacity
          style={[styles.segmentItem, isLogin && styles.segmentItemActive]}
          onPress={() => setIsLogin(true)}
        >
          <Text style={[styles.segmentText, isLogin && styles.segmentTextActive]}>Giriş yap</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentItem, !isLogin && styles.segmentItemActive]}
          onPress={() => setIsLogin(false)}
        >
          <Text style={[styles.segmentText, !isLogin && styles.segmentTextActive]}>Kayıt ol</Text>
        </TouchableOpacity>
      </View>

      <TextInput 
        style={[styles.input, focused === 'email' && styles.inputFocused]} 
        placeholder="E-posta Adresi (@usr.aku.edu.tr)" 
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        onFocus={() => setFocused('email')}
        onBlur={() => setFocused(null)}
      />
      
      <View style={[styles.passwordWrap, focused === 'password' && styles.inputFocused]}>
        <TextInput 
          style={styles.passwordInput} 
          placeholder="Şifre (En az 6 karakter)" 
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
          onFocus={() => setFocused('password')}
          onBlur={() => setFocused(null)}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Text style={styles.showText}>{showPassword ? 'Gizle' : 'Göster'}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleAuthentication}>
        <Text style={styles.buttonText}>{isLogin ? "Giriş Yap" : "Kayıt Ol"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsLogin(!isLogin)} style={styles.switchButton}>
        <Text style={styles.switchText}>
          {isLogin ? "Hesabın yok mu? Kayıt Ol" : "Zaten hesabın var mı? Giriş Yap"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },

  // Logo kutusu
  logo: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#208AEF', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 16 },
  logoText: { color: '#fff', fontSize: 24, fontWeight: '800' },

  title: { fontSize: 32, fontWeight: 'bold', color: '#0056b3', textAlign: 'center', marginBottom: 5 },
  subtitle: { fontSize: 14, color: 'gray', textAlign: 'center', marginBottom: 30 },

  // Giriş yap / Kayıt ol seçici
  segment: { flexDirection: 'row', backgroundColor: '#E7ECF4', borderRadius: 12, padding: 4, marginBottom: 20 },
  segmentItem: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  segmentItemActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  segmentText: { fontSize: 14, fontWeight: '600', color: '#5B6B82' },
  segmentTextActive: { color: '#0F1B2D', fontWeight: '700' },

  // Alanlar ve mavi odak çerçevesi
  input: { borderWidth: 1.5, borderColor: '#ddd', padding: 15, borderRadius: 8, marginBottom: 15, fontSize: 16 },
  inputFocused: { borderColor: '#208AEF' },

  // Şifre alanı ve Göster/Gizle
  passwordWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 15, marginBottom: 15 },
  passwordInput: { flex: 1, paddingVertical: 15, fontSize: 16 },
  showText: { color: '#208AEF', fontWeight: '700', fontSize: 14, paddingLeft: 12 },

  button: { backgroundColor: '#0056b3', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  switchButton: { marginTop: 20, alignItems: 'center' },
  switchText: { color: '#0056b3', fontSize: 14, fontWeight: '600' }
});