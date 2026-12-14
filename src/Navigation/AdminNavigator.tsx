import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator, type BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AdminOrderAlertBanner from '../components/common/AdminOrderAlertBanner';
import AdminDashboardScreen from '../Screens/AdminDashboardScreen';
import AdminDeliveryControlScreen from '../Screens/AdminDeliveryControlScreen';
import AdminHistoryScreen from '../Screens/AdminHistoryScreen';
import AdminOrdersScreen from '../Screens/AdminOrdersScreen';
import AdminRetailersScreen from '../Screens/AdminRetailersScreen';
import { colors } from '../theme/theme';

export type AdminTabParamList = {
  Dashboard: undefined;
  Deliveries: undefined;
  Retailers: undefined;
  History: undefined;
  Control: undefined;
};

const Tab = createBottomTabNavigator<AdminTabParamList>();

function AdminTabIcon({
  name,
  focused,
}: {
  name: 'dashboard' | 'deliveries' | 'retailers' | 'history' | 'control';
  focused: boolean;
}) {
  const color = focused ? colors.primary : colors.textMuted;
  return (
    <View style={styles.iconWrap}>
      {name === 'dashboard' ? (
        <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
      ) : null}
      {name === 'deliveries' ? (
        <MaterialCommunityIcons
          name={focused ? 'truck-delivery' : 'truck-delivery-outline'}
          size={23}
          color={color}
        />
      ) : null}
      {name === 'retailers' ? (
        <Ionicons name={focused ? 'people' : 'people-outline'} size={22} color={color} />
      ) : null}
      {name === 'history' ? (
        <Ionicons name={focused ? 'time' : 'time-outline'} size={22} color={color} />
      ) : null}
      {name === 'control' ? (
        <Ionicons name={focused ? 'options' : 'options-outline'} size={22} color={color} />
      ) : null}
    </View>
  );
}

export default function AdminNavigator() {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(8, insets.bottom);
  const navigation = useNavigation<BottomTabNavigationProp<AdminTabParamList>>();

  return (
    <View style={styles.root}>
      <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          height: 56 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 6,
          backgroundColor: colors.surface,
          borderTopColor: colors.divider,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={AdminDashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => <AdminTabIcon name="dashboard" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Deliveries"
        component={AdminOrdersScreen}
        options={{
          tabBarIcon: ({ focused }) => <AdminTabIcon name="deliveries" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Retailers"
        component={AdminRetailersScreen}
        options={{
          tabBarIcon: ({ focused }) => <AdminTabIcon name="retailers" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="History"
        component={AdminHistoryScreen}
        options={{
          tabBarIcon: ({ focused }) => <AdminTabIcon name="history" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Control"
        component={AdminDeliveryControlScreen}
        options={{
          tabBarIcon: ({ focused }) => <AdminTabIcon name="control" focused={focused} />,
        }}
      />
      </Tab.Navigator>
      <AdminOrderAlertBanner
        onOpenDeliveries={() => navigation.navigate('Deliveries')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  iconWrap: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  homeBox: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  roof: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  houseBody: {
    width: 13,
    height: 9,
    borderWidth: 1.8,
    borderTopWidth: 0,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  docBox: {
    width: 14,
    height: 17,
    borderWidth: 1.8,
    borderRadius: 3,
    paddingHorizontal: 2,
    justifyContent: 'center',
    gap: 3,
  },
  docLine: { height: 1.8, width: '100%', borderRadius: 1 },
  docLineShort: { height: 1.8, width: '70%', borderRadius: 1 },
  clockOuter: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockHandV: {
    position: 'absolute',
    width: 1.8,
    height: 5,
    top: 3,
    borderRadius: 1,
  },
  clockHandH: {
    position: 'absolute',
    width: 4.5,
    height: 1.8,
    right: 3.5,
    borderRadius: 1,
  },
  gearWrap: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  gearOuter: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  gearInner: { width: 5, height: 5, borderRadius: 2.5, borderWidth: 1.5 },
  gearToothV: { position: 'absolute', width: 3, height: 18, borderRadius: 1 },
  gearToothH: { position: 'absolute', width: 18, height: 3, borderRadius: 1 },
});
