
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../Screens/SplashScreen';
import LoginScreen from '../Screens/LoginScreen';
import OtpVerificationScreen from '../Screens/OtpVerificationScreen';
import RetailerRegistrationScreen from '../Screens/RetailerRegistrationScreen';

export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  OTPVerification: undefined;
  RetailerRegistration: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function Authnavigation() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="Splash"
        component={SplashScreen}
      />

      <Stack.Screen
        name="Login"
        component={LoginScreen}
      />

      <Stack.Screen
        name="OTPVerification"
        component={OtpVerificationScreen}
      />

      <Stack.Screen
        name="RetailerRegistration"
        component={RetailerRegistrationScreen}
      />
    </Stack.Navigator>
  );
}
