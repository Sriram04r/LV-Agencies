import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Rootnavigation from './src/Navigation/Rootnavigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Rootnavigation />
    </SafeAreaProvider>
  );
}
