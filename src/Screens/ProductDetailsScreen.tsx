import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getProductImage } from '../assets/productImages';
import PrimaryButton from '../components/buttons/PrimaryButton';
import AppIcon from '../components/common/AppIcon';
import ImageZoomModal from '../components/common/ImageZoomModal';
import ProductBottleArt from '../components/common/ProductBottleArt';
import ScreenHeader from '../components/common/ScreenHeader';
import WaveHeader from '../components/common/WaveHeader';
import { useCart } from '../context/CartContext';
import type { MainStackParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';
import { formatPrice } from '../types/models';

type Props = NativeStackScreenProps<MainStackParamList, 'ProductDetails'>;

export default function ProductDetailsScreen({ navigation, route }: Props) {
  const { products, cart, cartCount, cartTotal, wishlist, addToCart, toggleWishlist } = useCart();
  const product =
    products.find((item) => item.id === route.params.productId) ?? products[0];

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? product.id,
  );
  const [quantity, setQuantity] = useState(1);
  const [zoomVisible, setZoomVisible] = useState(false);
  const [addedLabel, setAddedLabel] = useState<string | null>(null);
  const [jumpingImageKey, setJumpingImageKey] = useState<string | null>(null);

  const jumpAnim = useRef(new Animated.Value(0)).current;
  const cartBounce = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setSelectedVariantId(product.variants[0]?.id ?? product.id);
    setQuantity(1);
  }, [product]);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const isWishlisted = wishlist.includes(product.id);

  function goToCart() {
    navigation.navigate('MainTabs', { screen: 'Cart' });
  }

  function handleAddToCart() {
    if (!selectedVariant) return;
    addToCart(selectedVariant.id, quantity);
    setAddedLabel(`Added ${quantity} × ${selectedVariant.label} to Cart`);
    setJumpingImageKey(selectedVariant.imageKey);
    jumpAnim.setValue(0);

    Animated.sequence([
      Animated.timing(jumpAnim, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(cartBounce, {
          toValue: 1.32,
          duration: 130,
          useNativeDriver: true,
        }),
        Animated.spring(cartBounce, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setJumpingImageKey(null);
    });

    setQuantity(1);
  }

  return (
    <View style={styles.root}>
      <WaveHeader height={86} absolute />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader
          title=""
          transparent
          onBack={() => navigation.goBack()}
          rightElement={
            <View style={styles.headerRight}>
              <TouchableOpacity
                onPress={() => toggleWishlist(product.id)}
                style={styles.heartBtn}
                hitSlop={8}
              >
                <Text style={[styles.heartGlyph, isWishlisted && styles.heartActive]}>
                  {isWishlisted ? '♥' : '♡'}
                </Text>
              </TouchableOpacity>
              <Animated.View style={{ transform: [{ scale: cartBounce }] }}>
                <TouchableOpacity
                  onPress={goToCart}
                  style={styles.cartHeaderBtn}
                  hitSlop={8}
                >
                  <AppIcon name="cart" size={18} color={colors.textPrimary} />
                  {cartCount > 0 ? (
                    <View style={styles.cartHeaderBadge}>
                      <Text style={styles.cartHeaderBadgeText}>{cartCount}</Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              </Animated.View>
            </View>
          }
        />

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setZoomVisible(true)}
            style={styles.heroBox}
          >
            <ProductBottleArt
              name={selectedVariant?.imageKey ?? product.imageKey}
              tone={product.tone}
              labelColor={product.labelColor}
              size="lg"
            />
            <View style={styles.zoomHint}>
              <Text style={styles.zoomHintText}>Tap to zoom</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.infoSection}>
            <Text style={styles.title}>{product.name}</Text>
            <Text style={styles.subtitle}>
              {product.subtitle} • {selectedVariant?.label}
            </Text>

            <View style={styles.priceRow}>
              <Text style={styles.price}>
                {selectedVariant && selectedVariant.price > 0
                  ? `${formatPrice(selectedVariant.price)} / case`
                  : 'Price to be updated'}
              </Text>
              <View style={styles.stockBadge}>
                <View style={styles.stockDot} />
                <Text style={styles.stockText}>
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </Text>
              </View>
            </View>

            {selectedVariant?.freeWaterBottles ? (
              <View style={styles.offerBanner}>
                <AppIcon name="gift" size={15} color={colors.success} />
                <Text style={styles.offerText}>
                  Offer: {selectedVariant.freeWaterBottles} Water Bottles Free per case
                </Text>
              </View>
            ) : null}

            <View style={styles.divider} />

            <Text style={styles.variantHeading}>
              Available Pack Sizes ({product.variants.length})
            </Text>

            <View style={styles.variantGrid}>
              {product.variants.map((variant) => {
                const active = variant.id === selectedVariant?.id;
                const inCartQty = cart[variant.id] ?? 0;
                return (
                  <TouchableOpacity
                    key={variant.id}
                    activeOpacity={0.85}
                    onPress={() => {
                      setSelectedVariantId(variant.id);
                      setQuantity(1);
                    }}
                    style={[styles.variantCard, active && styles.variantCardActive]}
                  >
                    {inCartQty > 0 ? (
                      <View style={styles.variantCartBadge}>
                        <Text style={styles.variantCartBadgeText}>{inCartQty} in cart</Text>
                      </View>
                    ) : null}
                    <Image
                      source={getProductImage(variant.imageKey)}
                      style={styles.variantThumb}
                      resizeMode="contain"
                    />
                    <Text
                      style={[styles.variantLabel, active && styles.variantLabelActive]}
                      numberOfLines={2}
                    >
                      {variant.label}
                    </Text>
                    {variant.price > 0 ? (
                      <Text style={styles.variantPrice}>₹{variant.price}</Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.stepperWrap}>
              <TouchableOpacity
                onPress={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
                style={styles.stepBtn}
              >
                <Text style={styles.stepText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <TouchableOpacity
                onPress={() => setQuantity((q) => q + 1)}
                style={styles.stepBtn}
              >
                <Text style={styles.stepText}>+</Text>
              </TouchableOpacity>
            </View>

            {addedLabel ? (
              <View style={styles.addedBanner}>
                <Text style={styles.addedBannerText}>✓ {addedLabel}</Text>
              </View>
            ) : null}

            <PrimaryButton
              title={`Add ${selectedVariant?.label ?? ''} to Cart`}
              onPress={handleAddToCart}
              disabled={!product.inStock}
              style={styles.cartBtn}
            />

            <PrimaryButton
              title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
              variant="outline"
              onPress={() => toggleWishlist(product.id)}
            />
          </View>
        </ScrollView>

        {cartCount > 0 ? (
          <View style={styles.bottomCartBar}>
            <View>
              <Text style={styles.bottomCartCount}>
                {cartCount} {cartCount === 1 ? 'case' : 'cases'} selected
              </Text>
              <Text style={styles.bottomCartTotal}>{formatPrice(cartTotal)}</Text>
            </View>
            <TouchableOpacity style={styles.goCartBtn} onPress={goToCart} activeOpacity={0.85}>
              <Text style={styles.goCartBtnText}>View My Cart →</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {jumpingImageKey ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.jumpingItem,
              {
                opacity: jumpAnim.interpolate({
                  inputRange: [0, 0.75, 1],
                  outputRange: [1, 0.9, 0],
                }),
                transform: [
                  {
                    translateX: jumpAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 128],
                    }),
                  },
                  {
                    translateY: jumpAnim.interpolate({
                      inputRange: [0, 0.45, 1],
                      outputRange: [0, -240, -470],
                    }),
                  },
                  {
                    scale: jumpAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 0.32],
                    }),
                  },
                ],
              },
            ]}
          >
            <Image
              source={getProductImage(jumpingImageKey)}
              style={styles.jumpingThumb}
              resizeMode="contain"
            />
          </Animated.View>
        ) : null}

        <ImageZoomModal
          visible={zoomVisible}
          image={getProductImage(selectedVariant?.imageKey ?? product.imageKey)}
          title={product.name}
          subtitle={selectedVariant?.label}
          onClose={() => setZoomVisible(false)}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  safeArea: { flex: 1 },
  scrollContent: { paddingBottom: 32 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.divider,
  },
  heartGlyph: { fontSize: 19, color: colors.textMuted },
  heartActive: { color: colors.primary },
  cartHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.divider,
  },
  cartHeaderGlyph: { fontSize: 18 },
  cartHeaderBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  cartHeaderBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  heroBox: {
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  zoomHint: {
    position: 'absolute',
    bottom: 6,
    right: 20,
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  zoomHintText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  infoSection: { paddingHorizontal: 20, paddingTop: 6 },
  title: {
    fontSize: 23,
    fontWeight: '900',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  price: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginRight: 6,
  },
  stockText: { fontSize: 12, fontWeight: '800', color: colors.success },
  offerBanner: {
    marginTop: 12,
    backgroundColor: colors.successSoft,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  offerText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.success,
    textAlign: 'center',
  },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: 16 },
  variantHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  variantGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  variantCard: {
    width: '30.8%',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1.2,
    borderColor: colors.border,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  variantCartBadge: {
    position: 'absolute',
    top: -7,
    right: -4,
    backgroundColor: colors.success,
    borderRadius: radii.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
    zIndex: 2,
  },
  variantCartBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  variantCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  variantThumb: {
    width: 44,
    height: 52,
    marginBottom: 6,
  },
  variantLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  variantLabelActive: {
    color: colors.primary,
    fontWeight: '800',
  },
  variantPrice: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: 2,
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  stepBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 22, fontWeight: '800', color: colors.primary },
  qtyValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    minWidth: 24,
    textAlign: 'center',
  },
  addedBanner: {
    backgroundColor: colors.successSoft,
    borderRadius: radii.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
    alignItems: 'center',
  },
  addedBannerText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.success,
  },
  cartBtn: { marginBottom: 12 },
  bottomCartBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1F242D',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
  },
  bottomCartCount: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#CBD5E1',
  },
  bottomCartTotal: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  goCartBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radii.pill,
  },
  goCartBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  jumpingItem: {
    position: 'absolute',
    bottom: 130,
    alignSelf: 'center',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  jumpingThumb: {
    width: 40,
    height: 44,
  },
});
