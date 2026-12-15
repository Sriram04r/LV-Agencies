import { useEffect, useState } from 'react';
import {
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
import WaveHeader from '../components/common/WaveHeader';
import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList } from '../Navigation/Authnavigation';
import { subscribeVillages } from '../Services/firestoreService';
import { captureCurrentShopLocation, formatCoordinates } from '../Services/locationService';
import { colors, radii } from '../theme/theme';
import { DEFAULT_VILLAGES, type ShopLocation } from '../types/models';

type Props = NativeStackScreenProps<AuthStackParamList, 'RetailerRegistration'>;

const SHOP_TYPES = ['Kirana / Grocery', 'Supermarket', 'Restaurant / Cafe', 'Wholesale'];

export default function RetailerRegistrationScreen({ navigation, route }: Props) {
  const { uid, completeRegistration } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState(route.params?.phone ?? '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [shopName, setShopName] = useState('');
  const [shopType, setShopType] = useState(SHOP_TYPES[0]);
  const [showShopTypes, setShowShopTypes] = useState(false);
  const [villages, setVillages] = useState<string[]>(DEFAULT_VILLAGES);
  const [village, setVillage] = useState(DEFAULT_VILLAGES[0]);
  const [showVillages, setShowVillages] = useState(false);
  const [gstNumber, setGstNumber] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [shopLocation, setShopLocation] = useState<ShopLocation | undefined>(undefined);
  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return subscribeVillages((live) => {
      setVillages(live);
      if (!live.includes(village)) setVillage(live[0]);
    });
  }, [village]);

  async function handlePinLocation() {
    setError('');
    setLocating(true);
    try {
      const loc = await captureCurrentShopLocation();
      setShopLocation(loc);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not capture GPS location. Please enable Location / GPS and try again.',
      );
    } finally {
      setLocating(false);
    }
  }

  async function handleRegister() {
    const digits = phone.replace(/\D/g, '');
    if (!fullName.trim() || digits.length < 10 || !shopName.trim() || !shopAddress.trim()) {
      setError('Please fill Full Name, 10-digit Mobile Number, Shop Name, and Shop Address.');
      return;
    }
    if (!uid && password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setLoading(true);
    const profile = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      shopName: shopName.trim(),
      shopType,
      gstNumber: gstNumber.trim() || undefined,
      village,
      shopAddress: shopAddress.trim().toLowerCase().includes(village.toLowerCase())
        ? shopAddress.trim()
        : `${shopAddress.trim()}, ${village}`,
      location: shopLocation,
    };

    try {
      await completeRegistration(profile, password.trim() || undefined);
      navigation.replace('Login', { phone: phone.trim(), registered: true });
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/email-already-in-use') {
        setError('This mobile number is already registered. Please Login instead.');
      } else if (code === 'auth/operation-not-allowed') {
        setError('Enable Email/Password sign-in in Firebase Console first.');
      } else {
        setError(
          err instanceof Error ? err.message : 'Registration failed. Please check your details.',
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.root}>
      <WaveHeader height={82} absolute />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader
          title="Create Account"
          transparent
          onBack={() => navigation.goBack()}
        />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.subtitle}>Join LAKSHMI VENKATESWARA AGENCIES</Text>

            <Text style={styles.sectionTitle}>👤 Personal Details</Text>

            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Full Name"
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Mobile Number"
              placeholderTextColor={colors.placeholder}
              keyboardType="phone-pad"
              style={styles.input}
            />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email Address (Optional)"
              placeholderTextColor={colors.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={colors.placeholder}
              secureTextEntry={!showPassword}
              style={styles.input}
            />
            <View style={styles.passwordWrap}>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm Password"
                placeholderTextColor={colors.placeholder}
                secureTextEntry={!showPassword}
                style={styles.passwordInput}
              />
              <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)}>
                <Text style={styles.toggleText}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.sectionTitle, styles.shopSection]}>🏪 Shop Details</Text>

            <TextInput
              value={shopName}
              onChangeText={setShopName}
              placeholder="Shop Name"
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />

            <TouchableOpacity
              style={styles.selectBox}
              onPress={() => setShowShopTypes((prev) => !prev)}
            >
              <Text style={styles.selectText}>{shopType}</Text>
              <Text style={styles.chevron}>{showShopTypes ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {showShopTypes ? (
              <View style={styles.dropdown}>
                {SHOP_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setShopType(type);
                      setShowShopTypes(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownText,
                        shopType === type && styles.dropdownTextActive,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.selectBox}
              onPress={() => setShowVillages((prev) => !prev)}
            >
              <Text style={styles.selectText}>Village: {village}</Text>
              <Text style={styles.chevron}>{showVillages ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {showVillages ? (
              <View style={styles.dropdown}>
                {villages.map((v) => (
                  <TouchableOpacity
                    key={v}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setVillage(v);
                      setShowVillages(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownText,
                        village === v && styles.dropdownTextActive,
                      ]}
                    >
                      {v}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}

            <TextInput
              value={gstNumber}
              onChangeText={setGstNumber}
              placeholder="GST Number (Optional)"
              placeholderTextColor={colors.placeholder}
              autoCapitalize="characters"
              style={styles.input}
            />
            <TextInput
              value={shopAddress}
              onChangeText={setShopAddress}
              placeholder="Shop Address"
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />

            <TouchableOpacity
              style={[styles.gpsBtn, shopLocation && styles.gpsBtnPinned]}
              onPress={handlePinLocation}
              disabled={locating}
              activeOpacity={0.85}
            >
              <AppIcon
                name="pin"
                size={16}
                color={shopLocation ? colors.success : colors.primary}
              />
              <View style={styles.gpsTextWrap}>
                <Text style={[styles.gpsTitle, shopLocation && styles.gpsTitlePinned]}>
                  {locating
                    ? 'Capturing Shop GPS...'
                    : shopLocation
                      ? 'Shop GPS Location Pinned ✓'
                      : 'Pin Exact Shop Location (GPS)'}
                </Text>
                <Text style={styles.gpsSub}>
                  {shopLocation
                    ? `${formatCoordinates(shopLocation)} • Tap to refresh`
                    : 'Tap while at your shop so delivery driver finds it easily'}
                </Text>
              </View>
            </TouchableOpacity>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <PrimaryButton
              title={loading ? 'Creating Account...' : 'Register Account'}
              onPress={handleRegister}
              disabled={loading}
              style={styles.registerBtn}
            />

            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.backLogin}>
              <Text style={styles.backLoginText}>Already registered? Back to Login</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 28,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  shopSection: { marginTop: 8 },
  input: {
    height: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 14,
    marginBottom: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  passwordWrap: {
    height: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: { flex: 1, fontSize: 14, color: colors.textPrimary },
  toggleText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  selectBox: {
    height: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: { fontSize: 14, color: colors.textPrimary, fontWeight: '600' },
  chevron: { fontSize: 11, color: colors.textSecondary },
  dropdown: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    marginBottom: 10,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  dropdownText: { fontSize: 14, color: colors.textPrimary },
  dropdownTextActive: { color: colors.primary, fontWeight: '800' },
  errorText: { color: colors.error, fontSize: 13, marginBottom: 10, textAlign: 'center' },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 12,
  },
  gpsBtnPinned: {
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
  },
  gpsTextWrap: { flex: 1 },
  gpsTitle: { fontSize: 13, fontWeight: '800', color: colors.primary },
  gpsTitlePinned: { color: colors.success },
  gpsSub: { fontSize: 11.5, color: colors.textSecondary, marginTop: 2 },
  registerBtn: { marginTop: 6 },
  backLogin: { marginTop: 14, alignItems: 'center' },
  backLoginText: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
