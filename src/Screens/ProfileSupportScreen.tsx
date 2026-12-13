import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PrimaryButton from '../components/buttons/PrimaryButton';
import AppIcon, { type AppIconName } from '../components/common/AppIcon';
import { useAuth } from '../context/AuthContext';
import type { MainStackParamList, MainTabParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Settings'>,
  NativeStackScreenProps<MainStackParamList>
>;

export default function ProfileSupportScreen({ navigation }: Props) {
  const { retailer, isAdmin, setAdminViewMode, signOut } = useAuth();
  const insets = useSafeAreaInsets();

  const menuItems: Array<{ icon: AppIconName; label: string; onPress: () => void }> = [
    {
      icon: 'orders',
      label: 'My Orders',
      onPress: () => navigation.navigate('Orders'),
    },
    {
      icon: 'pin',
      label: 'Saved Addresses',
      onPress: () => navigation.navigate('DeliveryAddress'),
    },
    {
      icon: 'card',
      label: 'Payment Method',
      onPress: () => navigation.navigate('PaymentMethod', { fromSettings: true }),
    },
    {
      icon: 'support',
      label: 'Help & Support',
      onPress: () =>
        Alert.alert(
          'LV Agencies Support',
          'Lakshmi Venkateswara Agencies\nUndrajavaram, Tanuku Andhra Pradesh\nPhone: +91 97055 67345',
        ),
    },
    {
      icon: 'user',
      label: 'Profile',
      onPress: () => navigation.navigate('ProfileDetails'),
    },
    {
      icon: 'info',
      label: 'About Us',
      onPress: () => navigation.navigate('AboutUs'),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={[styles.redHeader, { paddingTop: Math.max(24, insets.top + 16) }]}>
          <View style={styles.avatarCircle}>
            <AppIcon name="user" size={28} color={colors.primary} />
          </View>
          <Text style={styles.retailerName}>{retailer?.fullName || 'Retailer Name'}</Text>
          <Text style={styles.shopName}>{retailer?.shopName || 'Sri Rama Traders'}</Text>
        </View>

        <View style={styles.menuCard}>
          {menuItems.map((item, idx) => (
            <TouchableOpacity
              key={item.label}
              onPress={item.onPress}
              style={[styles.menuRow, idx < menuItems.length - 1 && styles.menuBorder]}
            >
              <View style={styles.menuIconWrap}>
                <AppIcon name={item.icon} size={18} color={colors.textPrimary} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.logoutWrap}>
          {isAdmin ? (
            <PrimaryButton
              title="Switch to Admin Panel"
              variant="outline"
              onPress={() => setAdminViewMode('admin')}
              style={styles.adminBtn}
            />
          ) : null}
          <PrimaryButton title="Logout" onPress={signOut} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 24 },
  redHeader: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingBottom: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarGlyph: { fontSize: 30 },
  retailerName: { color: '#FFFFFF', fontSize: 19, fontWeight: '900' },
  shopName: { color: '#FFE4E6', fontSize: 13, fontWeight: '600', marginTop: 2 },
  menuCard: {
    marginHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  menuIconWrap: { width: 30, alignItems: 'flex-start', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  chevron: { fontSize: 22, color: colors.textMuted, fontWeight: '600' },
  logoutWrap: { paddingHorizontal: 16, marginTop: 20 },
  adminBtn: { marginBottom: 10 },
});
