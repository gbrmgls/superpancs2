import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";
import COMPONENT from "./index.ts";

const album: MODEL["COMPONENT"]["album"] = {
  getAlbum(albumIds) {
    return INSTRUMENT.memory.getMemory("albums", albumIds);
  },
  updateAlbum(albums) {
    const updatedAlbums = albums.map(({ id, cards }) => ({
      id,
      cards: COMPONENT.asset
        .getCard()
        .map((card) => card.id)
        .filter((cardId) => cards.includes(cardId)),
    }));
    const otherAlbums = this.getAlbum().filter(
      (storedAlbum) => !albums.some(({ id }) => id == storedAlbum.id),
    );

    INSTRUMENT.memory.setMemory("albums", [...otherAlbums, ...updatedAlbums]);
    INSTRUMENT.memory.saveMemory();

    return updatedAlbums;
  },
};

export default album;
