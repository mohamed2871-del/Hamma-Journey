import AsyncStorage from '@react-native-async-storage/async-storage';

const memoryFallback = new Map<string, string>();

async function getItem(key: string) {
  try {
    const storedValue = await AsyncStorage.getItem(key);

    if (storedValue !== null) {
      memoryFallback.set(key, storedValue);
    }

    return storedValue;
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

async function setItem(key: string, value: string) {
  memoryFallback.set(key, value);

  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // Safari can block localStorage in restricted contexts. Keep the app usable in-memory.
  }
}

async function removeItem(key: string) {
  memoryFallback.delete(key);

  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // The in-memory fallback has already been cleared.
  }
}

const safeAsyncStorage = {
  getItem,
  removeItem,
  setItem,
};

export default safeAsyncStorage;
