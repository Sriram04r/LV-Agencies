import type { RetailerProfile } from '../types/models';

const STORE_FILE = 'lv_auth_store.json';
const SESSION_KEY = 'lv_retailer_session';

function getLegacyFs() {
  // expo-file-system is nested under node_modules/expo/node_modules in this repo.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return require('expo/node_modules/expo-file-system/build/legacy/index.js') as {
    documentDirectory?: string | null;
    readAsStringAsync?: (uri: string) => Promise<string>;
    writeAsStringAsync?: (uri: string, content: string) => Promise<void>;
  };
}

async function readStore(): Promise<Record<string, string>> {
  try {
    const legacy = getLegacyFs();
    if (legacy.documentDirectory && legacy.readAsStringAsync) {
      const raw = await legacy.readAsStringAsync(`${legacy.documentDirectory}${STORE_FILE}`);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    }
  } catch {
    // File does not exist yet on first launch.
  }
  return {};
}

async function writeStore(data: Record<string, string>): Promise<void> {
  const payload = JSON.stringify(data);
  try {
    const legacy = getLegacyFs();
    if (legacy.documentDirectory && legacy.writeAsStringAsync) {
      await legacy.writeAsStringAsync(`${legacy.documentDirectory}${STORE_FILE}`, payload);
      return;
    }
  } catch (err) {
    console.warn('sessionStorage write failed:', err);
  }
}

/** AsyncStorage-compatible adapter backed by expo-file-system (already compiled in APK). */
export const fileAsyncStorage = {
  async getItem(key: string): Promise<string | null> {
    const store = await readStore();
    return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
  },
  async setItem(key: string, value: string): Promise<void> {
    const store = await readStore();
    store[key] = value;
    await writeStore(store);
  },
  async removeItem(key: string): Promise<void> {
    const store = await readStore();
    delete store[key];
    await writeStore(store);
  },
};

export interface PersistedSession {
  uid: string | null;
  retailer: RetailerProfile;
}

export async function savePersistedSession(session: PersistedSession): Promise<void> {
  await fileAsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function loadPersistedSession(): Promise<PersistedSession | null> {
  const raw = await fileAsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PersistedSession;
  } catch {
    return null;
  }
}

export async function clearPersistedSession(): Promise<void> {
  await fileAsyncStorage.removeItem(SESSION_KEY);
}
