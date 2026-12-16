import http from "node:http";
import type { MODEL } from "../1-MODEL/index.ts";

const INSTRUMENT: MODEL["MANUAL"]["INSTRUMENT"] = (layer) => ({
  memory: {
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
  },
  storage: {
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
  },
  timer: {
    setTime: async () => {
      const tolerance = 20;
      const timerPrecision = 5;
      const runningTime = 30;
      const newYearMorning = new Date(2030, 0, 1, 10, 0).getTime();
      const invalidTimes = [NaN, "1"] as any[];

      const returnedTime = layer.timer.setTime(newYearMorning);
      const timeAfterSet = layer.timer.getTime();

      await layer.timer.wait(runningTime);

      const timeAfterWait = layer.timer.getTime();

      layer.timer.setTime();

      const timeAfterReset = layer.timer.getTime();
      const originalContext = layer.memory.getContext();

      layer.timer.setTime(newYearMorning);
      layer.memory.setContext({ ...originalContext, mode: "dev" });

      const timeOutsideTests = layer.timer.getTime();
      const outsideTestsError = await Promise.resolve()
        .then(() => layer.timer.setTime(newYearMorning))
        .catch((error) => error);

      layer.memory.setContext(originalContext);
      layer.timer.setTime();

      const invalidTimeErrors = await Promise.all(
        invalidTimes.map((time) =>
          Promise.resolve()
            .then(() => layer.timer.setTime(time))
            .catch((error) => error),
        ),
      );

      return {
        setTime:
          Math.abs(returnedTime - newYearMorning) < tolerance &&
          Math.abs(timeAfterSet - newYearMorning) < tolerance,
        keepTimeRunning:
          timeAfterWait - timeAfterSet >= runningTime - timerPrecision,
        resetToRealTime: Math.abs(timeAfterReset - Date.now()) < tolerance,
        giveComputerTimeOutsideTests:
          Math.abs(timeOutsideTests - Date.now()) < tolerance,
        rejectOutsideTests: outsideTestsError instanceof Error,
        rejectInvalidTime: invalidTimeErrors.every(
          (error) => error instanceof Error,
        ),
      };
    },
    getTime: async () => {
      const tolerance = 20;

      return {
        getRealTimeByDefault:
          Math.abs(layer.timer.getTime() - Date.now()) < tolerance,
      };
    },
    wait: async () => {
      const timerPrecision = 5;
      const waitingTime = 30;
      const invalidDurations = [-1, NaN];
      const startTime = Date.now();
      let isCardDealt = false;

      const waited = await layer.timer.wait(waitingTime);
      const waitedTime = Date.now() - startTime;

      layer.timer.wait(10).then(() => {
        isCardDealt = true;
      });

      const waitedForCard = await layer.timer.wait(1000, () => isCardDealt);
      const startOfGivingUp = Date.now();
      const waitedForever = await layer.timer.wait(waitingTime, () => false);
      const timeBeforeGivingUp = Date.now() - startOfGivingUp;

      const invalidDurationErrors = await Promise.all(
        invalidDurations.map((duration) =>
          layer.timer.wait(duration).catch((error) => error),
        ),
      );
      const invalidConditionError = await layer.timer
        .wait(waitingTime, "ready" as any)
        .catch((error) => error);

      return {
        waitGivenTime: waited && waitedTime >= waitingTime - timerPrecision,
        waitForCondition: waitedForCard,
        giveUpAfterDuration:
          !waitedForever && timeBeforeGivingUp >= waitingTime - timerPrecision,
        rejectInvalidDuration: invalidDurationErrors.every(
          (error) => error instanceof Error,
        ),
        rejectInvalidCondition: invalidConditionError instanceof Error,
      };
    },
    setTimer: async () => {
      const longestTimeout = 2147483647;
      const soon = layer.timer.getTime() + 40;
      const past = layer.timer.getTime() - 1000;
      const beyondLongestTimeout =
        layer.timer.getTime() + longestTimeout + 1000;
      const invalidTimes = [NaN, "1"] as any[];
      let rings: string[] = [];

      const soonTimer = layer.timer.setTimer(soon, () => {
        rings = [...rings, "soon"];
      });

      layer.timer.setTimer(past, () => {
        rings = [...rings, "past"];
      });

      await layer.timer.wait(10);

      const ringsBeforeSoon = rings;

      await layer.timer.wait(80);

      const ringsAfterSoon = rings;

      const timeBeyondLongestTimeoutError = await Promise.resolve()
        .then(() =>
          layer.timer.setTimer(beyondLongestTimeout, () => {
            rings = [...rings, "far"];
          }),
        )
        .catch((error) => error);
      const invalidTimeErrors = await Promise.all(
        invalidTimes.map((time) =>
          Promise.resolve()
            .then(() =>
              layer.timer.setTimer(time, () => {
                rings = [...rings, "never"];
              }),
            )
            .catch((error) => error),
        ),
      );
      const missingCallbackError = await Promise.resolve()
        .then(() => layer.timer.setTimer(soon, undefined as any))
        .catch((error) => error);

      return {
        returnTimer:
          typeof soonTimer.id == "string" &&
          soonTimer.id.length > 0 &&
          soonTimer.time == soon &&
          Number.isFinite(soonTimer.timeout) &&
          JSON.stringify(structuredClone(soonTimer)) ==
            JSON.stringify(soonTimer),
        fireAtTime: ringsAfterSoon.filter((ring) => ring == "soon").length == 1,
        notFireBeforeTime: !ringsBeforeSoon.includes("soon"),
        firePastTimeAtOnce: ringsBeforeSoon.includes("past"),
        rejectTimeBeyondLongestTimeout:
          timeBeyondLongestTimeoutError instanceof Error,
        rejectInvalidTime: invalidTimeErrors.every(
          (error) => error instanceof Error,
        ),
        rejectMissingCallback: missingCallbackError instanceof Error,
      };
    },
    clearTimer: async () => {
      const soon = layer.timer.getTime() + 20;
      let rings = 0;

      const timer = layer.timer.setTimer(soon, () => {
        rings = rings + 1;
      });
      const cleared = layer.timer.clearTimer(structuredClone(timer));

      const invalidTimers = [undefined, { id: timer.id }] as any[];

      await layer.timer.wait(50);

      const invalidTimerErrors = await Promise.all(
        invalidTimers.map((invalidTimer) =>
          Promise.resolve()
            .then(() => layer.timer.clearTimer(invalidTimer))
            .catch((error) => error),
        ),
      );

      return {
        missTimer: cleared === true && rings == 0,
        rejectInvalidTimer: invalidTimerErrors.every(
          (error) => error instanceof Error,
        ),
      };
    },
  },
  speaker: {
    unlockSpeaker: async () => {
      const emptyOutput = {
        contexts: [],
        channels: {},
        buffers: {},
        sounds: [],
      };
      const originalContext = (globalThis as any).AudioContext;
      const durations: { [path: string]: number } = { short: 0.02, long: 5 };

      class FakeNode {
        calls: string[] = [];
        values: number[] = [];
        loop = false;
        loopStart = 0;
        loopEnd = 0;
        gain = {
          value: 1,
          cancelScheduledValues: () => undefined,
          setTargetAtTime: (value: number, time: number) => {
            this.values = [...this.values, value, time];
          },
        };

        connect(node: any) {
          return node;
        }
        start(time = 0, offset = 0) {
          this.calls = [...this.calls, `start:${offset}`];
        }
        stop() {
          this.calls = [...this.calls, "stop"];
        }
      }

      class FakeAudioContext {
        state = "running";
        currentTime = 23;
        destination = new FakeNode();
        sources: FakeNode[] = [];

        createGain() {
          return new FakeNode();
        }
        createBufferSource() {
          const source = new FakeNode();

          this.sources = [...this.sources, source];

          return source;
        }
        async decodeAudioData(content: ArrayBuffer) {
          const duration = durations[new TextDecoder().decode(content)];

          if (!duration) {
            throw new Error("not a sound");
          }

          return { duration };
        }
        async resume() {
          this.state = "running";
        }
      }

      try {
        Object.assign(globalThis, { AudioContext: undefined });

        const unlockedWithoutAudio = layer.speaker.unlockSpeaker();

        Object.assign(globalThis, { AudioContext: FakeAudioContext });

        const unlocked = layer.speaker.unlockSpeaker();
        const [context] = layer.speaker.output.contexts;

        Object.assign(context, { state: "suspended" });

        const unlockedAgain = layer.speaker.unlockSpeaker();

        return {
          openSpeaker: unlocked && context instanceof FakeAudioContext,
          openOnlyOnce:
            unlockedAgain && layer.speaker.output.contexts.length == 1,
          resumeSuspendedSpeaker: context.state == "running",
          returnFalseWithoutAudio: unlockedWithoutAudio === false,
        };
      } finally {
        layer.speaker.output = emptyOutput;
        Object.assign(globalThis, { AudioContext: originalContext });
      }
    },
    setVolume: async () => {
      const emptyOutput = {
        contexts: [],
        channels: {},
        buffers: {},
        sounds: [],
      };
      const originalContext = (globalThis as any).AudioContext;
      const durations: { [path: string]: number } = { short: 0.02, long: 5 };

      class FakeNode {
        calls: string[] = [];
        values: number[] = [];
        loop = false;
        loopStart = 0;
        loopEnd = 0;
        gain = {
          value: 1,
          cancelScheduledValues: () => undefined,
          setTargetAtTime: (value: number, time: number) => {
            this.values = [...this.values, value, time];
          },
        };

        connect(node: any) {
          return node;
        }
        start(time = 0, offset = 0) {
          this.calls = [...this.calls, `start:${offset}`];
        }
        stop() {
          this.calls = [...this.calls, "stop"];
        }
      }

      class FakeAudioContext {
        state = "running";
        currentTime = 23;
        destination = new FakeNode();
        sources: FakeNode[] = [];

        createGain() {
          return new FakeNode();
        }
        createBufferSource() {
          const source = new FakeNode();

          this.sources = [...this.sources, source];

          return source;
        }
        async decodeAudioData(content: ArrayBuffer) {
          const duration = durations[new TextDecoder().decode(content)];

          if (!duration) {
            throw new Error("not a sound");
          }

          return { duration };
        }
        async resume() {
          this.state = "running";
        }
      }

      try {
        const volumeBeforeUnlock = layer.speaker.setVolume("music", 0.5, 0);

        Object.assign(globalThis, { AudioContext: FakeAudioContext });
        layer.speaker.unlockSpeaker();
        layer.speaker.setVolume("sound", 1.4, 0);
        layer.speaker.setVolume("background", 1, 0, 2);

        const { sound, voice, background }: any = layer.speaker.output.channels;

        return {
          setVolume: sound.values.join() == "1.4,23",
          keepVoiceVolumeWithinLimit: voice.values.join() == "1,23",
          waitForDelay: background.values.join() == "1,25",
          acceptVolumeBeforeUnlock: volumeBeforeUnlock == 0.5,
        };
      } finally {
        layer.speaker.output = emptyOutput;
        Object.assign(globalThis, { AudioContext: originalContext });
      }
    },
    loadSound: async () => {
      const emptyOutput = {
        contexts: [],
        channels: {},
        buffers: {},
        sounds: [],
      };
      const originalFetch = globalThis.fetch;
      const originalContext = (globalThis as any).AudioContext;
      const durations: { [path: string]: number } = { short: 0.02, long: 5 };

      class FakeNode {
        calls: string[] = [];
        values: number[] = [];
        loop = false;
        loopStart = 0;
        loopEnd = 0;
        gain = {
          value: 1,
          cancelScheduledValues: () => undefined,
          setTargetAtTime: (value: number, time: number) => {
            this.values = [...this.values, value, time];
          },
        };

        connect(node: any) {
          return node;
        }
        start(time = 0, offset = 0) {
          this.calls = [...this.calls, `start:${offset}`];
        }
        stop() {
          this.calls = [...this.calls, "stop"];
        }
      }

      class FakeAudioContext {
        state = "running";
        currentTime = 23;
        destination = new FakeNode();
        sources: FakeNode[] = [];

        createGain() {
          return new FakeNode();
        }
        createBufferSource() {
          const source = new FakeNode();

          this.sources = [...this.sources, source];

          return source;
        }
        async decodeAudioData(content: ArrayBuffer) {
          const duration = durations[new TextDecoder().decode(content)];

          if (!duration) {
            throw new Error("not a sound");
          }

          return { duration };
        }
        async resume() {
          this.state = "running";
        }
      }

      let paths: string[] = [];

      try {
        const loadedBeforeUnlock = await layer.speaker.loadSound("short");

        Object.assign(globalThis, {
          AudioContext: FakeAudioContext,
          fetch: async (path: string) => {
            paths = [...paths, path];

            return new Response(path);
          },
        });
        layer.speaker.unlockSpeaker();

        const loaded = await layer.speaker.loadSound("short");
        const loadedAgain = await layer.speaker.loadSound("short");
        const loadedMissingFile = await layer.speaker.loadSound("missing");

        Object.assign(globalThis, {
          fetch: async () => {
            throw new Error("no connection");
          },
        });

        return {
          loadOnlyOnce:
            loaded && loadedAgain && paths.join() == "short,missing",
          returnFalseForMissingFile: loadedMissingFile === false,
          returnFalseWithoutConnection:
            (await layer.speaker.loadSound("long")) === false,
          returnFalseBeforeUnlock: loadedBeforeUnlock === false,
        };
      } finally {
        layer.speaker.output = emptyOutput;
        Object.assign(globalThis, {
          AudioContext: originalContext,
          fetch: originalFetch,
        });
      }
    },
    playSound: async () => {
      const emptyOutput = {
        contexts: [],
        channels: {},
        buffers: {},
        sounds: [],
      };
      const originalFetch = globalThis.fetch;
      const originalContext = (globalThis as any).AudioContext;
      const durations: { [path: string]: number } = { short: 0.02, long: 5 };

      class FakeNode {
        calls: string[] = [];
        values: number[] = [];
        loop = false;
        loopStart = 0;
        loopEnd = 0;
        gain = {
          value: 1,
          cancelScheduledValues: () => undefined,
          setTargetAtTime: (value: number, time: number) => {
            this.values = [...this.values, value, time];
          },
        };

        connect(node: any) {
          return node;
        }
        start(time = 0, offset = 0) {
          this.calls = [...this.calls, `start:${offset}`];
        }
        stop() {
          this.calls = [...this.calls, "stop"];
        }
      }

      class FakeAudioContext {
        state = "running";
        currentTime = 23;
        destination = new FakeNode();
        sources: FakeNode[] = [];

        createGain() {
          return new FakeNode();
        }
        createBufferSource() {
          const source = new FakeNode();

          this.sources = [...this.sources, source];

          return source;
        }
        async decodeAudioData(content: ArrayBuffer) {
          const duration = durations[new TextDecoder().decode(content)];

          if (!duration) {
            throw new Error("not a sound");
          }

          return { duration };
        }
        async resume() {
          this.state = "running";
        }
      }

      try {
        const playedBeforeUnlock = await layer.speaker.playSound(
          "sound",
          "short",
        );

        Object.assign(globalThis, {
          AudioContext: FakeAudioContext,
          fetch: async (path: string) => new Response(path),
        });
        layer.speaker.unlockSpeaker();

        const played = await layer.speaker.playSound("sound", "short");
        const playedVoice = await layer.speaker.playSound("voice", "long2");
        const spoken = await layer.speaker.playSound("voice", "short");
        const loadedPaths = Object.keys(layer.speaker.output.buffers);
        const isForgotten = layer.speaker.output.sounds.length == 0;
        const looped = await layer.speaker.playSound("music", "long", 20);
        const [context]: any[] = layer.speaker.output.contexts;
        const [loop] = context.sources.slice(-1);
        const stoppedSound = layer.speaker.playSound("sound", "long");

        layer.speaker.stopSound("sound");

        return {
          waitForEnd: played && spoken,
          forgetFinishedSound: isForgotten,
          keepOnlyVoicesOutOfMemory: loadedPaths.length == 0,
          loopFromSharedClock:
            looped &&
            loop.loop &&
            loop.loopEnd - loop.loopStart == 20 &&
            loop.calls.join() == "start:3",
          notStartWhenStoppedWhileLoading:
            (await stoppedSound) === false && context.sources.length == 3,
          returnFalseForMissingFile: playedVoice === false,
          returnFalseBeforeUnlock: playedBeforeUnlock === false,
        };
      } finally {
        layer.speaker.output = emptyOutput;
        Object.assign(globalThis, {
          AudioContext: originalContext,
          fetch: originalFetch,
        });
      }
    },
    getSound: async () => {
      const emptyOutput = {
        contexts: [],
        channels: {},
        buffers: {},
        sounds: [],
      };
      const sound = { id: "s1", path: "short", sources: [] };

      try {
        layer.speaker.output = {
          ...emptyOutput,
          sounds: [
            { ...sound, channel: "voice" },
            { ...sound, channel: "music", path: "long" },
          ],
        };

        return {
          getPathsOfChannel: layer.speaker.getSound("music").join() == "long",
          getNothingFromQuietChannel:
            layer.speaker.getSound("sound").length == 0,
        };
      } finally {
        layer.speaker.output = emptyOutput;
      }
    },
    stopSound: async () => {
      const emptyOutput = {
        contexts: [],
        channels: {},
        buffers: {},
        sounds: [],
      };
      const originalFetch = globalThis.fetch;
      const originalContext = (globalThis as any).AudioContext;
      const durations: { [path: string]: number } = { short: 0.02, long: 5 };

      class FakeNode {
        calls: string[] = [];
        values: number[] = [];
        loop = false;
        loopStart = 0;
        loopEnd = 0;
        gain = {
          value: 1,
          cancelScheduledValues: () => undefined,
          setTargetAtTime: (value: number, time: number) => {
            this.values = [...this.values, value, time];
          },
        };

        connect(node: any) {
          return node;
        }
        start(time = 0, offset = 0) {
          this.calls = [...this.calls, `start:${offset}`];
        }
        stop() {
          this.calls = [...this.calls, "stop"];
        }
      }

      class FakeAudioContext {
        state = "running";
        currentTime = 23;
        destination = new FakeNode();
        sources: FakeNode[] = [];

        createGain() {
          return new FakeNode();
        }
        createBufferSource() {
          const source = new FakeNode();

          this.sources = [...this.sources, source];

          return source;
        }
        async decodeAudioData(content: ArrayBuffer) {
          const duration = durations[new TextDecoder().decode(content)];

          if (!duration) {
            throw new Error("not a sound");
          }

          return { duration };
        }
        async resume() {
          this.state = "running";
        }
      }

      try {
        Object.assign(globalThis, {
          AudioContext: FakeAudioContext,
          fetch: async (path: string) => new Response(path),
        });
        layer.speaker.unlockSpeaker();
        await layer.speaker.playSound("music", "long", 5);

        const voice = layer.speaker.playSound("voice", "long");

        await new Promise((resolve) => setTimeout(resolve, 20));

        const stopped = layer.speaker.stopSound("voice");
        const [music, speech]: any[] = (layer.speaker.output.contexts[0] as any)
          .sources;

        return {
          stopSound:
            stopped &&
            (await voice) === false &&
            speech.calls.join() == "start:0,stop",
          keepOtherChannels:
            !music.calls.includes("stop") &&
            layer.speaker.getSound("music").length == 1,
          returnFalseWithoutSound: layer.speaker.stopSound("voice") === false,
        };
      } finally {
        layer.speaker.output = emptyOutput;
        Object.assign(globalThis, {
          AudioContext: originalContext,
          fetch: originalFetch,
        });
      }
    },
  },
  spreadsheet: {
    sendPlayer: async () => {
      const unreachableAddress = "http://127.0.0.1:1";
      const player: MODEL["Data"]["Player"] = {
        id: "player",
        email: "bia+feira@feira.com",
        consent: true,
        expiresAt: 0,
      };
      const originalContext = layer.memory.getContext();
      let requests: string[] = [];

      const server = http.createServer(async (request, response) => {
        const body = (await request.toArray()).join("");

        requests = [
          ...requests,
          `${request.method} ${request.headers["content-type"]} ${body}`,
        ];
        response.end("ok");
      });

      await new Promise<void>((resolve) =>
        server.listen(0, "127.0.0.1", resolve),
      );

      try {
        const { port }: any = server.address();

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: `http://127.0.0.1:${port}`,
        });

        const sent = await layer.spreadsheet.sendPlayer("Bia", player);
        const sentWithoutConsent = await layer.spreadsheet.sendPlayer("Bia", {
          ...player,
          consent: false,
          expiresAt: 0,
        });
        const sentEmpty = await layer.spreadsheet.sendPlayer("", {
          ...player,
          email: "",
        });

        layer.memory.setContext({ ...originalContext, spreadsheet: "" });

        const sentWithoutAddress = await layer.spreadsheet.sendPlayer(
          "Bia",
          player,
        );

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: unreachableAddress,
        });

        return {
          sendPlayer:
            sent &&
            requests[0] ==
              `POST text/plain;charset=utf-8 ${JSON.stringify({
                nome: "Bia",
                email: player.email,
                consentimento: true,
                origem: "arquivo local",
              })}`,
          skipWithoutConsent: sentWithoutConsent === false,
          skipEmptyPlayer: sentEmpty === false,
          skipWithoutAddress: sentWithoutAddress === false,
          sendOnlyOnce: requests.length == 1,
          surviveNoConnection:
            (await layer.spreadsheet.sendPlayer("Bia", player)) === false,
        };
      } finally {
        layer.memory.setMemory("context", [originalContext]);
        server.close();
      }
    },
    sendSticker: async () => {
      const unreachableAddress = "http://127.0.0.1:1";
      const player: MODEL["Data"]["Player"] = {
        id: "player",
        email: "bia+feira@feira.com",
        consent: true,
        expiresAt: 0,
      };
      const originalContext = layer.memory.getContext();
      let bodies: string[] = [];

      const server = http.createServer(async (request, response) => {
        bodies = [...bodies, (await request.toArray()).join("")];
        response.end("ok");
      });

      await new Promise<void>((resolve) =>
        server.listen(0, "127.0.0.1", resolve),
      );

      try {
        const { port }: any = server.address();

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: `http://127.0.0.1:${port}`,
        });

        const sent = await layer.spreadsheet.sendSticker(player, ["1", "24"]);
        const sentWithoutConsent = await layer.spreadsheet.sendSticker(
          { ...player, consent: false },
          ["1"],
        );

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: unreachableAddress,
        });

        return {
          sendNumbers:
            sent &&
            bodies.join() ==
              JSON.stringify({
                acao: "album",
                email: player.email,
                ids: [1, 24],
                consentimento: true,
              }),
          skipWithoutConsent: sentWithoutConsent === false,
          surviveNoConnection:
            (await layer.spreadsheet.sendSticker(player, ["1"])) === false,
        };
      } finally {
        layer.memory.setMemory("context", [originalContext]);
        server.close();
      }
    },
    getSticker: async () => {
      const unreachableAddress = "http://127.0.0.1:1";
      const player: MODEL["Data"]["Player"] = {
        id: "player",
        email: "bia+feira@feira.com",
        consent: true,
        expiresAt: 0,
      };
      const originalContext = layer.memory.getContext();
      let answer = JSON.stringify({ ids: [1, 24, 99, "x"] });
      let paths: string[] = [];

      const server = http.createServer((request, response) => {
        paths = [...paths, `${request.url}`];
        response.end(answer);
      });

      await new Promise<void>((resolve) =>
        server.listen(0, "127.0.0.1", resolve),
      );

      try {
        const { port }: any = server.address();

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: `http://127.0.0.1:${port}/exec`,
        });

        const cardIds = await layer.spreadsheet.getSticker(player);

        answer = "ok";

        const unreadableAnswerError = await layer.spreadsheet
          .getSticker(player)
          .catch((error) => error);

        answer = "{}";

        const otherAnswerError = await layer.spreadsheet
          .getSticker(player)
          .catch((error) => error);
        const missingConsentError = await layer.spreadsheet
          .getSticker({ ...player, consent: false })
          .catch((error) => error);
        const quantityOfRequests = paths.length;

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: unreachableAddress,
        });

        const noConnectionError = await layer.spreadsheet
          .getSticker(player)
          .catch((error) => error);

        return {
          getKnownCards: cardIds.join() == "1,24",
          askForEmail:
            paths[0] == "/exec?acao=album&email=bia%2Bfeira%40feira.com",
          rejectUnreadableAnswer:
            unreadableAnswerError.cause?.code == "unreachable" &&
            otherAnswerError.cause?.code == "unreachable",
          rejectMissingConsent:
            missingConsentError instanceof Error && quantityOfRequests == 3,
          rejectNoConnection: noConnectionError.cause?.code == "unreachable",
        };
      } finally {
        layer.memory.setMemory("context", [originalContext]);
        server.close();
      }
    },
  },
});

export default INSTRUMENT;
