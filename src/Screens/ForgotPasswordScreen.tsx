import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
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
import { normalizeCanonicalPhone } from '../Services/authService';
import {
  findRetailerByPhone,
  flagRetailerPasswordReset,
  getAdminPushTokens,
  getAuthEmailByPhone,
} from '../Services/firestoreService';
import { sendExpoPushNotifications } from '../Services/notificationService';
import { colors, radii } from '../theme/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const { resetPassword } = useAuth();
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  async function handleResetRequest() {
    const canonical = normalizeCanonicalPhone(mobile);
    if (canonical.length < 10) {
      setError('Enter your registered 10-digit mobile number.');
      return;
    }

    setError('');
    setSentMessage('');
    setLoading(true);
    try {
      const [mappedEmail, profile] = await Promise.all([
        getAuthEmailByPhone(canonical),
        findRetailerByPhone(canonical),
      ]);

      const candidateEmail =
        profile?.email?.trim().toLowerCase() ||
        (mappedEmail && !mappedEmail.endsWith('@lvagencies.app') ? mappedEmail : '');

      if (!profile && !mappedEmail) {
        setError('No registered shop found for this mobile number.');
        return;
      }

      if (candidateEmail) {
        await resetPassword(candidateEmail);
        setSentMessage(
          `Password reset link sent to ${candidateEmail}. Check your Inbox or Spam folder, set your new password, and return to Login.`,
        );
        return;
      }

      if (profile?.uid) {
        await flagRetailerPasswordReset(profile.uid);
        getAdminPushTokens()
          .then((tokens) =>
            sendExpoPushNotifications(
              tokens,
              `Password Reset Request: ${profile.shopName}`,
              `${profile.fullName} (+91 ${canonical}) requested password help.`,
            ),
          )
          .catch(() => {});
      }

      setSentMessage(
        `Reset request sent to LV Agencies Admin for ${profile?.shopName ?? canonical}. Our team will contact you shortly, or you can call +91 97055 67345.`,
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to process reset request. Please try again.',
      );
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
              <AppIcon name="phone" size={30} color={colors.primary} />
            </View>

            <Text style={styles.title}>Reset Your Password</Text>
            <Text style={styles.subtitle}>
              Enter your registered 10-digit mobile number. We will send a reset link to your email on file or notify LV Agencies Admin to assist you.
            </Text>

            <View style={styles.inputBox}>
              <View style={styles.inputIcon}>
                <AppIcon name="phone" size={16} color={colors.textMuted} />
              </View>
              <TextInput
                value={mobile}
                onChangeText={setMobile}
                placeholder="10-digit mobile number"
                placeholderTextColor={colors.placeholder}
                keyboardType="phone-pad"
                maxLength={14}
                style={styles.input}
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {sentMessage ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>{sentMessage}</Text>
                <TouchableOpacity
                  style={styles.callSupportBtn}
                  onPress={() => Linking.openURL('tel:+919705567345').catch(() => {})}
                >
                  <Text style={styles.callSupportText}>Call LV Agencies (+91 97055 67345)</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <PrimaryButton
              title={loading ? 'Submitting...' : 'Request Password Reset'}
              onPress={handleResetRequest}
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
  inputIcon: { marginRight: 10 },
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
  callSupportBtn: {
    marginTop: 8,
    alignItems: 'center',
  },
  callSupportText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.primary,
  },
  sendBtn: { width: '100%', marginTop: 4 },
  backBtn: { marginTop: 18 },
  backText: { fontSize: 14, fontWeight: '800', color: colors.primary },
});
