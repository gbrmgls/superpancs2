import type { MODEL } from "../../1-MODEL/index.ts";

const setting = (
  layer: MODEL["COMPONENT"],
  {
    PROCEDURE,
    INSTRUMENT,
  }: { PROCEDURE: MODEL["PROCEDURE"]; INSTRUMENT: MODEL["INSTRUMENT"] },
): ReturnType<MODEL["MANUAL"]["COMPONENT"]>["setting"] => ({
  getSetting: async () => {
    const originalSettings = INSTRUMENT.memory.getMemory("settings");

    try {
      INSTRUMENT.memory.setMemory("settings", []);

      const defaultSetting = layer.setting.getSetting();

      INSTRUMENT.memory.setMemory("settings", [{ id: "setting", name: "Bia" }]);

      const incompleteSetting = layer.setting.getSetting();

      return {
        getDefaultSetting:
          defaultSetting.mode == "quick" &&
          defaultSetting.rivalId == "seu-ze" &&
          defaultSetting.musicLevel == 3 &&
          defaultSetting.soundLevel == 1 &&
          defaultSetting.pace == 1,
        completeWithDefaults:
          incompleteSetting.name == "Bia" && incompleteSetting.mode == "quick",
      };
    } finally {
      INSTRUMENT.memory.setMemory("settings", originalSettings);
    }
  },
  updateSetting: async () => {
    const originalSetting = layer.setting.getSetting();

    try {
      const updatedSetting = layer.setting.updateSetting({
        ...originalSetting,
        mode: "classic",
        musicLevel: 5,
      });

      INSTRUMENT.memory.loadMemory();

      return {
        updateSetting:
          JSON.stringify(layer.setting.getSetting()) ==
            JSON.stringify(updatedSetting) && updatedSetting.musicLevel == 5,
      };
    } finally {
      layer.setting.updateSetting(originalSetting);
    }
  },
});

export default setting;
