import type { MODEL } from "../../1-MODEL/index.ts";

const player = (
  layer: MODEL["COMPONENT"],
  {
    PROCEDURE,
    INSTRUMENT,
  }: { PROCEDURE: MODEL["PROCEDURE"]; INSTRUMENT: MODEL["INSTRUMENT"] },
): ReturnType<MODEL["MANUAL"]["COMPONENT"]>["player"] => ({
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
});

export default player;
