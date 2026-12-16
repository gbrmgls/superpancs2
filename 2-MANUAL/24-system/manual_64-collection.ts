import type { MODEL } from "../../1-MODEL/index.ts";

const collection = (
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
): ReturnType<MODEL["MANUAL"]["SYSTEM"]>["collection"] => ({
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
          emptyAlbum.cards.length == 0 && receivedAlbum.cards.join() == "10,24",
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
        returnOnlyNewCards: layer.collection.pasteSticker(match.id).length == 0,
        pasteNothingWithoutEmail: cardsWithoutEmail.length == 0,
      };
    } finally {
      COMPONENT.match.deleteMatch([match.id]);
      COMPONENT.player.updatePlayer(originalPlayer);
      INSTRUMENT.memory.setMemory("albums", originalAlbums);
      INSTRUMENT.memory.saveMemory();
    }
  },
});

export default collection;
