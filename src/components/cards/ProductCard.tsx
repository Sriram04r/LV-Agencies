import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radii } from '../../theme/theme';
import { formatPrice, type Product } from '../../types/models';
import ProductBottleArt from '../common/ProductBottleArt';

interface ProductCardProps {
  product: Product;
  quantity: number;
  isWishlisted: boolean;
  onPress: () => void;
  onToggleWishlist: () => void;
  onAdd: () => void;
  onRemove: () => void;
}

export default function ProductCard({
  product,
  quantity,
  isWishlisted,
  onPress,
  onToggleWishlist,
  onAdd,
  onRemove,
}: ProductCardProps) {
  const hasMultipleSizes = product.variants.length > 1;
  const displayLeft =
    product.price > 0
      ? hasMultipleSizes
        ? `From ₹${product.price}`
        : formatPrice(product.price)
      : hasMultipleSizes
        ? `${product.variants.length} sizes`
        : product.pack;

  return (
    <TouchableOpacity activeOpacity={0.88} onPress={onPress} style={styles.card}>
      <TouchableOpacity onPress={onToggleWishlist} style={styles.heartBtn} hitSlop={8}>
        <Text style={[styles.heartGlyph, isWishlisted && styles.heartActive]}>
          {isWishlisted ? '♥' : '♡'}
        </Text>
      </TouchableOpacity>

      <View style={styles.artBox}>
        <ProductBottleArt
          name={product.imageKey}
          tone={product.tone}
          labelColor={product.labelColor}
          size="md"
        />
      </View>

      <View style={styles.meta}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={styles.pack} numberOfLines={1}>
          {product.pack}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.price} numberOfLines={1}>
          {displayLeft}
        </Text>

        {!product.inStock ? (
          <View style={styles.outStockBadge}>
            <Text style={styles.outStockText}>Out of Stock</Text>
          </View>
        ) : hasMultipleSizes ? (
          <TouchableOpacity onPress={onPress} style={styles.addBtn} activeOpacity={0.85}>
            <Text style={styles.addBtnText}>
              {quantity > 0 ? `In Cart (${quantity})` : 'Sizes ›'}
            </Text>
          </TouchableOpacity>
        ) : quantity === 0 ? (
          <TouchableOpacity onPress={onAdd} style={styles.addBtn} activeOpacity={0.85}>
            <Text style={styles.addBtnText}>Add +</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.qtyControl}>
            <TouchableOpacity onPress={onRemove} style={styles.qtyStep} hitSlop={4}>
              <Text style={styles.qtyStepText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity onPress={onAdd} style={styles.qtyStep} hitSlop={4}>
              <Text style={styles.qtyStepText}>+</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48.2%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.divider,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 2,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartGlyph: {
    fontSize: 18,
    lineHeight: 20,
    color: colors.textMuted,
  },
  heartActive: {
    color: colors.primary,
  },
  artBox: {
    height: 98,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    marginBottom: 8,
  },
  meta: {
    minHeight: 36,
    justifyContent: 'center',
  },
  name: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  pack: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    height: 30,
  },
  price: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  addBtn: {
    height: 28,
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  outStockBadge: {
    height: 28,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outStockText: {
    color: colors.primary,
    fontSize: 10.5,
    fontWeight: '800',
  },
  qtyControl: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingHorizontal: 6,
  },
  qtyStep: {
    width: 20,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyStepText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 16,
  },
  qtyValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    minWidth: 16,
    textAlign: 'center',
  },
});
