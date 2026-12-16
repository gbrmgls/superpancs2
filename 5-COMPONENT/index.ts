import type { MODEL } from "../1-MODEL/index.ts";
import match from "./51-match.ts";
import speech from "./52-speech.ts";
import setting from "./53-setting.ts";
import player from "./54-player.ts";
import album from "./55-album.ts";
import asset from "./56-asset.ts";

const COMPONENT: MODEL["COMPONENT"] = {
  match,
  speech,
  setting,
  player,
  album,
  asset,
};

export default COMPONENT;
