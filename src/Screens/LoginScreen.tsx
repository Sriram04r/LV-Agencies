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
import BrandLogo from '../components/common/BrandLogo';
import WaveHeader from '../components/common/WaveHeader';
import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList } from '../Navigation/Authnavigation';
import { colors, radii } from '../theme/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation, route }: Props) {
  const { signInWithCredentials, signInDemo } = useAuth();
  const [mobile, setMobile] = useState(route.params?.phone ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState(
    route.params?.registered
      ? 'Registration successful! Please login with your mobile number and password.'
      : '',
  );

  useEffect(() => {
    if (route.params?.phone) {
      setMobile(route.params.phone);
    }
    if (route.params?.registered) {
      setInfoMessage('Registration successful! Please login with your mobile number and password.');
    }
  }, [route.params?.phone, route.params?.registered]);

  async function handleLogin() {
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Mobile number or password is invalid.');
      return;
    }
    if (!password.trim()) {
      setError('Mobile number or password is invalid.');
      return;
    }

    setError('');
    setInfoMessage('');
    setLoading(true);
    try {
      await signInWithCredentials(mobile, password);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/operation-not-allowed') {
        setError('Enable Email/Password sign-in in Firebase Console first.');
      } else if (code === 'auth/network-request-failed') {
        setError('Network error. Check your internet connection.');
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/user-not-found' ||
        code === 'auth/wrong-password'
      ) {
        setError('Mobile number or password is invalid.');
      } else {
        setError('Mobile number or password is invalid.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.root}>
      <WaveHeader height={86} absolute />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            bounces={false}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.logoWrap}>
              <BrandLogo />
            </View>

            <View style={styles.form}>
              <Text style={styles.title}>Welcome Back!</Text>
              <Text style={styles.subtitle}>Login with your mobile number & password</Text>

              {infoMessage ? (
                <View style={styles.infoBox}>
                  <Text style={styles.infoText}>{infoMessage}</Text>
                </View>
              ) : null}

              <View style={styles.inputBox}>
                <Text style={styles.inputIcon}></Text>
                <TextInput
                  value={mobile}
                  onChangeText={setMobile}
                  placeholder="Mobile Number"
                  placeholderTextColor={colors.placeholder}
                  keyboardType="phone-pad"
                  style={styles.input}
                />
              </View>

              <View style={styles.inputBox}>
                <Text style={styles.inputIcon}></Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Password"
                  placeholderTextColor={colors.placeholder}
                  secureTextEntry={!showPassword}
                  style={styles.input}
                />
                <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                  <Text style={styles.eyeText}>{showPassword ? 'Hide' : 'Show'}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={styles.rememberRow}
                  onPress={() => setRememberMe((prev) => !prev)}
                >
                  <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                    {rememberMe ? <Text style={styles.checkmark}>✓</Text> : null}
                  </View>
                  <Text style={styles.rememberText}>Remember Me</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <PrimaryButton
                title={loading ? 'Signing in...' : 'Login'}
                onPress={handleLogin}
                disabled={loading}
                style={styles.loginBtn}
              />

              <View style={styles.registerRow}>
                <Text style={styles.registerPrompt}>Don't have an account? </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('RetailerRegistration', { phone: mobile })}
                >
                  <Text style={styles.registerLink}>Register</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={signInDemo} style={styles.demoBtn}>
                <Text style={styles.demoText}></Text>
              </TouchableOpacity>
            </View>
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
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 24,
  },
  logoWrap: { alignItems: 'center', marginBottom: 20 },
  form: { width: '100%' },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 18,
  },
  infoBox: {
    backgroundColor: colors.successSoft,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  infoText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.success,
    textAlign: 'center',
  },
  inputBox: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  inputIcon: { fontSize: 15, marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: colors.textPrimary },
  eyeText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  rememberRow: { flexDirection: 'row', alignItems: 'center' },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  checkboxChecked: { backgroundColor: colors.primary },
  checkmark: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  rememberText: { fontSize: 13, color: colors.textPrimary, fontWeight: '600' },
  forgotText: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  errorText: { color: colors.error, fontSize: 13, marginBottom: 10, textAlign: 'center' },
  loginBtn: { marginTop: 2 },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
  },
  registerPrompt: { fontSize: 13, color: colors.textSecondary },
  registerLink: { fontSize: 13, fontWeight: '800', color: colors.primary },
  demoBtn: { marginTop: 14, alignItems: 'center' },
  demoText: { fontSize: 12.5, fontWeight: '700', color: colors.textMuted },
});
