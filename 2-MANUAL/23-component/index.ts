import type { MODEL } from "../../1-MODEL/index.ts";
import match from "./manual_51-match.ts";
import speech from "./manual_52-speech.ts";
import setting from "./manual_53-setting.ts";
import player from "./manual_54-player.ts";
import album from "./manual_55-album.ts";
import asset from "./manual_56-asset.ts";

const COMPONENT: MODEL["MANUAL"]["COMPONENT"] = (layer, dependency) => ({
  match: match(layer, dependency),
  speech: speech(layer, dependency),
  setting: setting(layer, dependency),
  player: player(layer, dependency),
  album: album(layer, dependency),
  asset: asset(layer, dependency),
});

export default COMPONENT;
