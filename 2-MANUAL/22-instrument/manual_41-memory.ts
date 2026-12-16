import type { MODEL } from "../../1-MODEL/index.ts";

const memory = (
  layer: MODEL["INSTRUMENT"],
): ReturnType<MODEL["MANUAL"]["INSTRUMENT"]>["memory"] => ({
  setMemory: async () => {
    const dataType = crypto.randomUUID();
    const albums: MODEL["Data"]["Album"][] = [
      { id: crypto.randomUUID(), cards: ["10"] },
      { id: crypto.randomUUID(), cards: ["24"] },
    ];

    try {
      const setAlbums = layer.memory.setMemory(dataType, albums);
      const storedAlbums = layer.memory.getMemory(dataType);

      albums[0].cards = ["changed outside"];

      const albumsAfterOutsideChange = layer.memory.getMemory(dataType);

      layer.memory.setMemory(dataType, []);

      return {
        setItems: JSON.stringify(setAlbums) == JSON.stringify(storedAlbums),
        keepCopy:
          JSON.stringify(albumsAfterOutsideChange) ==
          JSON.stringify(storedAlbums),
        dropEmptiedDataType: layer.memory.memory[dataType] === undefined,
      };
    } finally {
      layer.memory.setMemory(dataType, []);
    }
  },
  getMemory: async () => {
    const dataType = crypto.randomUUID();
    const albums: MODEL["Data"]["Album"][] = [
      { id: crypto.randomUUID(), cards: ["10"] },
      { id: crypto.randomUUID(), cards: ["24"] },
    ];

    try {
      layer.memory.setMemory(dataType, albums);

      const [albumChangedOutside] = layer.memory.getMemory(dataType);

      albumChangedOutside.cards = ["changed outside"];

      return {
        getItems:
          JSON.stringify(layer.memory.getMemory(dataType, [albums[1].id])) ==
          JSON.stringify([albums[1]]),
        getAllItemsByDefault:
          JSON.stringify(layer.memory.getMemory(dataType)) ==
          JSON.stringify(albums),
        getItemsInGivenOrder:
          layer.memory
            .getMemory(dataType, [albums[1].id, "missing", albums[0].id])
            .map(({ id }) => id)
            .join() == `${albums[1].id},${albums[0].id}`,
        getRepeatedItemOnce:
          layer.memory.getMemory(dataType, [albums[0].id, albums[0].id])
            .length == 1,
        getNothingFromUnknownDataType:
          layer.memory.getMemory(crypto.randomUUID()).length == 0,
      };
    } finally {
      layer.memory.setMemory(dataType, []);
    }
  },
  loadMemory: async () => {
    const originalStorage = (globalThis as any).localStorage;
    const originalMemory = structuredClone(layer.memory.memory);
    const data = {
      matches: [{ id: "m1" }],
      settings: [{ id: "setting" }],
      albums: [{ id: "0a1b2c3d", cards: ["10"] }],
      players: [
        { id: "player", email: "bia@feira.com", consent: true, expiresAt: 0 },
      ],
    };
    const oldData = { preferences: [{ id: "preference", name: "Bia" }] };

    try {
      Object.assign(globalThis, {
        localStorage: { getItem: () => JSON.stringify(data) },
      });

      const loaded = layer.memory.loadMemory();
      const loadedData = {
        matches: layer.memory.getMemory("matches"),
        settings: layer.memory.getMemory("settings"),
        albums: layer.memory.getMemory("albums"),
        players: layer.memory.getMemory("players"),
      };

      Object.assign(globalThis, {
        localStorage: { getItem: () => JSON.stringify(oldData) },
      });
      layer.memory.loadMemory();

      const oldSettings = layer.memory.getMemory("settings");

      Object.assign(globalThis, {
        localStorage: {
          getItem: () => JSON.stringify({ ...oldData, ...data }),
        },
      });
      layer.memory.loadMemory();

      const newSettings = layer.memory.getMemory("settings");

      Object.assign(globalThis, { localStorage: { getItem: () => "{" } });

      const unreadableStorageError = await Promise.resolve()
        .then(() => layer.memory.loadMemory())
        .catch((error) => error);

      return {
        loadEverything:
          loaded && JSON.stringify(loadedData) == JSON.stringify(data),
        keepMemoryWhenStorageIsUnreadable:
          unreadableStorageError instanceof Error &&
          JSON.stringify(layer.memory.getMemory("albums")) ==
            JSON.stringify(data.albums),
        keepOldSettings:
          JSON.stringify(oldSettings) ==
          JSON.stringify([{ id: "setting", name: "Bia" }]),
        preferNewSettings:
          JSON.stringify(newSettings) == JSON.stringify(data.settings),
      };
    } finally {
      Object.assign(globalThis, { localStorage: originalStorage });
      ["matches", "settings", "albums", "players"].map((dataType) =>
        layer.memory.setMemory(dataType, originalMemory[dataType] ?? []),
      );
    }
  },
  saveMemory: async () => {
    const originalStorage = (globalThis as any).localStorage;
    const originalPlayers = layer.memory.getMemory("players");
    let contents: string[] = [];

    try {
      Object.assign(globalThis, {
        localStorage: {
          setItem: (storageId: string, content: string) => {
            contents = [...contents, content];
          },
        },
      });
      layer.memory.setMemory("players", [
        { id: "player", email: "bia@feira.com", consent: true, expiresAt: 0 },
      ]);

      const saved = layer.memory.saveMemory();

      Object.defineProperty(globalThis, "localStorage", {
        get: () => {
          throw new Error("blocked by the browser");
        },
        configurable: true,
      });

      const savedWhenBlocked = layer.memory.saveMemory();

      return {
        saveEverything:
          saved &&
          contents.join() ==
            JSON.stringify({
              matches: layer.memory.getMemory("matches"),
              settings: layer.memory.getMemory("settings"),
              albums: layer.memory.getMemory("albums"),
              players: layer.memory.getMemory("players"),
            }),
        savePlayer: contents.join().includes("bia@feira.com"),
        surviveBlockedStorage:
          savedWhenBlocked === false &&
          layer.memory.getMemory("players").length == 1,
      };
    } finally {
      Object.defineProperty(globalThis, "localStorage", {
        value: originalStorage,
        writable: true,
        configurable: true,
      });
      layer.memory.setMemory("players", originalPlayers);
    }
  },
  watchMemory: async () => {
    const originalListener = (globalThis as any).addEventListener;
    const page = new EventTarget();
    let notifications = 0;

    try {
      Object.assign(globalThis, {
        addEventListener: page.addEventListener.bind(page),
      });

      const watcher = layer.memory.watchMemory(() => {
        notifications = notifications + 1;
      });

      page.dispatchEvent(
        Object.assign(new Event("storage"), { key: "superpancs" }),
      );
      watcher.close();
      page.dispatchEvent(
        Object.assign(new Event("storage"), { key: "superpancs" }),
      );

      const notificationsAfterClosing = notifications;

      const missingCallbackError = await Promise.resolve()
        .then(() => layer.memory.watchMemory(undefined as any))
        .catch((error) => error);

      return {
        getNotified: notifications == 1,
        closeWatcher: notificationsAfterClosing == 1,
        rejectMissingCallback: missingCallbackError instanceof Error,
      };
    } finally {
      Object.assign(globalThis, { addEventListener: originalListener });
    }
  },
  setContext: async () => {
    const originalContext = layer.memory.getContext();
    const pageContext: MODEL["Data"]["Context"] = {
      mode: "dev",
      spreadsheet: "https://example.com/sheet",
      clockOffset: 0,
    };
    const invalidContexts = [
      undefined,
      { ...pageContext, mode: "prod" },
      { ...pageContext, spreadsheet: undefined },
      { ...pageContext, clockOffset: undefined },
    ] as any[];

    try {
      const returnedContext = layer.memory.setContext(pageContext);
      const storedContext = layer.memory.getMemory("context");
      const invalidContextErrors = await Promise.all(
        invalidContexts.map((context) =>
          Promise.resolve()
            .then(() => layer.memory.setContext(context))
            .catch((error) => error),
        ),
      );

      return {
        setContext:
          JSON.stringify(storedContext) == JSON.stringify([pageContext]),
        returnContext:
          JSON.stringify(returnedContext) == JSON.stringify(pageContext),
        rejectInvalidContext: invalidContextErrors.every(
          (error) => error instanceof Error,
        ),
      };
    } finally {
      layer.memory.setMemory("context", [originalContext]);
    }
  },
  getContext: async () => {
    const originalContext = layer.memory.getContext();

    try {
      const contextChangedOutside = layer.memory.getContext();

      contextChangedOutside.mode = "dev";

      const contextAfterOutsideChange = layer.memory.getContext();

      layer.memory.setMemory("context", []);

      const notSetError = await Promise.resolve()
        .then(() => layer.memory.getContext())
        .catch((error) => error);

      return {
        getContext:
          JSON.stringify(contextAfterOutsideChange) ==
          JSON.stringify(originalContext),
        crashWhenNotSet: notSetError instanceof Error,
      };
    } finally {
      layer.memory.setMemory("context", [originalContext]);
    }
  },
});

export default memory;
