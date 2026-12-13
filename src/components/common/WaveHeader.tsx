import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme/theme';

interface WaveHeaderProps {
  height?: number;
  absolute?: boolean;
}

export default function WaveHeader({ height = 72, absolute = false }: WaveHeaderProps) {
  return (
    <View
      style={[styles.wrapper, { height }, absolute && styles.absolute]}
      pointerEvents="none"
    >
      <View style={styles.secondaryRibbon} />
      <View style={styles.primaryBlob} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  primaryBlob: {
    position: 'absolute',
    top: -118,
    left: -55,
    width: '74%',
    height: 168,
    borderRadius: 140,
    backgroundColor: colors.primary,
    transform: [{ rotate: '-10deg' }],
  },
  secondaryRibbon: {
    position: 'absolute',
    top: -124,
    left: -20,
    width: '82%',
    height: 170,
    borderRadius: 140,
    backgroundColor: '#F3565C',
    opacity: 0.35,
    transform: [{ rotate: '-8deg' }],
  },
});
