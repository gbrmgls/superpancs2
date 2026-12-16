import type { MODEL } from "../1-MODEL/index.ts";

const COMPONENT: MODEL["MANUAL"]["COMPONENT"] = (
  layer,
  { PROCEDURE, INSTRUMENT },
) => ({
  match: {
    createMatch: async () => {
      const [defaultMatch] = layer.match.createMatch();
      const twoMatches = layer.match.createMatch(2);
      const matchIds = [defaultMatch, ...twoMatches].map(({ id }) => id);

      try {
        return {
          createOneMatchByDefault:
            layer.match.getMatch([defaultMatch.id]).length == 1,
          createMatches: layer.match.getMatch(matchIds).length == 3,
          createWithoutCards:
            defaultMatch.playerCards.length == 0 &&
            defaultMatch.rivalCards.length == 0 &&
            defaultMatch.rounds.length == 0,
          createWithOwnSeed: twoMatches[0].seed != twoMatches[1].seed,
        };
      } finally {
        layer.match.deleteMatch(matchIds);
      }
    },
    getMatch: async () => {
      const [firstMatch, secondMatch] = layer.match.createMatch(2);

      try {
        const allMatchIds = layer.match.getMatch().map(({ id }) => id);

        return {
          getMatch:
            JSON.stringify(layer.match.getMatch([firstMatch.id])) ==
            JSON.stringify([firstMatch]),
          getAllMatchesByDefault: [firstMatch, secondMatch].every(({ id }) =>
            allMatchIds.includes(id),
          ),
          ignoreUnknownMatch:
            layer.match.getMatch([crypto.randomUUID()]).length == 0,
        };
      } finally {
        layer.match.deleteMatch([firstMatch.id, secondMatch.id]);
      }
    },
    updateMatch: async () => {
      const [firstMatch, secondMatch] = layer.match.createMatch(2);

      try {
        const dealtMatch = PROCEDURE.rule.dealCards(
          firstMatch,
          layer.asset.getCard(),
        );

        layer.match.updateMatch([dealtMatch]);
        INSTRUMENT.memory.loadMemory();

        return {
          updateMatch:
            JSON.stringify(layer.match.getMatch([firstMatch.id])) ==
            JSON.stringify([dealtMatch]),
          keepOtherMatches:
            JSON.stringify(layer.match.getMatch([secondMatch.id])) ==
            JSON.stringify([secondMatch]),
        };
      } finally {
        layer.match.deleteMatch([firstMatch.id, secondMatch.id]);
      }
    },
    deleteMatch: async () => {
      const [firstMatch, secondMatch] = layer.match.createMatch(2);

      try {
        const deleted = layer.match.deleteMatch([firstMatch.id]);

        INSTRUMENT.memory.loadMemory();

        return {
          deleteMatch:
            deleted && layer.match.getMatch([firstMatch.id]).length == 0,
          keepOtherMatches: layer.match.getMatch([secondMatch.id]).length == 1,
        };
      } finally {
        layer.match.deleteMatch([secondMatch.id]);
      }
    },
  },
  speech: {
    pickLine: async () => {
      const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
      const lines = layer.asset.getLine("ticker", "draw");
      const [otherLine] = layer.asset.getLine("ticker", "win");

      try {
        INSTRUMENT.memory.setMemory("pickedLines", [{ id: otherLine.id }]);

        const firstTurn = lines.map(({ id }) =>
          layer.speech.pickLine(lines, `first:${id}`),
        );

        layer.speech.pickLine(lines, "second");

        const pickedLines = INSTRUMENT.memory.getMemory("pickedLines");

        return {
          pickEveryLineBeforeRepeating:
            new Set(firstTurn.map(({ id }) => id)).size == lines.length,
          startOverAfterLastLine:
            pickedLines.filter(({ id }) => lines.some((line) => line.id == id))
              .length == 1,
          rememberLinesOfOtherEvents: pickedLines.some(
            ({ id }) => id == otherLine.id,
          ),
        };
      } finally {
        INSTRUMENT.memory.setMemory("pickedLines", originalLines);
      }
    },
  },
  setting: {
    getSetting: async () => {
      const originalSettings = INSTRUMENT.memory.getMemory("settings");

      try {
        INSTRUMENT.memory.setMemory("settings", []);

        const defaultSetting = layer.setting.getSetting();

        INSTRUMENT.memory.setMemory("settings", [
          { id: "setting", name: "Bia" },
        ]);

        const incompleteSetting = layer.setting.getSetting();

        return {
          getDefaultSetting:
            defaultSetting.mode == "quick" &&
            defaultSetting.rivalId == "seu-ze" &&
            defaultSetting.musicLevel == 3 &&
            defaultSetting.soundLevel == 1 &&
            defaultSetting.pace == 1,
          completeWithDefaults:
            incompleteSetting.name == "Bia" &&
            incompleteSetting.mode == "quick",
        };
      } finally {
        INSTRUMENT.memory.setMemory("settings", originalSettings);
      }
    },
    updateSetting: async () => {
      const originalSetting = layer.setting.getSetting();

      try {
        const updatedSetting = layer.setting.updateSetting({
          ...originalSetting,
          mode: "classic",
          musicLevel: 5,
        });

        INSTRUMENT.memory.loadMemory();

        return {
          updateSetting:
            JSON.stringify(layer.setting.getSetting()) ==
              JSON.stringify(updatedSetting) && updatedSetting.musicLevel == 5,
        };
      } finally {
        layer.setting.updateSetting(originalSetting);
      }
    },
  },
  player: {
    getPlayer: async () => {
      const originalPlayers = INSTRUMENT.memory.getMemory("players");

      try {
        INSTRUMENT.memory.setMemory("players", []);

        const visitor = layer.player.getPlayer();

        INSTRUMENT.memory.setMemory("players", [
          { id: "player", email: "bia@feira.com", consent: true, expiresAt: 0 },
        ]);

        return {
          getVisitorByDefault:
            visitor.id == "" && visitor.email == "" && !visitor.consent,
          getPlayer: layer.player.getPlayer().email == "bia@feira.com",
        };
      } finally {
        INSTRUMENT.memory.setMemory("players", originalPlayers);
      }
    },
    updatePlayer: async () => {
      const originalPlayer = layer.player.getPlayer();

      try {
        layer.player.updatePlayer({
          id: "player",
          email: "bia@feira.com",
          consent: true,
          expiresAt: 0,
        });
        INSTRUMENT.memory.loadMemory();

        return {
          updatePlayer: layer.player.getPlayer().email == "bia@feira.com",
          keepOnePlayer: INSTRUMENT.memory.getMemory("players").length == 1,
        };
      } finally {
        layer.player.updatePlayer(originalPlayer);
      }
    },
  },
  album: {
    getAlbum: async () => {
      const originalAlbums = layer.album.getAlbum();
      const albumIds = [crypto.randomUUID(), crypto.randomUUID()];

      try {
        const albums = layer.album.updateAlbum(
          albumIds.map((id) => ({ id, cards: ["10"] })),
        );
        const allAlbumIds = layer.album.getAlbum().map(({ id }) => id);

        return {
          getAlbum:
            JSON.stringify(layer.album.getAlbum([albumIds[0]])) ==
            JSON.stringify([albums[0]]),
          getAllAlbumsByDefault: albumIds.every((id) =>
            allAlbumIds.includes(id),
          ),
          ignoreUnknownAlbum:
            layer.album.getAlbum([crypto.randomUUID()]).length == 0,
        };
      } finally {
        INSTRUMENT.memory.setMemory("albums", originalAlbums);
        INSTRUMENT.memory.saveMemory();
      }
    },
    updateAlbum: async () => {
      const originalAlbums = layer.album.getAlbum();
      const albumIds = [crypto.randomUUID(), crypto.randomUUID()];

      try {
        const [createdAlbum, otherAlbum] = layer.album.updateAlbum(
          albumIds.map((id) => ({ id, cards: ["10"] })),
        );

        layer.album.updateAlbum([
          { ...createdAlbum, cards: ["24", "10", "24", "missing", "1"] },
        ]);
        INSTRUMENT.memory.loadMemory();

        const [updatedAlbum, keptAlbum] = albumIds.map(
          (id) => layer.album.getAlbum([id])[0],
        );

        return {
          createMissingAlbum: createdAlbum.cards.join() == "10",
          keepOneOfEachKnownCardInOrder: updatedAlbum.cards.join() == "1,10,24",
          keepOtherAlbums:
            JSON.stringify(keptAlbum) == JSON.stringify(otherAlbum),
        };
      } finally {
        INSTRUMENT.memory.setMemory("albums", originalAlbums);
        INSTRUMENT.memory.saveMemory();
      }
    },
  },
  asset: {
    updateAsset: async () => {
      const dataTypes = ["attributes", "cards", "rivals", "lines", "sounds"];
      const originalItems = dataTypes.map((dataType) => ({
        dataType,
        items: INSTRUMENT.memory.getMemory(dataType),
      }));
      const [attribute] = layer.asset.getAttribute();
      const [card] = layer.asset.getCard();
      const [rival] = layer.asset.getRival();
      const [line] = layer.asset.getLine("narrator", "draw");
      const [sound] = layer.asset.getSound();
      const newAsset = {
        attributes: [attribute],
        cards: [{ ...card, id: "new" }],
        rivals: [rival],
        lines: [line],
        sounds: [sound],
      };

      try {
        layer.asset.updateAsset(newAsset);

        return {
          replaceAsset:
            layer.asset.getAttribute().length == 1 &&
            layer.asset.getRival().length == 1 &&
            layer.asset.getLine("narrator", "draw").length == 1 &&
            layer.asset.getSound().length == 1 &&
            layer.asset
              .getCard()
              .map(({ id }) => id)
              .join() == "new",
        };
      } finally {
        originalItems.map(({ dataType, items }) =>
          INSTRUMENT.memory.setMemory(dataType, items),
        );
      }
    },
    getAttribute: async () => {
      const attributeIds = ["calories", "protein", "salt"];

      return {
        getAllAttributesByDefault:
          layer.asset
            .getAttribute()
            .map(({ id }) => id)
            .join() == "protein,carbohydrate,fiber,calories",
        getAttributesInGivenOrder:
          layer.asset
            .getAttribute(attributeIds)
            .map(({ id }) => id)
            .join() == "calories,protein",
      };
    },
    getCard: async () => {
      const cards = layer.asset.getCard();
      const attributeIds = layer.asset.getAttribute().map(({ id }) => id);
      const [changedOutside] = layer.asset.getCard(["1"]);

      changedOutside.values.protein = 100;

      return {
        getAllCardsByDefault:
          cards.length == 32 && new Set(cards.map(({ id }) => id)).size == 32,
        getCardsInGivenOrder:
          layer.asset
            .getCard(["24", "missing", "1"])
            .map(({ id }) => id)
            .join() == "24,1",
        haveOneSuperCard:
          cards
            .filter((card) => card.super)
            .map(({ name }) => name)
            .join() == "Ora-pro-nóbis",
        giveEveryAttributeToEveryCard: cards.every(({ values }) =>
          attributeIds.every((attributeId) =>
            Number.isFinite(values[attributeId]),
          ),
        ),
        returnCopy:
          layer.asset.getCard(["1"])[0].values.protein ==
          cards[0].values.protein,
      };
    },
    getRival: async () => {
      return {
        getAllRivalsByDefault:
          layer.asset
            .getRival()
            .map(({ id, level }) => `${id}:${level}`)
            .join() == "seu-ze:easy,dona-cida:hard",
        getRival:
          layer.asset.getRival(["dona-cida", "missing"])[0].id == "dona-cida",
        ignoreUnknownRival: layer.asset.getRival(["missing"]).length == 0,
      };
    },
    getSound: async () => {
      const effects = [
        ...["choose", "turn", "land", "basket", "whistle", "win", "loss"],
        ...["draw", "super", "match-win", "match-loss", "match-draw"],
      ];
      const music = ["music-showcase", "music-menu", "music-match"];

      return {
        haveEveryEffect:
          layer.asset
            .getSound(effects)
            .filter(({ loopDuration }) => loopDuration == 0).length ==
          effects.length,
        loopMusic:
          layer.asset
            .getSound(music)
            .filter(({ loopDuration }) => loopDuration > 0).length ==
          music.length,
        ignoreUnknownSound: layer.asset.getSound(["missing"]).length == 0,
      };
    },
    getLine: async () => {
      const speakers: MODEL["Data"]["Line"]["speaker"][] = [
        "ticker",
        "narrator",
        "commentator",
      ];
      const events = [
        ...["match-start", "last-round", "win", "loss", "draw"],
        ...["player-super", "rival-super", "basket", "close-call"],
        ...["player-streak", "rival-streak"],
        ...["match-win", "match-loss", "match-draw"],
      ];
      const expressions = ["neutral", "thinking", "celebrating", "frustrated"];
      const moods = ["ahead", "even", "behind"];
      const attributeIds = layer.asset.getAttribute().map(({ id }) => id);

      const winLines = layer.asset.getLine("narrator", "win", "protein");
      const drawLines = layer.asset.getLine("narrator", "draw");

      return {
        getLine:
          winLines.length > 0 &&
          winLines.every(
            (line) =>
              line.speaker == "narrator" &&
              line.event == "win" &&
              line.group == "protein",
          ),
        haveLineForEveryEvent: speakers.every((speaker) =>
          events.every((event) =>
            attributeIds.every(
              (group) => layer.asset.getLine(speaker, event, group).length > 0,
            ),
          ),
        ),
        haveRivalLineForEveryMood: layer.asset
          .getRival()
          .every(({ id }) =>
            expressions.every((expression) =>
              moods.every(
                (mood) => layer.asset.getLine(id, expression, mood).length > 0,
              ),
            ),
          ),
        fallBackToGeneralGroup:
          JSON.stringify(layer.asset.getLine("narrator", "draw", "protein")) ==
          JSON.stringify(drawLines),
        ignoreUnknownEvent:
          layer.asset.getLine("narrator", "missing").length == 0,
      };
    },
  },
});

export default COMPONENT;
