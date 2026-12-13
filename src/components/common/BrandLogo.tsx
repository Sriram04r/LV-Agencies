import { Image, StyleSheet, View } from 'react-native';
import { colors } from '../../theme/theme';

const LV_LOGO = require('../../assets/images/lv-logo.jpg');

interface BrandLogoProps {
  compact?: boolean;
}

export default function BrandLogo({ compact = false }: BrandLogoProps) {
  if (compact) {
    return (
      <View style={styles.compactBox}>
        <Image source={LV_LOGO} style={styles.compactImage} resizeMode="contain" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image source={LV_LOGO} style={styles.fullImage} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FDFCF9',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1.2,
    borderColor: '#EBD9B5',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  fullImage: {
    width: 148,
    height: 118,
  },
  compactBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FDFCF9',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#EBD9B5',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  compactImage: {
    width: 54,
    height: 40,
  },
});
