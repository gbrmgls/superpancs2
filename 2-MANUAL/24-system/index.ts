import type { MODEL } from "../../1-MODEL/index.ts";
import game from "./manual_61-game.ts";
import sound from "./manual_63-sound.ts";
import collection from "./manual_64-collection.ts";

const SYSTEM: MODEL["MANUAL"]["SYSTEM"] = (layer, dependency) => ({
  game: game(layer, dependency),
  sound: sound(layer, dependency),
  collection: collection(layer, dependency),
});

export default SYSTEM;
