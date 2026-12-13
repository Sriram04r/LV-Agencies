import type { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../theme/theme';

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  rightElement?: ReactNode;
  transparent?: boolean;
}

export function BackChevron({ color = colors.textPrimary }: { color?: string }) {
  return (
    <View style={styles.chevronWrap}>
      <View style={[styles.chevronShape, { borderColor: color }]} />
    </View>
  );
}

export default function ScreenHeader({
  title,
  onBack,
  rightElement,
  transparent = false,
}: ScreenHeaderProps) {
  return (
    <View style={[styles.header, transparent && styles.headerTransparent]}>
      <View style={styles.sideSlot}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={[styles.backButton, transparent && styles.backButtonElevated]}
            hitSlop={10}
            activeOpacity={0.75}
          >
            <BackChevron />
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <View style={[styles.sideSlot, styles.sideRight]}>{rightElement}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  headerTransparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  sideSlot: {
    width: 44,
    height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  sideRight: {
    alignItems: 'flex-end',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonElevated: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  chevronWrap: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronShape: {
    width: 10,
    height: 10,
    borderLeftWidth: 2.4,
    borderBottomWidth: 2.4,
    transform: [{ rotate: '45deg' }, { translateX: 2 }],
    borderRadius: 1,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    paddingHorizontal: 8,
  },
});
