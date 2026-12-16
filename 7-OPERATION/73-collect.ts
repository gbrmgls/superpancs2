import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import SYSTEM from "../6-SYSTEM/index.ts";

const collect: MODEL["OPERATION"]["collect"] = {
  async signUp(name, player) {
    const longestName = 30;

    if (
      !player ||
      typeof name != "string" ||
      typeof player.email != "string" ||
      typeof player.consent != "boolean"
    ) {
      throw new Error(
        "name and email must be text, and consent must be true or false",
      );
    }

    const trimmedName = name.trim().replace(/\s+/g, " ");
    const email = player.email.trim();

    if (trimmedName.length > longestName) {
      throw new Error(`name must have at most ${longestName} letters`, {
        cause: { code: "name" },
      });
    }

    if (email != "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("email is incomplete", { cause: { code: "email" } });
    }

    if (email != "" && !player.consent) {
      throw new Error("email needs consent", { cause: { code: "consent" } });
    }

    return SYSTEM.collection.signUp(trimmedName, {
      id: "player",
      email,
      consent: player.consent,
      expiresAt: 0,
    });
  },
  async signOut() {
    return SYSTEM.collection.signOut();
  },
  async renewPlayer() {
    return SYSTEM.collection.renewPlayer();
  },
  async expirePlayer() {
    return SYSTEM.collection.expirePlayer();
  },
  async getPlayer() {
    return SYSTEM.collection.getPlayer();
  },
  async getAlbum() {
    return SYSTEM.collection.getAlbum();
  },
  async syncAlbum() {
    return SYSTEM.collection.syncAlbum();
  },
  async pasteSticker(matchId) {
    const [match] = SYSTEM.game.getMatch([matchId]);

    if (!match) {
      throw new Error(`unknown match: ${matchId}`, {
        cause: { code: "unknown" },
      });
    }

    if (PROCEDURE.rule.getChampion(match) == "") {
      throw new Error("the match is not over");
    }

    return SYSTEM.collection.pasteSticker(matchId);
  },
};

export default collect;
