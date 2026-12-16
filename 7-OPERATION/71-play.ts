import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import COMPONENT from "../5-COMPONENT/index.ts";
import SYSTEM from "../6-SYSTEM/index.ts";

const play: MODEL["OPERATION"]["play"] = {
  async startMatch(mode, rivalId, seed) {
    if (!["quick", "classic"].includes(mode)) {
      throw new Error(`mode must be quick or classic, got "${mode}"`);
    }

    if (COMPONENT.asset.getRival([rivalId]).length == 0) {
      throw new Error(`unknown rival: ${rivalId}`, {
        cause: { code: "unknown" },
      });
    }

    if (seed !== undefined && (typeof seed != "string" || seed == "")) {
      throw new Error("seed must be a non-empty string");
    }

    return SYSTEM.game.startMatch(mode, rivalId, seed);
  },
  async getMatch(matchIds) {
    if (
      matchIds !== undefined &&
      (!Array.isArray(matchIds) ||
        !matchIds.every((matchId) => typeof matchId == "string"))
    ) {
      throw new Error("matchIds must be a list of ids");
    }

    return SYSTEM.game.getMatch(matchIds);
  },
  async playRound(matchId, attributeId = "") {
    const [match] = await this.getMatch([matchId]);

    if (!match) {
      throw new Error(`unknown match: ${matchId}`, {
        cause: { code: "unknown" },
      });
    }

    if (PROCEDURE.rule.getChampion(match) != "") {
      throw new Error("the match is over");
    }

    if (match.turn == "rival" && attributeId != "") {
      throw new Error("it is the rival's turn");
    }

    if (match.turn == "player" && attributeId == "") {
      throw new Error("missing attributeId");
    }

    if (
      attributeId != "" &&
      COMPONENT.asset.getAttribute([attributeId]).length == 0
    ) {
      throw new Error(`unknown attribute: ${attributeId}`, {
        cause: { code: "unknown" },
      });
    }

    return SYSTEM.game.playRound(matchId, attributeId);
  },
  async deleteMatch(matchIds) {
    if (!Array.isArray(matchIds) || matchIds.length == 0) {
      throw new Error("missing matchIds");
    }

    const knownMatchIds = (await this.getMatch(matchIds)).map(({ id }) => id);
    const unknownMatchIds = matchIds.filter(
      (matchId) => !knownMatchIds.includes(matchId),
    );

    if (unknownMatchIds.length > 0) {
      throw new Error(`unknown match: ${unknownMatchIds.join(" ")}`, {
        cause: { code: "unknown" },
      });
    }

    return SYSTEM.game.deleteMatch(matchIds);
  },
  async getBroadcast(matchId, moment) {
    const [match] = await this.getMatch([matchId]);

    if (!match) {
      throw new Error(`unknown match: ${matchId}`, {
        cause: { code: "unknown" },
      });
    }

    if (!["before", "after"].includes(moment)) {
      throw new Error(`moment must be before or after, got "${moment}"`);
    }

    return SYSTEM.sound.getBroadcast(matchId, moment);
  },
  async getRivalLine(matchId, moment) {
    const [match] = await this.getMatch([matchId]);

    if (!match) {
      throw new Error(`unknown match: ${matchId}`, {
        cause: { code: "unknown" },
      });
    }

    if (!["before", "after", "end"].includes(moment)) {
      throw new Error(`moment must be before, after or end, got "${moment}"`);
    }

    return SYSTEM.sound.getRivalLine(matchId, moment);
  },
};

export default play;
