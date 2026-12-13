import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/theme';

export type AppIconName =
  | 'orders'
  | 'pin'
  | 'card'
  | 'upi'
  | 'bank'
  | 'cash'
  | 'support'
  | 'user'
  | 'info'
  | 'cart'
  | 'search'
  | 'trash'
  | 'phone'
  | 'clock'
  | 'truck'
  | 'box'
  | 'history'
  | 'gift'
  | 'mail';

interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
}

export default function AppIcon({
  name,
  size = 20,
  color = colors.textPrimary,
}: AppIconProps) {
  if (name === 'truck') {
    return <MaterialCommunityIcons name="truck-delivery-outline" size={size} color={color} />;
  }
  if (name === 'upi') {
    return <MaterialCommunityIcons name="qrcode-scan" size={size} color={color} />;
  }
  if (name === 'bank') {
    return <MaterialCommunityIcons name="bank-outline" size={size} color={color} />;
  }
  if (name === 'cash') {
    return <MaterialCommunityIcons name="cash" size={size} color={color} />;
  }

  const ionMap: Record<
    Exclude<AppIconName, 'truck' | 'upi' | 'bank' | 'cash'>,
    keyof typeof Ionicons.glyphMap
  > = {
    orders: 'receipt-outline',
    pin: 'location-outline',
    card: 'card-outline',
    support: 'help-circle-outline',
    user: 'person-outline',
    info: 'information-circle-outline',
    cart: 'cart-outline',
    search: 'search-outline',
    trash: 'trash-outline',
    phone: 'call-outline',
    clock: 'time-outline',
    history: 'time-outline',
    box: 'cube-outline',
    gift: 'gift-outline',
    mail: 'mail-outline',
  };

  return <Ionicons name={ionMap[name]} size={size} color={color} />;
}
