import { useEffect } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList } from '../Navigation/Authnavigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Splash'>;

const LV_LOGO = require('../assets/images/lv-logo.jpg');

export default function SplashScreen({ navigation }: Props) {
  const { isAuthReady, isSignedIn } = useAuth();

  useEffect(() => {
    if (!isAuthReady || isSignedIn) return;
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 2500);
    return () => clearTimeout(timer);
  }, [isAuthReady, isSignedIn, navigation]);

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <TouchableOpacity
          activeOpacity={0.95}
          style={styles.centerContent}
          onPress={() => navigation.replace('Login')}
        >
          <Image source={LV_LOGO} style={styles.logoImage} resizeMode="contain" />
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FDFCF9',
  },
  safeArea: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoImage: {
    width: '88%',
    height: '72%',
  },
});
