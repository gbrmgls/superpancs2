import type { MODEL } from "../1-MODEL/index.ts";

const SYSTEM: MODEL["MANUAL"]["SYSTEM"] = (
  layer,
  { PROCEDURE, INSTRUMENT, COMPONENT },
) => ({
  game: {
    startMatch: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const match = layer.game.startMatch("classic", "dona-cida", "seed");
      const otherMatch = layer.game.startMatch("classic", "dona-cida", "seed");

      try {
        const setting = COMPONENT.setting.getSetting();

        return {
          startMatch:
            JSON.stringify(layer.game.getMatch([match.id])) ==
              JSON.stringify([match]) &&
            match.mode == "classic" &&
            match.rivalId == "dona-cida",
          dealCards:
            match.playerCards.length == 16 && match.rivalCards.length == 16,
          dealSameCardsWithSameSeed:
            match.playerCards.join() == otherMatch.playerCards.join(),
          rememberChoices:
            setting.mode == "classic" && setting.rivalId == "dona-cida",
        };
      } finally {
        layer.game.deleteMatch([match.id, otherMatch.id]);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    getMatch: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const match = layer.game.startMatch("quick", "seu-ze");

      try {
        return {
          getMatch: layer.game.getMatch([match.id])[0].id == match.id,
          getAllMatchesByDefault: layer.game
            .getMatch()
            .some(({ id }) => id == match.id),
        };
      } finally {
        layer.game.deleteMatch([match.id]);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    playRound: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const easyMatch = layer.game.startMatch("quick", "seu-ze", "seed");
      const hardMatch = layer.game.startMatch("quick", "dona-cida", "seed");

      try {
        const [rivalCard] = COMPONENT.asset.getCard([hardMatch.rivalCards[0]]);
        const playedMatch = layer.game.playRound(easyMatch.id, "fiber");

        COMPONENT.match.updateMatch([
          { ...easyMatch, turn: "rival" },
          { ...hardMatch, turn: "rival" },
        ]);

        const [easyRound] = layer.game.playRound(easyMatch.id).rounds;

        COMPONENT.match.updateMatch([{ ...easyMatch, turn: "rival" }]);

        const [repeatedRound] = layer.game.playRound(easyMatch.id).rounds;
        const [hardRound] = layer.game.playRound(hardMatch.id).rounds;

        return {
          playChosenAttribute:
            playedMatch.rounds.length == 1 &&
            playedMatch.rounds[0].attributeId == "fiber" &&
            playedMatch.rounds[0].chooser == "player",
          chooseForRival:
            easyRound.chooser == "rival" &&
            COMPONENT.asset.getAttribute([easyRound.attributeId]).length == 1,
          repeatRivalChoiceWithSameSeed:
            easyRound.attributeId == repeatedRound.attributeId,
          chooseBestAttributeForHardRival:
            hardRound.attributeId ==
            PROCEDURE.rule.getBestAttribute(
              rivalCard,
              COMPONENT.asset.getAttribute(),
              COMPONENT.asset.getCard(),
            ),
        };
      } finally {
        layer.game.deleteMatch([easyMatch.id, hardMatch.id]);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    deleteMatch: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const match = layer.game.startMatch("quick", "seu-ze");

      COMPONENT.setting.updateSetting(originalSetting);

      return {
        deleteMatch:
          layer.game.deleteMatch([match.id]) &&
          layer.game.getMatch([match.id]).length == 0,
      };
    },
  },
  sound: {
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
  },
  collection: {
    signUp: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = layer.collection.getPlayer();
      const originalSpreadsheet = { ...INSTRUMENT.spreadsheet };
      let sentNames: string[] = [];

      try {
        Object.assign(INSTRUMENT.spreadsheet, {
          sendPlayer: async (name: string) => {
            sentNames = [...sentNames, name];

            return true;
          },
        });
        layer.collection.signUp("Bia", {
          id: "player",
          email: "bia@feira.com",
          consent: true,
          expiresAt: 0,
        });

        return {
          sendPlayer: sentNames.join() == "Bia",
          signUp: layer.collection.getPlayer().email == "bia@feira.com",
          startTime:
            layer.collection.getPlayer().expiresAt > INSTRUMENT.timer.getTime(),
          rememberName: COMPONENT.setting.getSetting().name == "Bia",
        };
      } finally {
        Object.assign(INSTRUMENT.spreadsheet, originalSpreadsheet);
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    signOut: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = layer.collection.getPlayer();
      const originalMatches = COMPONENT.match.getMatch();

      try {
        COMPONENT.setting.updateSetting({
          ...originalSetting,
          name: "Bia",
        });
        COMPONENT.player.updatePlayer({
          id: "player",
          email: "bia@feira.com",
          consent: true,
          expiresAt: 0,
        });
        COMPONENT.match.createMatch();

        const signedOut = layer.collection.signOut();
        const { id, email } = layer.collection.getPlayer();

        return {
          signOut: signedOut && id == "" && email == "",
          deleteMatches: COMPONENT.match.getMatch().length == 0,
          forgetName: COMPONENT.setting.getSetting().name == "",
        };
      } finally {
        INSTRUMENT.memory.setMemory("matches", originalMatches);
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    renewPlayer: async () => {
      const originalContext = INSTRUMENT.memory.getContext();
      const originalPlayer = layer.collection.getPlayer();
      const now = 1_800_000_000_000;

      try {
        INSTRUMENT.timer.setTime(now);
        COMPONENT.player.updatePlayer({
          id: "player",
          email: "bia@feira.com",
          consent: true,
          expiresAt: 0,
        });

        const { email, expiresAt } = layer.collection.renewPlayer();
        const oneHour = 3_600_000;

        COMPONENT.player.updatePlayer({
          id: "",
          email: "",
          consent: false,
          expiresAt: 0,
        });

        return {
          renewForOneHour:
            email == "bia@feira.com" &&
            Math.abs(expiresAt - now - oneHour) < 1000,
          ignoreVisitor: layer.collection.renewPlayer().expiresAt == 0,
        };
      } finally {
        INSTRUMENT.memory.setContext(originalContext);
        COMPONENT.player.updatePlayer(originalPlayer);
      }
    },
    expirePlayer: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = layer.collection.getPlayer();
      const originalMatches = COMPONENT.match.getMatch();
      const now = INSTRUMENT.timer.getTime();
      const player = {
        id: "player",
        email: "bia@feira.com",
        consent: true,
        expiresAt: now + 60_000,
      };

      try {
        COMPONENT.player.updatePlayer(player);

        const expiredEarly = layer.collection.expirePlayer();
        const { email } = layer.collection.getPlayer();

        COMPONENT.player.updatePlayer({ ...player, expiresAt: now - 1 });

        const expired = layer.collection.expirePlayer();

        return {
          keepActivePlayer: expiredEarly === false && email == "bia@feira.com",
          signOutAfterTime: expired && layer.collection.getPlayer().id == "",
          ignoreVisitor: layer.collection.expirePlayer() === false,
        };
      } finally {
        INSTRUMENT.memory.setMemory("matches", originalMatches);
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    getPlayer: async () => {
      return {
        getPlayer:
          JSON.stringify(layer.collection.getPlayer()) ==
          JSON.stringify(COMPONENT.player.getPlayer()),
      };
    },
    getAlbum: async () => {
      const originalPlayer = layer.collection.getPlayer();
      const player = {
        id: "player",
        email: "bia@feira.com",
        consent: true,
        expiresAt: 0,
      };

      try {
        COMPONENT.player.updatePlayer(player);

        const [album] = layer.collection.getAlbum();

        COMPONENT.player.updatePlayer({ ...player, email: " BIA@Feira.com " });

        const [sameAlbum] = layer.collection.getAlbum();

        COMPONENT.player.updatePlayer({ ...player, email: "leo@feira.com" });

        const [otherAlbum] = layer.collection.getAlbum();

        COMPONENT.player.updatePlayer({ ...player, email: "" });

        return {
          identifyByHash: /^[0-9a-f]{8}$/.test(album.id),
          ignoreCaseAndSpaces: sameAlbum.id == album.id,
          separateAlbums: otherAlbum.id != album.id,
          getNothingWithoutEmail: layer.collection.getAlbum().length == 0,
        };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
      }
    },
    syncAlbum: async () => {
      const originalContext = INSTRUMENT.memory.getContext();
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = layer.collection.getPlayer();
      const originalAlbums = COMPONENT.album.getAlbum();
      const originalSpreadsheet = { ...INSTRUMENT.spreadsheet };
      let sentCards: string[] = [];

      try {
        Object.assign(INSTRUMENT.spreadsheet, {
          getSticker: async () => ["10", "24"],
          sendSticker: async (
            player: MODEL["Data"]["Player"],
            cardIds: MODEL["Data"]["Card"]["id"][],
          ) => {
            sentCards = [...sentCards, cardIds.join("+")];

            return true;
          },
        });
        COMPONENT.player.updatePlayer({
          id: "player",
          email: `${crypto.randomUUID()}@feira.com`,
          consent: true,
          expiresAt: 0,
        });

        const [emptyAlbum] = layer.collection.getAlbum();
        const [receivedAlbum] = await layer.collection.syncAlbum();
        const sentAfterReceiving = sentCards.length;

        COMPONENT.album.updateAlbum([
          { ...receivedAlbum, cards: [...receivedAlbum.cards, "1"] },
        ]);

        const [joinedAlbum] = await layer.collection.syncAlbum();
        const sentAfterJoining = sentCards.join();

        Object.assign(INSTRUMENT.spreadsheet, {
          getSticker: async () => {
            throw new Error("no connection");
          },
        });

        const [offlineAlbum] = await layer.collection.syncAlbum();
        const syncing = layer.collection.syncAlbum();

        layer.collection.signOut();

        return {
          receiveStickers:
            emptyAlbum.cards.length == 0 &&
            receivedAlbum.cards.join() == "10,24",
          sendNothingWhenEqual: sentAfterReceiving == 0,
          joinBothAlbums: joinedAlbum.cards.join() == "1,10,24",
          sendMissingStickers: sentAfterJoining == "1+10+24",
          keepAlbumOffline:
            offlineAlbum.cards.join() == "1,10,24" && sentCards.length == 1,
          getNothingAfterSignOut: (await syncing).length == 0,
        };
      } finally {
        Object.assign(INSTRUMENT.spreadsheet, originalSpreadsheet);
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
        INSTRUMENT.memory.setMemory("albums", originalAlbums);
        INSTRUMENT.memory.saveMemory();
      }
    },
    pasteSticker: async () => {
      const originalPlayer = layer.collection.getPlayer();
      const originalAlbums = COMPONENT.album.getAlbum();
      const [match] = COMPONENT.match.createMatch();
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };

      try {
        COMPONENT.match.updateMatch([
          {
            ...match,
            rounds: [
              round,
              round,
              { ...round, playerCard: "3", winner: "rival" },
              { ...round, playerCard: "24" },
            ],
          },
        ]);
        COMPONENT.player.updatePlayer({
          id: "player",
          email: "",
          consent: false,
          expiresAt: 0,
        });

        const cardsWithoutEmail = layer.collection.pasteSticker(match.id);

        COMPONENT.player.updatePlayer({
          id: "player",
          email: `${crypto.randomUUID()}@feira.com`,
          consent: true,
          expiresAt: 0,
        });

        const newCards = layer.collection.pasteSticker(match.id);
        const [album] = layer.collection.getAlbum();

        return {
          pasteWinningCards:
            newCards.map(({ id }) => id).join() == "1,24" &&
            album.cards.join() == "1,24",
          returnOnlyNewCards:
            layer.collection.pasteSticker(match.id).length == 0,
          pasteNothingWithoutEmail: cardsWithoutEmail.length == 0,
        };
      } finally {
        COMPONENT.match.deleteMatch([match.id]);
        COMPONENT.player.updatePlayer(originalPlayer);
        INSTRUMENT.memory.setMemory("albums", originalAlbums);
        INSTRUMENT.memory.saveMemory();
      }
    },
  },
});

export default SYSTEM;
