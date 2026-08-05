// Secure, on-device token storage. On iOS/Android this is the Keychain /
// Keystore via expo-secure-store — never AsyncStorage for auth tokens. On web
// there is no OS keychain for JS to use at all (expo-secure-store ships an
// empty stub there, not a working fallback — see ExpoSecureStore.web.ts), so
// we fall back to localStorage: strictly for local dev/testing convenience
// (`expo start --web`), not the shipped security model. The real target is
// native, where SecureStore is used as intended.
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'sb_access_token';
const ACCESS_EXPIRES_AT_KEY = 'sb_access_expires_at';
const REFRESH_TOKEN_KEY = 'sb_refresh_token';

export type StoredTokens = {
  accessToken: string;
  accessExpiresAt: number; // epoch ms
  refreshToken: string;
};

const store = Platform.OS === 'web'
  ? {
      getItemAsync: async (key: string) => (typeof localStorage === 'undefined' ? null : localStorage.getItem(key)),
      setItemAsync: async (key: string, value: string) => { if (typeof localStorage !== 'undefined') localStorage.setItem(key, value); },
      deleteItemAsync: async (key: string) => { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); },
    }
  : SecureStore;

export async function saveTokens(accessToken: string, accessTokenExpiresIn: number, refreshToken: string) {
  const accessExpiresAt = Date.now() + accessTokenExpiresIn * 1000;
  await Promise.all([
    store.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
    store.setItemAsync(ACCESS_EXPIRES_AT_KEY, String(accessExpiresAt)),
    store.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
  ]);
}

export async function loadTokens(): Promise<StoredTokens | null> {
  const [accessToken, accessExpiresAtRaw, refreshToken] = await Promise.all([
    store.getItemAsync(ACCESS_TOKEN_KEY),
    store.getItemAsync(ACCESS_EXPIRES_AT_KEY),
    store.getItemAsync(REFRESH_TOKEN_KEY),
  ]);
  if (!accessToken || !refreshToken) return null;
  return { accessToken, accessExpiresAt: Number(accessExpiresAtRaw) || 0, refreshToken };
}

export async function clearTokens() {
  await Promise.all([
    store.deleteItemAsync(ACCESS_TOKEN_KEY),
    store.deleteItemAsync(ACCESS_EXPIRES_AT_KEY),
    store.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}
