import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const match: MODEL["COMPONENT"]["match"] = {
  createMatch(quantity) {
    const newMatches: MODEL["Data"]["Match"][] = Array(quantity || 1)
      .fill({})
      .map(() => ({
        id: crypto.randomUUID(),
        mode: "quick",
        rivalId: "seu-ze",
        seed: crypto.randomUUID(),
        turn: "player",
        playerCards: [],
        rivalCards: [],
        basket: [],
        rounds: [],
      }));

    INSTRUMENT.memory.setMemory("matches", [...this.getMatch(), ...newMatches]);
    INSTRUMENT.memory.saveMemory();

    return newMatches;
  },
  getMatch(matchIds) {
    return INSTRUMENT.memory.getMemory("matches", matchIds);
  },
  updateMatch(matches) {
    INSTRUMENT.memory.setMemory(
      "matches",
      this.getMatch().map(
        (storedMatch) =>
          matches.find(({ id }) => id == storedMatch.id) ?? storedMatch,
      ),
    );
    INSTRUMENT.memory.saveMemory();

    return matches;
  },
  deleteMatch(matchIds) {
    INSTRUMENT.memory.setMemory(
      "matches",
      this.getMatch().filter(({ id }) => !matchIds.includes(id)),
    );
    INSTRUMENT.memory.saveMemory();

    return true;
  },
};

export default match;
