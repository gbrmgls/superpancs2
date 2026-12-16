import type { MODEL } from "../../1-MODEL/index.ts";

const album = (
  layer: MODEL["COMPONENT"],
  {
    PROCEDURE,
    INSTRUMENT,
  }: { PROCEDURE: MODEL["PROCEDURE"]; INSTRUMENT: MODEL["INSTRUMENT"] },
): ReturnType<MODEL["MANUAL"]["COMPONENT"]>["album"] => ({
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
        getAllAlbumsByDefault: albumIds.every((id) => allAlbumIds.includes(id)),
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
});

export default album;
