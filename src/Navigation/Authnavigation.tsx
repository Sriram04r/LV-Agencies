import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../Screens/SplashScreen';
import LoginScreen from '../Screens/LoginScreen';
import RetailerRegistrationScreen from '../Screens/RetailerRegistrationScreen';
import ForgotPasswordScreen from '../Screens/ForgotPasswordScreen';

export type AuthStackParamList = {
  Splash: undefined;
  Login: { phone?: string; registered?: boolean } | undefined;
  RetailerRegistration: { phone?: string } | undefined;
  ForgotPassword: undefined;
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
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="RetailerRegistration" component={RetailerRegistrationScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}
