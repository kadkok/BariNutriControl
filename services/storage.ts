// Interface representing the hybrid app storage bridge if available
interface NativeStorage {
  get: (key: string) => Promise<{ value: string } | null>;
  set: (key: string, value: string) => Promise<void>;
  delete: (key: string) => Promise<void>;
}

// Extend window definition
declare global {
  interface Window {
    storage?: NativeStorage;
  }
}

const isNative = typeof window !== 'undefined' && !!window.storage;

export const StorageService = {
  get: async (key: string): Promise<string | null> => {
    try {
      if (isNative && window.storage) {
        const result = await window.storage.get(key);
        return result?.value || null;
      }
      return localStorage.getItem(key);
    } catch (e) {
      console.error("Storage get error", e);
      return null;
    }
  },

  set: async (key: string, value: string): Promise<void> => {
    try {
      if (isNative && window.storage) {
        await window.storage.set(key, value);
      } else {
        localStorage.setItem(key, value);
      }
    } catch (e) {
      console.error("Storage set error", e);
    }
  },

  delete: async (key: string): Promise<void> => {
    try {
      if (isNative && window.storage) {
        await window.storage.delete(key);
      } else {
        localStorage.removeItem(key);
      }
    } catch (e) {
      console.error("Storage delete error", e);
    }
  }
};