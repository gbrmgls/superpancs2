import type { MODEL } from "../1-MODEL/index.ts";
import game from "./61-game.ts";
import sound from "./63-sound.ts";
import collection from "./64-collection.ts";

const SYSTEM: MODEL["SYSTEM"] = {
  game,
  sound,
  collection,
};

export default SYSTEM;
