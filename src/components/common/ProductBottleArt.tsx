import { Image, StyleSheet, View } from 'react-native';
import { getProductImage } from '../../assets/productImages';

interface ProductBottleArtProps {
  name: string;
  tone?: string;
  labelColor?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function ProductBottleArt({ name, size = 'md' }: ProductBottleArtProps) {
  const dimensions =
    size === 'sm'
      ? { width: 42, height: 50 }
      : size === 'lg'
        ? { width: 175, height: 205 }
        : { width: 72, height: 84 };

  return (
    <View style={[styles.wrap, dimensions]}>
      <Image
        source={getProductImage(name)}
        style={styles.image}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
