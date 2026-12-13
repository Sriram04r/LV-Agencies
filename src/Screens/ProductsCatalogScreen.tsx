import { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ProductCard from '../components/cards/ProductCard';
import AppIcon from '../components/common/AppIcon';
import ScreenHeader from '../components/common/ScreenHeader';
import { useCart } from '../context/CartContext';
import type { MainStackParamList, MainTabParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Products'>,
  NativeStackScreenProps<MainStackParamList>
>;

const CATEGORY_TABS = ['All', 'Soft Drinks', 'Juices', 'Water', 'Soda'] as const;

export default function ProductsCatalogScreen({ navigation, route }: Props) {
  const {
    products,
    wishlist,
    getProductCartCount,
    addToCart,
    removeFromCart,
    toggleWishlist,
  } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<string>(
    route.params?.category ?? 'All',
  );
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (route.params?.category) {
      setSelectedCategory(route.params.category);
    }
  }, [route.params?.category]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const catMatch = selectedCategory === 'All' || product.category === selectedCategory;
      const searchMatch = product.name.toLowerCase().includes(search.trim().toLowerCase());
      return catMatch && searchMatch;
    });
  }, [products, search, selectedCategory]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="Products" onBack={() => navigation.navigate('Home')} />

      <View style={styles.controls}>
        <View style={styles.searchBox}>
          <View style={styles.searchIcon}>
            <AppIcon name="search" size={16} color={colors.textMuted} />
          </View>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search products..."
            placeholderTextColor={colors.placeholder}
            style={styles.searchInput}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORY_TABS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.gridWrap} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantity={getProductCartCount(product)}
              isWishlisted={wishlist.includes(product.id)}
              onPress={() => navigation.navigate('ProductDetails', { productId: product.id })}
              onToggleWishlist={() => toggleWishlist(product.id)}
              onAdd={() => addToCart(product.variants[0].id)}
              onRemove={() => removeFromCart(product.variants[0].id)}
            />
          ))}
        </View>

        {filteredProducts.length === 0 ? (
          <Text style={styles.emptyText}>No products match your search.</Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  controls: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  searchBox: {
    height: 46,
    borderRadius: radii.md,
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: { fontSize: 14, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: colors.textPrimary },
  chipsRow: { paddingBottom: 8, gap: 8 },
  chip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  gridWrap: { padding: 16, paddingBottom: 24 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginTop: 40,
    fontSize: 14,
  },
});
