import { StyleSheet, Text, TouchableOpacity, type ViewStyle } from 'react-native';
import { colors, radii } from '../../theme/theme';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'solid' | 'outline';
  disabled?: boolean;
  style?: ViewStyle;
}

export default function PrimaryButton({
  title,
  onPress,
  variant = 'solid',
  disabled = false,
  style,
}: PrimaryButtonProps) {
  const isOutline = variant === 'outline';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        isOutline ? styles.outline : styles.solid,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.text, isOutline ? styles.outlineText : styles.solidText]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  solid: {
    backgroundColor: colors.primary,
  },
  outline: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 15,
    fontWeight: '800',
  },
  solidText: {
    color: '#FFFFFF',
  },
  outlineText: {
    color: colors.primary,
  },
});
