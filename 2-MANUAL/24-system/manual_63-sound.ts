import type { MODEL } from "../../1-MODEL/index.ts";

const sound = (
  layer: MODEL["SYSTEM"],
  {
    PROCEDURE,
    INSTRUMENT,
    COMPONENT,
  }: {
    PROCEDURE: MODEL["PROCEDURE"];
    INSTRUMENT: MODEL["INSTRUMENT"];
    COMPONENT: MODEL["COMPONENT"];
  },
): ReturnType<MODEL["MANUAL"]["SYSTEM"]>["sound"] => {
  const originalSpeaker = { ...INSTRUMENT.speaker };
  let calls: string[] = [];
  let musicPaths: string[] = [];

  const silentSpeaker: { [method: string]: any } = {
    unlockSpeaker: () => {
      calls = [...calls, "unlock"];

      return true;
    },
    setVolume: (channel: string, volume: number) => {
      calls = [...calls, `volume:${channel}:${volume}`];

      return volume;
    },
    loadSound: async (path: string) => {
      calls = [...calls, `load:${path}`];

      return true;
    },
    playSound: async (channel: string, path: string, loopDuration = 0) => {
      calls = [...calls, `play:${channel}:${path}:${loopDuration}`];
      musicPaths = channel == "music" ? [path] : musicPaths;

      return true;
    },
    getSound: (channel: string) => (channel == "music" ? musicPaths : []),
    stopSound: (channel: string) => {
      calls = [...calls, `stop:${channel}`];
      musicPaths = channel == "music" ? [] : musicPaths;

      return true;
    },
  };

  return {
    getBroadcast: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
      const [match] = COMPONENT.match.createMatch();

      try {
        COMPONENT.setting.updateSetting({
          ...originalSetting,
          radio: true,
        });

        const [dealtMatch] = COMPONENT.match.updateMatch([
          PROCEDURE.rule.dealCards(match, COMPONENT.asset.getCard()),
        ]);
        const openingLines = layer.sound.getBroadcast(match.id, "before");
        const [playedMatch] = COMPONENT.match.updateMatch([
          PROCEDURE.rule.playRound(
            dealtMatch,
            "protein",
            COMPONENT.asset.getCard(),
          ),
        ]);
        const roundLines = layer.sound.getBroadcast(match.id, "after");
        const event = PROCEDURE.sound.getEvent(
          playedMatch,
          "after",
          COMPONENT.asset.getCard(),
        );
        const quietLines = layer.sound.getBroadcast(match.id, "before");

        COMPONENT.setting.updateSetting({
          ...originalSetting,
          radio: false,
        });

        const linesWithoutRadio = layer.sound.getBroadcast(match.id, "after");

        return {
          speakInOrder:
            openingLines.map(({ speaker }) => speaker).join() ==
            "ticker,narrator,commentator",
          announceStart: openingLines.every(
            (line) => line.event == "match-start",
          ),
          describeRound: roundLines.every((line) => line.event == event),
          fillTicker: [...openingLines, ...roundLines].every(
            ({ text }) => !text.includes("{") && text.length > 0,
          ),
          stayQuietBeforeOtherRounds: quietLines.length == 0,
          keepOnlyTickerWithoutRadio:
            linesWithoutRadio.map(({ speaker }) => speaker).join() == "ticker",
        };
      } finally {
        COMPONENT.match.deleteMatch([match.id]);
        COMPONENT.setting.updateSetting(originalSetting);
        INSTRUMENT.memory.setMemory("pickedLines", originalLines);
      }
    },
    getRivalLine: async () => {
      const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
      const matches = COMPONENT.match.createMatch(40);
      const matchIds = matches.map(({ id }) => id);
      const [firstMatch] = matches;

      try {
        const dealtMatches = COMPONENT.match.updateMatch(
          matches.map((match, position) =>
            PROCEDURE.rule.dealCards(
              { ...match, seed: `seed:${position}` },
              COMPONENT.asset.getCard(),
            ),
          ),
        );
        const teases = matchIds.filter(
          (matchId) => layer.sound.getRivalLine(matchId, "before").length > 0,
        );

        COMPONENT.match.updateMatch([{ ...dealtMatches[0], turn: "rival" }]);

        const [thinkingLine] = layer.sound.getRivalLine(
          firstMatch.id,
          "before",
        );

        COMPONENT.match.updateMatch([{ ...dealtMatches[0], playerCards: [] }]);

        const [podiumLine] = layer.sound.getRivalLine(firstMatch.id, "end");

        COMPONENT.match.updateMatch([
          { ...dealtMatches[0], playerCards: [], rivalCards: [] },
        ]);

        const drawLines = layer.sound.getRivalLine(firstMatch.id, "end");

        return {
          teasePlayerSometimes:
            teases.length > 0 && teases.length < matchIds.length,
          thinkAloudOnOwnTurn:
            thinkingLine.speaker == "seu-ze" &&
            thinkingLine.event == "thinking",
          celebrateOnPodium: podiumLine.event == "celebrating",
          stayQuietWhenDrawn: drawLines.length == 0,
        };
      } finally {
        COMPONENT.match.deleteMatch(matchIds);
        INSTRUMENT.memory.setMemory("pickedLines", originalLines);
      }
    },
    getSetting: async () => {
      return {
        getSetting:
          JSON.stringify(layer.sound.getSetting()) ==
          JSON.stringify(COMPONENT.setting.getSetting()),
      };
    },
    updateSetting: async () => {
      const originalSetting = COMPONENT.setting.getSetting();

      try {
        calls = [];
        musicPaths = [];
        Object.assign(INSTRUMENT.speaker, silentSpeaker);

        layer.sound.playMusic("menu");
        calls = [];
        layer.sound.updateSetting({
          ...originalSetting,
          voices: false,
          soundLevel: 2,
          musicLevel: 0,
        });

        const callsWithoutMusic = calls;

        layer.sound.updateSetting({
          ...originalSetting,
          musicLevel: 4,
        });

        return {
          updateSetting: layer.sound.getSetting().musicLevel == 4,
          changeVolumeAtOnce:
            callsWithoutMusic.includes("volume:sound:0.55") &&
            calls.includes("volume:music:0.78"),
          stopVoiceWhenTurnedOff: callsWithoutMusic.includes("stop:voice"),
          stopMusicAtZero: callsWithoutMusic.includes("stop:music"),
          resumeMusic: musicPaths.length == 1,
        };
      } finally {
        INSTRUMENT.memory.setMemory("music", []);
        Object.assign(INSTRUMENT.speaker, originalSpeaker);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    unlockSound: async () => {
      const originalSetting = COMPONENT.setting.getSetting();

      try {
        calls = [];
        musicPaths = [];
        Object.assign(INSTRUMENT.speaker, silentSpeaker);

        layer.sound.updateSetting({ ...originalSetting, soundLevel: 5 });
        calls = [];

        const unlocked = layer.sound.unlockSound();

        return {
          unlockSound: unlocked && calls.includes("unlock"),
          setChosenVolume: calls.includes("volume:sound:1.4"),
          loadEverySound: COMPONENT.asset
            .getSound()
            .every(({ audio }) => calls.includes(`load:${audio}`)),
        };
      } finally {
        INSTRUMENT.memory.setMemory("music", []);
        Object.assign(INSTRUMENT.speaker, originalSpeaker);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    playEffect: async () => {
      const originalSetting = COMPONENT.setting.getSetting();

      try {
        calls = [];
        musicPaths = [];
        Object.assign(INSTRUMENT.speaker, silentSpeaker);

        layer.sound.updateSetting({ ...originalSetting, effects: true });

        const played = await layer.sound.playEffect("win");
        const callsAfterEffect = calls;

        layer.sound.updateSetting({ ...originalSetting, effects: false });
        calls = [];

        const playedWhenOff = await layer.sound.playEffect("win");

        return {
          playEffect:
            played &&
            callsAfterEffect.includes("play:sound:audio/effects/win.mp3:0"),
          staySilentWhenTurnedOff:
            playedWhenOff === false &&
            !calls.some((call) => call.startsWith("play:")),
        };
      } finally {
        INSTRUMENT.memory.setMemory("music", []);
        Object.assign(INSTRUMENT.speaker, originalSpeaker);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    playLine: async () => {
      const originalSetting = COMPONENT.setting.getSetting();

      try {
        calls = [];
        musicPaths = [];
        Object.assign(INSTRUMENT.speaker, silentSpeaker);
        const line: MODEL["Data"]["Line"] = {
          ...COMPONENT.asset.getLine("narrator", "draw")[0],
          audio: "audio/draw.mp3",
        };

        layer.sound.updateSetting({ ...originalSetting, voices: true });

        const played = await layer.sound.playLine(line);
        const playedWithoutAudio = await layer.sound.playLine({
          ...line,
          audio: "",
        });

        layer.sound.updateSetting({ ...originalSetting, voices: false });

        const playedWhenOff = await layer.sound.playLine(line);

        return {
          playLine: played,
          playOnlyOnce:
            calls.filter((call) => call == "play:voice:audio/draw.mp3:0")
              .length == 1,
          lowerMusicWhileSpeaking:
            calls.indexOf("volume:background:0.3") <
            calls.indexOf("volume:background:1"),
          returnFalseWithoutAudio: playedWithoutAudio === false,
          staySilentWhenTurnedOff: playedWhenOff === false,
        };
      } finally {
        INSTRUMENT.memory.setMemory("music", []);
        Object.assign(INSTRUMENT.speaker, originalSpeaker);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    stopLine: async () => {
      const originalSetting = COMPONENT.setting.getSetting();

      try {
        calls = [];
        musicPaths = [];
        Object.assign(INSTRUMENT.speaker, silentSpeaker);

        const stopped = layer.sound.stopLine();

        return {
          stopLine: stopped && calls.join() == "stop:voice",
        };
      } finally {
        INSTRUMENT.memory.setMemory("music", []);
        Object.assign(INSTRUMENT.speaker, originalSpeaker);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    playMusic: async () => {
      const originalSetting = COMPONENT.setting.getSetting();

      try {
        calls = [];
        musicPaths = [];
        Object.assign(INSTRUMENT.speaker, silentSpeaker);

        layer.sound.updateSetting({ ...originalSetting, musicLevel: 3 });

        calls = [];

        const played = layer.sound.playMusic("showcase");

        layer.sound.playMusic("menu");

        const menuCalls = calls;

        layer.sound.playMusic("match");
        Object.assign(INSTRUMENT.speaker, { unlockSpeaker: () => false });

        const playedWithoutAudio = layer.sound.playMusic("menu");

        return {
          playMusic:
            played && calls.includes("play:music:audio/music/match.mp3:19.2"),
          changeMoodWithoutRestarting:
            menuCalls.filter((call) => call.startsWith("play:")).length == 1,
          changeVolumeWithMood:
            calls.includes("volume:music:0.6") &&
            calls.includes("volume:music:0.85"),
          returnFalseWithoutAudio: playedWithoutAudio === false,
        };
      } finally {
        INSTRUMENT.memory.setMemory("music", []);
        Object.assign(INSTRUMENT.speaker, originalSpeaker);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
  };
};

export default sound;
