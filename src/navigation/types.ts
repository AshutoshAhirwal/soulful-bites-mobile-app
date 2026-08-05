import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabsParamList> | undefined;
  Product: { productId: string };
  Checkout: undefined;
  OrderConfirmation: { orderId: string };
  Login: undefined;
  Register: undefined;
  Faq: undefined;
  Review: { orderId: string; customerName: string };
};

export type MainTabsParamList = {
  Home: undefined;
  Shop: undefined;
  Cart: undefined;
  Account: undefined;
};
