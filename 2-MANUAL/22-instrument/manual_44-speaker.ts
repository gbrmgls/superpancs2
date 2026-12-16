import type { MODEL } from "../../1-MODEL/index.ts";

const speaker = (
  layer: MODEL["INSTRUMENT"],
): ReturnType<MODEL["MANUAL"]["INSTRUMENT"]>["speaker"] => {
  const emptyOutput = { contexts: [], channels: {}, buffers: {}, sounds: [] };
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

  return {
    unlockSpeaker: async () => {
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
  };
};

export default speaker;
