import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db, isFirebaseConfigured } from './src/Services/firebase';
interface Product {
  id: string;
  name: string;
  pack: string;
  category: string;
  price: number;
  tone: string;
  active?: boolean;
}

const demoProducts: Product[] = [
  { id: 'cola-can', name: 'Sparkling Cola', pack: '6 x 300 ml cans', category: 'Cans', price: 360, tone: '#E31B23' },
  { id: 'orange-can', name: 'Orange Soda', pack: '12 x 250 ml cans', category: 'Cans', price: 720, tone: '#F6A400' },
  { id: 'lime-bottle', name: 'Lemon Drink', pack: '6 x 500 ml bottles', category: 'Bottles', price: 420, tone: '#9CBF38' },
  { id: 'water-bottle', name: 'Water', pack: '12 x 1 litre bottles', category: 'Bottles', price: 300, tone: '#4A90A4' },
];

export default function App() {
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    const productsQuery = query(collection(db, 'products'), where('active', '==', true));
    return onSnapshot(productsQuery, (snapshot) => {
      setProducts(snapshot.docs.map((document) => ({
        id: document.id,
        ...(document.data() as Omit<Product, 'id'>),
      })));
    });
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatches = category === 'All' || product.category === category;
      const searchMatches = product.name.toLowerCase().includes(search.toLowerCase());
      return categoryMatches && searchMatches;
    });
  }, [category, products, search]);

  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  const cartTotal = products.reduce((total, product) => total + (cart[product.id] ?? 0) * product.price, 0);

  async function handleLogin() {
    setLoginError('');
    if (!isFirebaseConfigured || !auth) {
      setSignedIn(true);
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setSignedIn(true);
    } catch {
      setLoginError('Invalid phone or password');
    }
  }

  function addToCart(productId: string) {
    setCart((current) => ({ ...current, [productId]: (current[productId] ?? 0) + 1 }));
  }

  function removeFromCart(productId: string) {
    setCart((current) => {
      const nextQuantity = (current[productId] ?? 0) - 1;
      const next = { ...current };
      if (nextQuantity <= 0) delete next[productId];
      else next[productId] = nextQuantity;
      return next;
    });
  }

  if (!signedIn) {
    return (
      <SafeAreaView style={styles.loginSafeArea}>
        <StatusBar style="light" />
        <View style={styles.loginPanel}>
          <Text style={styles.loginKicker}>LV AGENCIES</Text>
          <Text style={styles.loginTitle}>Order wholesale drinks</Text>
          <Text style={styles.loginCopy}>Live stock, fast reordering, and delivery updates.</Text>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Phone or email"
            placeholderTextColor="#9298A0"
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor="#9298A0"
            secureTextEntry
            style={styles.input}
          />
          {loginError ? <Text style={styles.loginError}>{loginError}</Text> : null}
          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Sign in</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSignedIn(true)}>
            <Text style={styles.demoLink}>Continue as demo customer</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>LV AGENCIES</Text>
            <Text style={styles.greeting}>Good morning</Text>
          </View>
          <TouchableOpacity style={styles.profileButton} onPress={() => setSignedIn(false)}>
            <Text style={styles.profileText}>LV</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.orderCard}>
          <View>
            <Text style={styles.orderLabel}>ACTIVE ORDER</Text>
            <Text style={styles.orderId}>#LV-1048</Text>
          </View>
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Out for delivery</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Browse</Text>
          <Text style={styles.linkText}>{isFirebaseConfigured ? 'Live stock' : 'Demo stock'}</Text>
        </View>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search products"
          placeholderTextColor="#9298A0"
          style={styles.searchInput}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
          {['All', 'Cans', 'Bottles', 'Family Packs', 'Juices'].map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setCategory(item)}
              style={[styles.category, item === category && styles.categoryActive]}
            >
              <Text style={[styles.categoryText, item === category && styles.categoryTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.productGrid}>
          {filteredProducts.map((product) => {
            const quantity = cart[product.id] ?? 0;
            return (
              <View key={product.id} style={styles.productCard}>
                <View style={[styles.productVisual, { backgroundColor: product.tone }]}>
                  <View style={styles.packMark} />
                </View>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPack}>{product.pack}</Text>
                <View style={styles.productFooter}>
                  <Text style={styles.productPrice}>Rs. {product.price}</Text>
                  {quantity === 0 ? (
                    <TouchableOpacity style={styles.addButton} onPress={() => addToCart(product.id)}>
                      <Text style={styles.addButtonText}>+</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.quantityControl}>
                      <TouchableOpacity onPress={() => removeFromCart(product.id)} style={styles.quantityButton}>
                        <Text style={styles.quantityText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.quantityValue}>{quantity}</Text>
                      <TouchableOpacity onPress={() => addToCart(product.id)} style={styles.quantityButton}>
                        <Text style={styles.quantityText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {cartCount > 0 ? (
        <TouchableOpacity style={styles.cartBar}>
          <View>
            <Text style={styles.cartCount}>{cartCount} items</Text>
            <Text style={styles.cartTotal}>Rs. {cartTotal}</Text>
          </View>
          <Text style={styles.checkoutText}>View cart</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.tabBar}>
          {['Home', 'Orders', 'Cart', 'Account'].map((tab, index) => (
            <TouchableOpacity key={tab} style={styles.tab}>
              <View style={[styles.tabIcon, index === 0 && styles.tabIconActive]} />
              <Text style={[styles.tabText, index === 0 && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F6F7F8' },
  loginSafeArea: { flex: 1, backgroundColor: '#17191C', justifyContent: 'flex-end' },
  loginPanel: { minHeight: '72%', backgroundColor: '#F6F7F8', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  loginKicker: { color: '#E31B23', fontSize: 12, fontWeight: '800', letterSpacing: 1, marginTop: 30 },
  loginTitle: { color: '#17191C', fontSize: 32, fontWeight: '800', marginTop: 10, maxWidth: 320 },
  loginCopy: { color: '#737982', fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 24 },
  input: { height: 52, borderRadius: 8, borderWidth: 1, borderColor: '#D9DDE2', backgroundColor: '#FFFFFF', paddingHorizontal: 16, marginBottom: 12, color: '#17191C' },
  loginError: { color: '#B42318', marginBottom: 8 },
  loginButton: { height: 52, borderRadius: 8, backgroundColor: '#E31B23', alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  loginButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  demoLink: { color: '#17191C', textAlign: 'center', fontWeight: '800', marginTop: 18 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  kicker: { color: '#E31B23', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  greeting: { color: '#17191C', fontSize: 26, fontWeight: '800', marginTop: 2 },
  profileButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#17191C', alignItems: 'center', justifyContent: 'center' },
  profileText: { color: '#FFFFFF', fontWeight: '800' },
  orderCard: { minHeight: 92, borderRadius: 8, backgroundColor: '#17191C', padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderLabel: { color: '#AEB3BA', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  orderId: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginTop: 7 },
  statusPill: { minHeight: 34, borderRadius: 17, backgroundColor: '#FFFFFF', paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#38A169', marginRight: 7 },
  statusText: { color: '#17191C', fontSize: 12, fontWeight: '800' },
  sectionHeader: { marginTop: 24, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: '#17191C', fontSize: 20, fontWeight: '800' },
  linkText: { color: '#E31B23', fontSize: 13, fontWeight: '800' },
  searchInput: { height: 46, borderRadius: 8, borderWidth: 1, borderColor: '#D9DDE2', backgroundColor: '#FFFFFF', paddingHorizontal: 14, color: '#17191C', marginBottom: 10 },
  categories: { flexDirection: 'row', marginBottom: 16 },
  category: { height: 38, paddingHorizontal: 16, marginRight: 8, borderRadius: 19, borderWidth: 1, borderColor: '#D9DDE2', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  categoryActive: { backgroundColor: '#17191C', borderColor: '#17191C' },
  categoryText: { color: '#60666E', fontSize: 13, fontWeight: '700' },
  categoryTextActive: { color: '#FFFFFF' },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  productCard: { width: '48%', minHeight: 238, marginBottom: 14, borderRadius: 8, backgroundColor: '#FFFFFF', padding: 10 },
  productVisual: { height: 132, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  packMark: { width: 58, height: 82, borderRadius: 29, borderWidth: 5, borderColor: 'rgba(255,255,255,0.72)' },
  productName: { color: '#17191C', fontSize: 15, fontWeight: '800', marginTop: 10 },
  productPack: { color: '#858B93', fontSize: 11, marginTop: 3 },
  productFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  productPrice: { color: '#17191C', fontSize: 15, fontWeight: '800' },
  addButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#E31B23', alignItems: 'center', justifyContent: 'center' },
  addButtonText: { color: '#FFFFFF', fontSize: 20, lineHeight: 22, fontWeight: '700' },
  quantityControl: { height: 32, borderRadius: 16, backgroundColor: '#17191C', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  quantityButton: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  quantityText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  quantityValue: { minWidth: 20, color: '#FFFFFF', textAlign: 'center', fontWeight: '800' },
  cartBar: { height: 72, backgroundColor: '#17191C', paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cartCount: { color: '#AEB3BA', fontSize: 11, fontWeight: '700' },
  cartTotal: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: 2 },
  checkoutText: { color: '#FFFFFF', backgroundColor: '#E31B23', overflow: 'hidden', borderRadius: 6, paddingHorizontal: 16, paddingVertical: 10, fontWeight: '800' },
  tabBar: { height: 72, borderTopWidth: 1, borderTopColor: '#E8EAED', backgroundColor: '#FFFFFF', flexDirection: 'row', paddingHorizontal: 10 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabIcon: { width: 22, height: 4, borderRadius: 2, backgroundColor: '#C7CBD0', marginBottom: 7 },
  tabIconActive: { backgroundColor: '#E31B23' },
  tabText: { color: '#858B93', fontSize: 11, fontWeight: '700' },
  tabTextActive: { color: '#17191C' },
});
