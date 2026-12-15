import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PrimaryButton from '../components/buttons/PrimaryButton';
import AppIcon from '../components/common/AppIcon';
import ScreenHeader from '../components/common/ScreenHeader';
import { useAuth } from '../context/AuthContext';
import type { MainStackParamList } from '../Navigation/Mainnavigator';
import {
  captureCurrentShopLocation,
  formatCoordinates,
  openLocationInMaps,
} from '../Services/locationService';
import { colors, radii } from '../theme/theme';
import type { ShopLocation } from '../types/models';

type Props = NativeStackScreenProps<MainStackParamList, 'ProfileDetails'>;

export default function ProfileDetailsScreen({ navigation }: Props) {
  const { retailer, updateRetailerProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState(retailer?.fullName ?? '');
  const [phone, setPhone] = useState(retailer?.phone ?? '');
  const [email, setEmail] = useState(retailer?.email ?? '');
  const [shopName, setShopName] = useState(retailer?.shopName ?? '');
  const [shopType, setShopType] = useState(retailer?.shopType ?? 'Kirana / Grocery');
  const [gstNumber, setGstNumber] = useState(retailer?.gstNumber ?? '');
  const [shopAddress, setShopAddress] = useState(retailer?.shopAddress ?? '');
  const [shopLocation, setShopLocation] = useState<ShopLocation | undefined>(retailer?.location);
  const [locating, setLocating] = useState(false);

  function handleToggleEdit() {
    if (editing) {
      // Cancel edits and restore current saved values.
      setFullName(retailer?.fullName ?? '');
      setPhone(retailer?.phone ?? '');
      setEmail(retailer?.email ?? '');
      setShopName(retailer?.shopName ?? '');
      setShopType(retailer?.shopType ?? 'Kirana / Grocery');
      setGstNumber(retailer?.gstNumber ?? '');
      setShopAddress(retailer?.shopAddress ?? '');
      setShopLocation(retailer?.location);
      setEditing(false);
      return;
    }
    setEditing(true);
  }

  async function handlePinShopGps() {
    setLocating(true);
    try {
      const loc = await captureCurrentShopLocation();
      setShopLocation(loc);
      if (!editing) {
        await updateRetailerProfile({
          fullName: fullName.trim() || retailer?.fullName || '',
          phone: phone.trim() || retailer?.phone || '',
          email: email.trim() || retailer?.email || undefined,
          shopName: shopName.trim() || retailer?.shopName || '',
          shopType: shopType.trim() || retailer?.shopType || 'Kirana / Grocery',
          gstNumber: gstNumber.trim() || retailer?.gstNumber || undefined,
          village: retailer?.village,
          shopAddress: shopAddress.trim() || retailer?.shopAddress || '',
          location: loc,
        });
        Alert.alert('Shop Location Saved', `Pinned at ${formatCoordinates(loc)}`);
      }
    } catch (err) {
      Alert.alert(
        'Location Unavailable',
        err instanceof Error
          ? err.message
          : 'Please enable GPS / Location permission and try again.',
      );
    } finally {
      setLocating(false);
    }
  }

  async function handleSave() {
    if (!fullName.trim() || !shopName.trim() || !shopAddress.trim()) {
      Alert.alert('Required Fields', 'Full Name, Shop Name, and Shop Address cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      await updateRetailerProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        shopName: shopName.trim(),
        shopType: shopType.trim() || 'Kirana / Grocery',
        gstNumber: gstNumber.trim() || undefined,
        shopAddress: shopAddress.trim(),
        location: shopLocation,
      });
      setEditing(false);
      Alert.alert('Profile Updated', 'Your retailer details have been saved.');
    } catch {
      Alert.alert('Update Failed', 'Could not save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader
        title="Profile"
        onBack={() => navigation.goBack()}
        rightElement={
          <TouchableOpacity onPress={handleToggleEdit} style={styles.pencilBtn} hitSlop={8}>
            <Text style={styles.pencilGlyph}>{editing ? '✕' : '✎'}</Text>
          </TouchableOpacity>
        }
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.avatarCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitial}>
                {(fullName || 'R').charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={styles.headerName}>{fullName || 'Retailer'}</Text>
            <Text style={styles.headerShop}>{shopName || 'LV Agencies Retailer'}</Text>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Personal Details</Text>

            <DetailField
              label="Full Name"
              value={fullName}
              onChangeText={setFullName}
              editing={editing}
            />
            <DetailField
              label="Mobile Number"
              value={phone}
              onChangeText={setPhone}
              editing={editing}
              keyboardType="phone-pad"
            />
            <DetailField
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              editing={editing}
              keyboardType="email-address"
              placeholder="Optional"
              isLast
            />
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Shop Details</Text>

            <DetailField
              label="Shop Name"
              value={shopName}
              onChangeText={setShopName}
              editing={editing}
            />
            <DetailField
              label="Shop Type"
              value={shopType}
              onChangeText={setShopType}
              editing={editing}
            />
            <DetailField
              label="GST Number"
              value={gstNumber}
              onChangeText={setGstNumber}
              editing={editing}
              placeholder="Optional"
            />
            <DetailField
              label="Shop Address"
              value={shopAddress}
              onChangeText={setShopAddress}
              editing={editing}
            />

            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>Shop GPS Location</Text>
              <Text style={styles.fieldValue}>
                {shopLocation
                  ? `Pinned (${formatCoordinates(shopLocation)})`
                  : 'Not pinned yet'}
              </Text>
              <View style={styles.gpsActionRow}>
                <TouchableOpacity
                  style={styles.gpsPinBtn}
                  onPress={handlePinShopGps}
                  disabled={locating}
                >
                  <AppIcon name="pin" size={14} color={colors.primary} />
                  <Text style={styles.gpsPinBtnText}>
                    {locating
                      ? 'Capturing...'
                      : shopLocation
                        ? 'Update Shop GPS'
                        : 'Pin Shop GPS'}
                  </Text>
                </TouchableOpacity>
                {shopLocation ? (
                  <TouchableOpacity
                    style={styles.gpsViewBtn}
                    onPress={() => openLocationInMaps(shopLocation)}
                  >
                    <Text style={styles.gpsViewBtnText}>View on Map</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          </View>

          {editing ? (
            <PrimaryButton
              title={saving ? 'Saving...' : 'Save Changes'}
              onPress={handleSave}
              disabled={saving}
              style={styles.saveBtn}
            />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function DetailField({
  label,
  value,
  onChangeText,
  editing,
  keyboardType,
  placeholder,
  isLast = false,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  editing: boolean;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  placeholder?: string;
  isLast?: boolean;
}) {
  return (
    <View style={[styles.fieldRow, !isLast && styles.fieldBorder]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {editing ? (
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? label}
          placeholderTextColor={colors.placeholder}
          keyboardType={keyboardType ?? 'default'}
          autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
          style={styles.input}
        />
      ) : (
        <Text style={styles.fieldValue}>{value || 'Not added'}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  pencilBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pencilGlyph: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.primary,
  },
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  avatarCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.divider,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarInitial: { color: '#FFFFFF', fontSize: 26, fontWeight: '900' },
  headerName: { fontSize: 18, fontWeight: '900', color: colors.textPrimary },
  headerShop: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 8,
  },
  fieldRow: {
    paddingVertical: 10,
  },
  fieldBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 4,
  },
  fieldValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  input: {
    height: 42,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.textPrimary,
  },
  gpsActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  gpsPinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  gpsPinBtnText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  gpsViewBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.successSoft,
  },
  gpsViewBtnText: { fontSize: 12, fontWeight: '800', color: colors.success },
  saveBtn: { marginTop: 4 },
});
