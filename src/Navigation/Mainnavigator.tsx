import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import RetailerStatusAlertBanner from '../components/common/RetailerStatusAlertBanner';
import { useCart } from '../context/CartContext';
import DeliveryAddressScreen from '../Screens/DeliveryAddressScreen';
import AboutUsScreen from '../Screens/AboutUsScreen';
import HomeDashboardScreen from '../Screens/HomeDashboardScreen';
import MyOrdersScreen from '../Screens/MyOrdersScreen';
import OrderDetailsScreen from '../Screens/OrderDetailsScreen';
import OrderSummaryScreen from '../Screens/OrderSummaryScreen';
import PaymentMethodScreen from '../Screens/PaymentMethodScreen';
import PaymentResultScreen from '../Screens/PaymentResultScreen';
import ProductDetailsScreen from '../Screens/ProductDetailsScreen';
import ProductsCatalogScreen from '../Screens/ProductsCatalogScreen';
import ProfileDetailsScreen from '../Screens/ProfileDetailsScreen';
import ProfileSupportScreen from '../Screens/ProfileSupportScreen';
import ShoppingCartScreen from '../Screens/ShoppingCartScreen';
import { colors } from '../theme/theme';

export type MainTabParamList = {
  Home: undefined;
  Products: { category?: string } | undefined;
  Cart: undefined;
  Orders: undefined;
  Settings: undefined;
};

export type MainStackParamList = {
  MainTabs: { screen?: keyof MainTabParamList } | undefined;
  ProductDetails: { productId: string };
  ProfileDetails: undefined;
  AboutUs: undefined;
  DeliveryAddress: undefined;
  OrderSummary: undefined;
  PaymentMethod: { fromSettings?: boolean } | undefined;
  PaymentResult: { orderId: string; amount: number; success: boolean };
  OrderDetails: { orderId: string };
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<MainStackParamList>();

type TabIconName = 'home' | 'products' | 'cart' | 'orders' | 'settings';

function TabIcon({
  name,
  focused,
  badge,
}: {
  name: TabIconName;
  focused: boolean;
  badge?: number;
}) {
  const color = focused ? colors.primary : colors.textMuted;
  const iconName: keyof typeof Ionicons.glyphMap =
    name === 'home'
      ? focused
        ? 'home'
        : 'home-outline'
      : name === 'products'
        ? focused
          ? 'grid'
          : 'grid-outline'
        : name === 'cart'
          ? focused
            ? 'cart'
            : 'cart-outline'
          : name === 'orders'
            ? focused
              ? 'receipt'
              : 'receipt-outline'
            : focused
              ? 'settings'
              : 'settings-outline';

  return (
    <View style={tabStyles.iconWrap}>
      <Ionicons name={iconName} size={22} color={color} />
      {badge && badge > 0 ? (
        <View style={tabStyles.badge}>
          <Text style={tabStyles.badgeText}>{badge}</Text>
        </View>
      ) : null}
    </View>
  );
}

function MainTabs() {
  const { cartCount } = useCart();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(8, insets.bottom);

  return (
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
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeDashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Products"
        component={ProductsCatalogScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon name="products" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Cart"
        component={ShoppingCartScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon name="cart" focused={focused} badge={cartCount} />,
        }}
      />
      <Tab.Screen
        name="Orders"
        component={MyOrdersScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon name="orders" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={ProfileSupportScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon name="settings" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function Mainnavigator() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  return (
    <View style={{ flex: 1 }}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
        <Stack.Screen name="ProfileDetails" component={ProfileDetailsScreen} />
        <Stack.Screen name="AboutUs" component={AboutUsScreen} />
        <Stack.Screen name="DeliveryAddress" component={DeliveryAddressScreen} />
        <Stack.Screen name="OrderSummary" component={OrderSummaryScreen} />
        <Stack.Screen name="PaymentMethod" component={PaymentMethodScreen} />
        <Stack.Screen name="PaymentResult" component={PaymentResultScreen} />
        <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
      </Stack.Navigator>
      <RetailerStatusAlertBanner
        onOpenOrder={(orderId) => navigation.navigate('OrderDetails', { orderId })}
      />
    </View>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: { alignItems: 'center', justifyContent: 'center', width: 28, height: 24 },
  shapeBox: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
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
  bagHandle: {
    width: 8,
    height: 5,
    borderWidth: 1.8,
    borderBottomWidth: 0,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    marginBottom: -1,
  },
  bagBody: {
    width: 15,
    height: 12,
    borderWidth: 1.8,
    borderRadius: 3,
  },
  cartBasket: {
    width: 16,
    height: 10,
    borderWidth: 1.8,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  cartWheels: {
    width: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  wheel: { width: 3.5, height: 3.5, borderRadius: 2 },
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
  gearOuter: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  gearInner: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    borderWidth: 1.5,
  },
  gearToothV: {
    position: 'absolute',
    width: 3,
    height: 18,
    borderRadius: 1,
  },
  gearToothH: {
    position: 'absolute',
    width: 18,
    height: 3,
    borderRadius: 1,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
});
