import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import AdminNavigator from './AdminNavigator';
import Authnavigation from './Authnavigation';
import Mainnavigator from './Mainnavigator';

const LV_LOGO = require('../assets/images/lv-logo.jpg');

function LaunchSplashView() {
  return (
    <View style={splashStyles.root}>
      <Image source={LV_LOGO} style={splashStyles.logo} resizeMode="contain" />
    </View>
  );
}

function RootNavigatorContent() {
  const { isAuthReady, isSignedIn, isRegistered, isAdmin, adminViewMode } = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashDone(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (!splashDone || !isAuthReady) {
    return <LaunchSplashView />;
  }

  return (
    <NavigationContainer>
      {!isSignedIn || !isRegistered ? (
        <Authnavigation />
      ) : isAdmin && adminViewMode === 'admin' ? (
        <AdminNavigator />
      ) : (
        <Mainnavigator />
      )}
    </NavigationContainer>
  );
}

const splashStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FDFCF9',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logo: {
    width: '88%',
    height: '72%',
  },
});

export default function Rootnavigation() {
  return (
    <AuthProvider>
      <CartProvider>
        <RootNavigatorContent />
      </CartProvider>
    </AuthProvider>
  );
}
