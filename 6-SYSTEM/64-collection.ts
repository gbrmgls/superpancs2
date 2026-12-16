import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";
import COMPONENT from "../5-COMPONENT/index.ts";

const collection: MODEL["SYSTEM"]["collection"] = {
  signUp(name, player) {
    COMPONENT.setting.updateSetting({
      ...COMPONENT.setting.getSetting(),
      name,
    });

    INSTRUMENT.spreadsheet.sendPlayer(name, player);

    COMPONENT.player.updatePlayer(player);

    return this.renewPlayer();
  },
  signOut() {
    COMPONENT.setting.updateSetting({
      ...COMPONENT.setting.getSetting(),
      name: "",
    });
    COMPONENT.match.deleteMatch(COMPONENT.match.getMatch().map(({ id }) => id));
    COMPONENT.player.updatePlayer({
      id: "",
      email: "",
      consent: false,
      expiresAt: 0,
    });

    return true;
  },
  renewPlayer() {
    const timeBeforeSignOut = 60 * 60 * 1000;
    const player = this.getPlayer();

    if (player.id == "") {
      return player;
    }

    return COMPONENT.player.updatePlayer({
      ...player,
      expiresAt: INSTRUMENT.timer.getTime() + timeBeforeSignOut,
    });
  },
  expirePlayer() {
    const { id, expiresAt } = this.getPlayer();

    if (id == "" || INSTRUMENT.timer.getTime() < expiresAt) {
      return false;
    }

    return this.signOut();
  },
  getPlayer() {
    return COMPONENT.player.getPlayer();
  },
  getAlbum() {
    const email = COMPONENT.player.getPlayer().email.trim().toLowerCase();

    if (email == "") {
      return [];
    }

    const albumId = PROCEDURE.conversion
      .textToHash(email)
      .toString(16)
      .padStart(8, "0");
    const [storedAlbum] = COMPONENT.album.getAlbum([albumId]);

    return [storedAlbum ?? { id: albumId, cards: [] }];
  },
  async syncAlbum() {
    const player = this.getPlayer();
    const [album] = this.getAlbum();
    const [sheetAlbum] = await INSTRUMENT.spreadsheet
      .getSticker(player)
      .then((cards) => [{ ...album, cards }])
      .catch(() => []);

    if (!sheetAlbum) {
      return this.getAlbum();
    }

    const [storedAlbum] = COMPONENT.album.getAlbum([album.id]);
    const [joinedAlbum] = COMPONENT.album.updateAlbum([
      {
        ...album,
        cards: [...(storedAlbum?.cards ?? []), ...sheetAlbum.cards],
      },
    ]);

    if (
      joinedAlbum.cards.some((cardId) => !sheetAlbum.cards.includes(cardId))
    ) {
      await INSTRUMENT.spreadsheet.sendSticker(player, joinedAlbum.cards);
    }

    return [joinedAlbum];
  },
  pasteSticker(matchId) {
    const [match] = COMPONENT.match.getMatch([matchId]);
    const [album] = this.getAlbum();

    if (!album) {
      return [];
    }

    const newCardIds = match.rounds
      .filter(({ winner }) => winner == "player")
      .map(({ playerCard }) => playerCard)
      .filter(
        (cardId, position, cardIds) =>
          cardIds.indexOf(cardId) == position && !album.cards.includes(cardId),
      );

    if (newCardIds.length > 0) {
      COMPONENT.album.updateAlbum([
        { ...album, cards: [...album.cards, ...newCardIds] },
      ]);
    }

    return COMPONENT.asset.getCard(newCardIds);
  },
};

export default collection;
