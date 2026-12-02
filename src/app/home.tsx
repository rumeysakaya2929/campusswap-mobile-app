import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { collection, deleteDoc, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Image, Linking, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../firebaseConfig';

const CATEGORIES = ['Tümü', 'Kitap / Ders Notu', 'Elektronik', 'Kırtasiye', 'Diğer'];

export default function HomeScreen() {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');

  const [isImageModalVisible, setIsImageModalVisible] = useState(false);
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);

  const [isTradeModalVisible, setIsTradeModalVisible] = useState(false);
  const [selectedTradeItem, setSelectedTradeItem] = useState<any>(null);
  const [tradeOfferText, setTradeOfferText] = useState('');

  // Arama önerileri (Autocomplete) için state
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'listings'), orderBy('createdAt', 'desc')); 
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const items: any[] = [];
      querySnapshot.forEach((doc) => items.push({ id: doc.id, ...doc.data() }));
      setListings(items);
      setLoading(false);
    }, (error) => {
      console.log("İlanları çekerken hata oluştu:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleOpenImage = (uri: string) => {
    setSelectedImageUri(uri);
    setIsImageModalVisible(true);
  };

  const handleContactSeller = (email: string, title: string) => {
    const subject = encodeURIComponent(`CampusSwap - ${title} İlanınız Hakkında`);
    const body = encodeURIComponent(`Merhaba, CampusSwap pazar yerindeki "${title}" ilanınızla ilgileniyorum. Hala satılık mı?`);
    const mailtoUrl = `mailto:${email}?subject=${subject}&body=${body}`;

    Linking.canOpenURL(mailtoUrl)
      .then((supported) => {
        if (!supported) Alert.alert("Hata", "E-posta uygulamanız açılamadı.");
        else Linking.openURL(mailtoUrl);
      }).catch((err) => console.log(err));
  };

  const handleOpenTradeModal = (item: any) => {
    setSelectedTradeItem(item);
    setTradeOfferText('');
    setIsTradeModalVisible(true);
  };

  const handleSendTradeOffer = () => {
    if (!tradeOfferText.trim()) {
      Alert.alert('Uyarı', 'Lütfen ne teklif ettiğinizi yazın.');
      return;
    }
    const { userEmail, title } = selectedTradeItem;
    const subject = encodeURIComponent(`CampusSwap - ${title} İçin Takas Teklifi`);
    const body = encodeURIComponent(`Merhaba, CampusSwap uygulamasındaki "${title}" ilanınız için bir takas teklifim var.\n\nTeklif Ettiğim Ürün: ${tradeOfferText}\n\nTeklifimi kabul ederseniz veya reddederseniz bu e-posta üzerinden bana dönüş yapabilirsiniz. İyi günler!`);
    const mailtoUrl = `mailto:${userEmail}?subject=${subject}&body=${body}`;

    Linking.canOpenURL(mailtoUrl)
      .then((supported) => {
        if (!supported) Alert.alert("Hata", "E-posta uygulamanız açılamadı.");
        else {
          Linking.openURL(mailtoUrl);
          setIsTradeModalVisible(false);
        }
      }).catch((err) => console.log(err));
  };

  const handleDeleteListing = (id: string, userEmail: string) => {
    if (auth.currentUser?.email !== userEmail) return;
    Alert.alert("İlanı Sil", "Bu ilanı silmek istediğinizden emin misiniz?", [
      { text: "Vazgeç", style: "cancel" },
      { text: "Evet, Sil", style: "destructive", onPress: async () => await deleteDoc(doc(db, 'listings', id)) }
    ]);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/'); 
    } catch (error) {
      console.log("Çıkış hatası:", error);
    }
  };

  const filteredListings = listings.filter((item) => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Tümü' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Arama çubuğuna yazılan metne göre benzersiz ilan başlıklarını filtreleme
  const uniqueTitles = Array.from(new Set(listings.map(item => item.title)));
  const suggestions = uniqueTitles.filter(title =>
    title && title.toLowerCase().includes(searchQuery.toLowerCase()) && title.toLowerCase() !== searchQuery.toLowerCase()
  ).slice(0, 5);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>CampusSwap Pazar Yeri</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Çıkış</Text>
        </TouchableOpacity>
      </View>

      {/* ARAMA VE ÖNERİ KUTUSU KAPSAYICISI */}
      <View style={styles.searchContainer}>
        <TextInput 
          style={styles.searchInput} 
          placeholder="Ürün veya kitap adı ara..." 
          placeholderTextColor="#888" 
          value={searchQuery} 
          onChangeText={(text) => {
            setSearchQuery(text);
            setShowSuggestions(true);
          }} 
          onFocus={() => setShowSuggestions(true)}
        />
        
        {/* Öneriler listesi açılır menüsü */}
        {showSuggestions && searchQuery.length > 0 && suggestions.length > 0 && (
          <View style={styles.suggestionsDropdown}>
            {suggestions.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestionItem}
                onPress={() => {
                  setSearchQuery(item);
                  setShowSuggestions(false);
                }}
              >
                <Text style={styles.suggestionText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={styles.filterWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity key={cat} style={[styles.filterButton, selectedCategory === cat && styles.selectedFilterButton]} onPress={() => setSelectedCategory(cat)}>
              <Text style={[styles.filterButtonText, selectedCategory === cat && styles.selectedFilterButtonText]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <TouchableOpacity style={styles.addButton} onPress={() => router.push('/create')}>
        <Text style={styles.addButtonText}>+ Yeni İlan Ekle</Text>
      </TouchableOpacity>

      {loading ? (
        <Text style={styles.infoText}>İlanlar yükleniyor...</Text>
      ) : filteredListings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.infoText}>Aradığınız kriterlere uygun ilan bulunamadı.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredListings}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const isOwner = auth.currentUser?.email === item.userEmail;

            return (
              <View style={styles.card}>
                {item.image && (
                  <TouchableOpacity onPress={() => handleOpenImage(item.image)} activeOpacity={0.9}>
                    <Image source={{ uri: item.image }} style={styles.cardImage} />
                  </TouchableOpacity>
                )}

                <View style={styles.cardHeaderRow}>
                  <View style={styles.badgeRow}>
                    <Text style={styles.categoryBadge}>{item.category || 'Genel'}</Text>
                    {item.condition && <Text style={styles.conditionBadge}>{item.condition}</Text>}
                    {item.isTradeable && <Text style={styles.tradeBadge}>🔄 Takasa Açık</Text>}
                  </View>
                  <Text style={styles.cardPrice}>{item.price}</Text>
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                
                <View style={styles.cardFooter}>
                  <Text style={styles.cardUser}>Ekleyen: {item.userEmail}</Text>
                  
                  {isOwner ? (
                    <View style={styles.actionRow}>
                      <TouchableOpacity style={styles.editButton} onPress={() => router.push({ pathname: '/edit', params: { id: item.id } })}>
                        <Text style={styles.editButtonText}>Düzenle</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteListing(item.id, item.userEmail)}>
                        <Text style={styles.deleteButtonText}>Sil</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.actionRow}>
                      {item.isTradeable && (
                        <TouchableOpacity style={styles.tradeOfferButton} onPress={() => handleOpenTradeModal(item)}>
                          <Text style={styles.tradeOfferButtonText}>Takas Et</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity style={styles.contactButton} onPress={() => handleContactSeller(item.userEmail, item.title)}>
                        <Text style={styles.contactButtonText}>Satın Al</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Büyük Fotoğraf Modalı */}
      <Modal visible={isImageModalVisible} transparent={true} animationType="fade" onRequestClose={() => setIsImageModalVisible(false)}>
        <View style={styles.modalBackground}>
          <TouchableOpacity style={styles.modalCloseArea} activeOpacity={1} onPress={() => setIsImageModalVisible(false)}>
            {selectedImageUri && <Image source={{ uri: selectedImageUri }} style={styles.fullscreenImage} />}
            <TouchableOpacity style={styles.closeButton} onPress={() => setIsImageModalVisible(false)}>
              <Text style={styles.closeButtonText}>Kapat</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Takas Teklifi Modalı */}
      <Modal visible={isTradeModalVisible} transparent={true} animationType="slide" onRequestClose={() => setIsTradeModalVisible(false)}>
        <View style={styles.tradeModalBackground}>
          <View style={styles.tradeModalContainer}>
            <Text style={styles.tradeModalTitle}>Takas Teklifi Yap</Text>
            <Text style={styles.tradeModalSub}>"{selectedTradeItem?.title}" ürünü için ne teklif ediyorsunuz?</Text>
            
            <TextInput style={styles.tradeInput} placeholder="Örn: Sıfır ayarında Fizik 101 kitabı..." placeholderTextColor="#888" multiline numberOfLines={3} value={tradeOfferText} onChangeText={setTradeOfferText} />

            <View style={styles.tradeModalButtons}>
              <TouchableOpacity style={styles.tradeCancelButton} onPress={() => setIsTradeModalVisible(false)}>
                <Text style={styles.tradeCancelButtonText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tradeSubmitButton} onPress={handleSendTradeOffer}>
                <Text style={styles.tradeSubmitButtonText}>Teklifi Gönder</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#0056b3' },
  logoutButton: { backgroundColor: '#dc3545', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 6 },
  logoutText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  
  searchContainer: { position: 'relative', zIndex: 10, marginBottom: 15, elevation: 5 },
  searchInput: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, fontSize: 15 },
  suggestionsDropdown: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, position: 'absolute', top: 50, left: 0, right: 0, maxHeight: 200, elevation: 5, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, zIndex: 20 },
  suggestionItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  suggestionText: { fontSize: 15, color: '#333' },

  filterWrapper: { height: 40, marginBottom: 15, zIndex: 1 },
  filterContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  filterButton: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16, backgroundColor: '#e2e8f0', borderWidth: 1, borderColor: '#cbd5e1', height: 34, justifyContent: 'center' },
  selectedFilterButton: { backgroundColor: '#0056b3', borderColor: '#0056b3' },
  filterButtonText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  selectedFilterButtonText: { color: '#fff' },
  addButton: { backgroundColor: '#28a745', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 15, zIndex: 1 },
  addButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  infoText: { textAlign: 'center', color: 'gray', marginTop: 40, fontSize: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#eee', shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 3, elevation: 1, zIndex: 1 },
  
  // Tam boyutlu resim görünümü için güncellenen stil
  cardImage: { 
    width: '100%', 
    height: 250, 
    borderRadius: 8, 
    marginBottom: 12, 
    resizeMode: 'contain', 
    backgroundColor: '#f1f5f9' 
  },
  
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  badgeRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1, marginRight: 10 },
  categoryBadge: { backgroundColor: '#e2e8f0', color: '#1e293b', fontSize: 11, fontWeight: '600', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 4 },
  conditionBadge: { backgroundColor: '#fef3c7', color: '#92400e', fontSize: 11, fontWeight: '600', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 4 },
  tradeBadge: { backgroundColor: '#dcfce3', color: '#166534', fontSize: 11, fontWeight: '600', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 4 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cardPrice: { fontSize: 15, color: '#28a745', fontWeight: '600' },
  cardFooter: { flexDirection: 'column', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f1f5f9', gap: 12 },
  cardUser: { fontSize: 12, color: '#888' },
  actionRow: { flexDirection: 'row', gap: 8, alignSelf: 'flex-end' },
  editButton: { backgroundColor: '#e0f2fe', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 6 },
  editButtonText: { color: '#0284c7', fontSize: 12, fontWeight: 'bold' },
  deleteButton: { backgroundColor: '#fee2e2', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 6 },
  deleteButtonText: { color: '#dc2626', fontSize: 12, fontWeight: 'bold' },
  contactButton: { backgroundColor: '#f0fdf4', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, borderColor: '#bbf7d0' },
  contactButtonText: { color: '#15803d', fontSize: 12, fontWeight: 'bold' },
  tradeOfferButton: { backgroundColor: '#fef3c7', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, borderColor: '#fde68a' },
  tradeOfferButtonText: { color: '#b45309', fontSize: 12, fontWeight: 'bold' },
  modalBackground: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  modalCloseArea: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  fullscreenImage: { width: '90%', height: '70%', resizeMode: 'contain' },
  closeButton: { position: 'absolute', bottom: 50, backgroundColor: 'rgba(255,255,255,0.2)', paddingVertical: 10, paddingHorizontal: 30, borderRadius: 20, borderWidth: 1, borderColor: '#fff' },
  closeButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  tradeModalBackground: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  tradeModalContainer: { width: '100%', backgroundColor: '#fff', padding: 20, borderRadius: 12, elevation: 5 },
  tradeModalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  tradeModalSub: { fontSize: 14, color: '#555', marginBottom: 15 },
  tradeInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 15, backgroundColor: '#fafafa', minHeight: 80, textAlignVertical: 'top', marginBottom: 20 },
  tradeModalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  tradeCancelButton: { paddingVertical: 10, paddingHorizontal: 15, borderRadius: 8 },
  tradeCancelButtonText: { color: '#555', fontWeight: 'bold', fontSize: 15 },
  tradeSubmitButton: { backgroundColor: '#28a745', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  tradeSubmitButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 }
});