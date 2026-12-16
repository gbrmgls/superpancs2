import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const player: MODEL["COMPONENT"]["player"] = {
  getPlayer() {
    const [currentPlayer] = INSTRUMENT.memory.getMemory("players");

    return currentPlayer ?? { id: "", email: "", consent: false, expiresAt: 0 };
  },
  updatePlayer(player) {
    INSTRUMENT.memory.setMemory("players", [player]);
    INSTRUMENT.memory.saveMemory();

    return player;
  },
};

export default player;
