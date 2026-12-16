import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const setting: MODEL["COMPONENT"]["setting"] = {
  getSetting() {
    const [storedSetting] = INSTRUMENT.memory.getMemory("settings");

    return {
      id: "setting",
      name: "",
      mode: "quick",
      rivalId: "seu-ze",
      effects: true,
      voices: true,
      radio: true,
      autoplay: true,
      musicLevel: 3,
      soundLevel: 1,
      pace: 1,
      ...storedSetting,
    };
  },
  updateSetting(setting) {
    INSTRUMENT.memory.setMemory("settings", [setting]);
    INSTRUMENT.memory.saveMemory();

    return setting;
  },
};

export default setting;
