import { useState } from 'react';
import {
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
import ScreenHeader from '../components/common/ScreenHeader';
import { useCart } from '../context/CartContext';
import type { MainStackParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';

type Props = NativeStackScreenProps<MainStackParamList, 'DeliveryAddress'>;

export default function DeliveryAddressScreen({ navigation }: Props) {
  const { addresses, selectedAddress, selectAddress, addAddress, updateAddress } = useCart();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [shopName, setShopName] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [pincode, setPincode] = useState('');
  const [phone, setPhone] = useState('');

  function openNewForm() {
    setEditingId(null);
    setShopName('');
    setAddressLine('');
    setPincode('');
    setPhone('');
    setShowForm(true);
  }

  function openEditForm(id: string) {
    const existing = addresses.find((a) => a.id === id);
    if (!existing) return;
    setEditingId(existing.id);
    setShopName(existing.shopName);
    setAddressLine(existing.addressLine);
    setPincode(existing.pincode);
    setPhone(existing.phone);
    setShowForm(true);
  }

  function handleSaveAddress() {
    if (!shopName.trim() || !addressLine.trim()) return;
    if (editingId) {
      updateAddress({
        id: editingId,
        label: 'Store Address',
        shopName: shopName.trim(),
        addressLine: addressLine.trim(),
        pincode: pincode.trim() || '534211',
        phone: phone.trim() || '+91 98765 43210',
      });
    } else {
      addAddress({
        label: 'Store Address',
        shopName: shopName.trim(),
        addressLine: addressLine.trim(),
        pincode: pincode.trim() || '534211',
        phone: phone.trim() || '+91 98765 43210',
      });
    }
    setShowForm(false);
    setEditingId(null);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Delivery Address" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {addresses.map((addr) => {
          const isSelected = selectedAddress.id === addr.id;
          return (
            <TouchableOpacity
              key={addr.id}
              activeOpacity={0.85}
              onPress={() => selectAddress(addr)}
              style={[styles.addressCard, isSelected && styles.addressCardActive]}
            >
              <View style={[styles.radioOuter, isSelected && styles.radioOuterActive]}>
                {isSelected ? <View style={styles.radioInner} /> : null}
              </View>

              <View style={styles.addressInfo}>
                <Text style={styles.shopName}>{addr.shopName}</Text>
                <Text style={styles.addressLine}>{addr.addressLine}</Text>
              </View>

              <TouchableOpacity onPress={() => openEditForm(addr.id)} hitSlop={8}>
                <Text style={styles.editLink}>Edit</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity style={styles.addBtn} onPress={openNewForm}>
          <Text style={styles.addBtnText}>+ Add New Address</Text>
        </TouchableOpacity>

        {showForm ? (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              {editingId ? 'Edit Address' : 'New Store Address'}
            </Text>
            <TextInput
              value={shopName}
              onChangeText={setShopName}
              placeholder="Shop Name"
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />
            <TextInput
              value={addressLine}
              onChangeText={setAddressLine}
              placeholder="Street, Town, State"
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />
            <TextInput
              value={pincode}
              onChangeText={setPincode}
              placeholder="Pincode"
              placeholderTextColor={colors.placeholder}
              keyboardType="number-pad"
              style={styles.input}
            />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Contact Number"
              placeholderTextColor={colors.placeholder}
              keyboardType="phone-pad"
              style={styles.input}
            />
            <View style={styles.formActions}>
              <PrimaryButton
                title="Cancel"
                variant="outline"
                onPress={() => setShowForm(false)}
                style={styles.halfBtn}
              />
              <PrimaryButton
                title="Save"
                onPress={handleSaveAddress}
                style={styles.halfBtn}
              />
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Continue"
          onPress={() => navigation.navigate('OrderSummary')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12 },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  addressCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFF9F9',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioOuterActive: { borderColor: colors.primary },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: colors.primary,
  },
  addressInfo: { flex: 1 },
  shopName: { fontSize: 15, fontWeight: '800', color: colors.textPrimary },
  addressLine: { fontSize: 13, color: colors.textSecondary, marginTop: 3 },
  editLink: { fontSize: 13, fontWeight: '700', color: colors.primary },
  addBtn: {
    height: 46,
    borderRadius: radii.md,
    borderWidth: 1.2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  formTitle: { fontSize: 15, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 },
  input: {
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 12,
    marginBottom: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  formActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  halfBtn: { flex: 1 },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
});
