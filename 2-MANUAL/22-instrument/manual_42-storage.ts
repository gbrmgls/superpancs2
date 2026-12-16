import type { MODEL } from "../../1-MODEL/index.ts";

const storage = (
  layer: MODEL["INSTRUMENT"],
): ReturnType<MODEL["MANUAL"]["INSTRUMENT"]>["storage"] => {
  return {
    getStorage: async () => {
      const originalStorage = (globalThis as any).localStorage;
      let stored: { [storageId: string]: string } = {};

      const album = {
        settings: [{ id: "setting", name: "Bia" }],
        albums: [{ id: "0a1b2c3d", cards: ["10", "24"] }],
      };
      const storageId = crypto.randomUUID();
      const missingStorageId = crypto.randomUUID();
      const unreadableStorageId = crypto.randomUUID();

      try {
        Object.assign(globalThis, {
          localStorage: {
            getItem: (id: string) => stored[id] ?? "",
            setItem: (id: string, content: string) => {
              stored = { ...stored, [id]: content };
            },
          },
        });
        layer.storage.updateStorage(storageId, album);

        const missingStorageIdError = await Promise.resolve()
          .then(() => layer.storage.getStorage("", "settings"))
          .catch((error) => error);

        stored = { ...stored, [unreadableStorageId]: "{" };

        const unreadableStorageError = await Promise.resolve()
          .then(() => layer.storage.getStorage(unreadableStorageId, "settings"))
          .catch((error) => error);

        return {
          getStorage:
            JSON.stringify({
              settings: layer.storage.getStorage(storageId, "settings"),
              albums: layer.storage.getStorage(storageId, "albums"),
            }) == JSON.stringify(album),
          readMissingStorageAsEmpty:
            JSON.stringify({
              settings: layer.storage.getStorage(missingStorageId, "settings"),
              albums: layer.storage.getStorage(missingStorageId, "albums"),
            }) == JSON.stringify({ settings: [], albums: [] }),
          rejectUnreadableStorage: `${unreadableStorageError}`.includes(
            "could not read",
          ),
          rejectMissingStorageId: missingStorageIdError instanceof Error,
        };
      } finally {
        Object.assign(globalThis, { localStorage: originalStorage });
      }
    },
    updateStorage: async () => {
      const originalStorage = (globalThis as any).localStorage;
      let stored: { [storageId: string]: string } = {};

      const album = {
        settings: [{ id: "setting", name: "Bia" }],
        albums: [{ id: "0a1b2c3d", cards: ["10", "24"] }],
      };
      const storageId = crypto.randomUUID();

      try {
        Object.assign(globalThis, {
          localStorage: {
            getItem: (id: string) => stored[id] ?? "",
            setItem: (id: string, content: string) => {
              stored = { ...stored, [id]: content };
            },
          },
        });
        layer.storage.updateStorage(storageId, { settings: [], albums: [] });
        layer.storage.updateStorage(storageId, album);

        const missingStorageIdError = await Promise.resolve()
          .then(() => layer.storage.updateStorage("", album))
          .catch((error) => error);
        const storedAlbum = {
          settings: layer.storage.getStorage(storageId, "settings"),
          albums: layer.storage.getStorage(storageId, "albums"),
        };

        Object.assign(localStorage, {
          setItem: () => {
            throw new Error("storage is full");
          },
        });

        const fullStorageError = await Promise.resolve()
          .then(() => layer.storage.updateStorage(storageId, album))
          .catch((error) => error);

        return {
          updateStorage: JSON.stringify(storedAlbum) == JSON.stringify(album),
          crashWhenStorageIsFull: `${fullStorageError}`.includes(
            "could not save",
          ),
          rejectMissingStorageId: missingStorageIdError instanceof Error,
        };
      } finally {
        Object.assign(globalThis, { localStorage: originalStorage });
      }
    },
    watchStorage: async () => {
      const originalListener = (globalThis as any).addEventListener;
      const page = new EventTarget();
      const storageId = crypto.randomUUID();
      let notifications = 0;

      try {
        Object.assign(globalThis, {
          addEventListener: page.addEventListener.bind(page),
        });

        const watcher = layer.storage.watchStorage(storageId, async () => {
          notifications = notifications + 1;
        });

        page.dispatchEvent(
          Object.assign(new Event("storage"), { key: crypto.randomUUID() }),
        );

        const notificationsOfOtherStorage = notifications;

        page.dispatchEvent(
          Object.assign(new Event("storage"), { key: storageId }),
        );

        const notificationsOfStorage = notifications;

        watcher.close();
        page.dispatchEvent(
          Object.assign(new Event("storage"), { key: storageId }),
        );

        const missingCallbackError = await Promise.resolve()
          .then(() => layer.storage.watchStorage(storageId, undefined as any))
          .catch((error) => error);

        return {
          getNotified: notificationsOfStorage == 1,
          ignoreOtherStorage: notificationsOfOtherStorage == 0,
          closeWatcher: notifications == notificationsOfStorage,
          rejectMissingCallback: missingCallbackError instanceof Error,
        };
      } finally {
        Object.assign(globalThis, { addEventListener: originalListener });
      }
    },
  };
};

export default storage;
