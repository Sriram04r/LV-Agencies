import { useState } from 'react';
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
import ScreenHeader from '../components/common/ScreenHeader';
import WaveHeader from '../components/common/WaveHeader';
import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList } from '../Navigation/Authnavigation';
import { colors, radii } from '../theme/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  async function handleSendReset() {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter your registered email address.');
      return;
    }

    setError('');
    setSentMessage('');
    setLoading(true);
    try {
      await resetPassword(cleanEmail);
      setSentMessage(
        `Password reset link sent to ${cleanEmail}. Check your Inbox or Spam folder, click the link to set your New Password & Confirm Password, then come back to Login.`,
      );
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/user-not-found') {
        setError('No account found with this email address.');
      } else if (code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else {
        setError(
          err instanceof Error ? err.message : 'Could not send reset email. Please try again.',
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.root}>
      <WaveHeader height={86} absolute />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader
          title="Forgot Password"
          transparent
          onBack={() => navigation.goBack()}
        />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.content} bounces={false}>
            <View style={styles.iconBadge}>
              <Text style={styles.iconGlyph}>✉️</Text>
            </View>

            <Text style={styles.title}>Reset Your Password</Text>
            <Text style={styles.subtitle}>
              Enter your registered email address. We will send a password reset link to your Inbox or Spam folder.
            </Text>

            <View style={styles.inputBox}>
              <Text style={styles.inputIcon}>📧</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Enter registered email"
                placeholderTextColor={colors.placeholder}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {sentMessage ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>{sentMessage}</Text>
              </View>
            ) : null}

            <PrimaryButton
              title={loading ? 'Sending...' : 'Send Reset Link'}
              onPress={handleSendReset}
              disabled={loading}
              style={styles.sendBtn}
            />

            <TouchableOpacity
              onPress={() => navigation.replace('Login')}
              style={styles.backBtn}
            >
              <Text style={styles.backText}>Back to Login</Text>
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
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 28,
    alignItems: 'center',
  },
  iconBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  iconGlyph: { fontSize: 30 },
  title: { fontSize: 23, fontWeight: '900', color: colors.textPrimary, textAlign: 'center' },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  inputBox: {
    width: '100%',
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
  errorText: {
    color: colors.error,
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
  },
  successBox: {
    width: '100%',
    backgroundColor: colors.successSoft,
    borderRadius: radii.md,
    padding: 12,
    marginBottom: 14,
  },
  successText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    color: colors.success,
    textAlign: 'center',
  },
  sendBtn: { width: '100%', marginTop: 4 },
  backBtn: { marginTop: 18 },
  backText: { fontSize: 14, fontWeight: '800', color: colors.primary },
});
