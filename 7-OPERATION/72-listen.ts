import type { MODEL } from "../1-MODEL/index.ts";
import COMPONENT from "../5-COMPONENT/index.ts";
import SYSTEM from "../6-SYSTEM/index.ts";

const listen: MODEL["OPERATION"]["listen"] = {
  async getSetting() {
    return SYSTEM.sound.getSetting();
  },
  async updateSetting(setting) {
    if (!setting || typeof setting != "object") {
      throw new Error("missing setting");
    }

    const { name, mode, rivalId, effects, voices, radio, autoplay } = setting;
    const { musicLevel, soundLevel, pace } = setting;

    if (typeof name != "string") {
      throw new Error("name must be text");
    }

    if (!["quick", "classic"].includes(mode)) {
      throw new Error(`mode must be quick or classic, got "${mode}"`);
    }

    if (COMPONENT.asset.getRival([rivalId]).length == 0) {
      throw new Error(`unknown rival: ${rivalId}`, {
        cause: { code: "unknown" },
      });
    }

    if (
      ![effects, voices, radio, autoplay].every(
        (option) => typeof option == "boolean",
      )
    ) {
      throw new Error(
        "effects, voices, radio and autoplay must be true or false",
      );
    }

    if (
      ![musicLevel, soundLevel].every((level) =>
        [0, 1, 2, 3, 4, 5].includes(level),
      )
    ) {
      throw new Error("musicLevel and soundLevel must be integers from 0 to 5");
    }

    if (!Number.isFinite(pace) || pace < 0) {
      throw new Error("pace must be 0 or more");
    }

    return SYSTEM.sound.updateSetting({
      id: "setting",
      name,
      mode,
      rivalId,
      effects,
      voices,
      radio,
      autoplay,
      musicLevel,
      soundLevel,
      pace,
    });
  },
  async unlockSound() {
    return SYSTEM.sound.unlockSound();
  },
  async playEffect(effect) {
    if (COMPONENT.asset.getSound([effect]).length == 0) {
      throw new Error(`unknown effect: ${effect}`, {
        cause: { code: "unknown" },
      });
    }

    return SYSTEM.sound.playEffect(effect);
  },
  async playLine(line) {
    if (!line || typeof line.audio != "string") {
      throw new Error("missing line");
    }

    return SYSTEM.sound.playLine(line);
  },
  async stopLine() {
    return SYSTEM.sound.stopLine();
  },
  async playMusic(mood) {
    if (!["showcase", "menu", "match"].includes(mood)) {
      throw new Error(`mood must be showcase, menu or match, got "${mood}"`);
    }

    return SYSTEM.sound.playMusic(mood);
  },
};

export default listen;
