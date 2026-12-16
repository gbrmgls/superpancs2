import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "./index.ts";

const memory: MODEL["INSTRUMENT"]["memory"] = {
  memory: {},

  setMemory(type, data) {
    this.memory = Object.fromEntries(
      Object.entries({
        ...this.memory,
        [type]: structuredClone(data),
      }).filter(([, items]) => items.length > 0),
    );

    return structuredClone(data);
  },
  getMemory(type, ids) {
    const data = this.memory[type] ?? [];

    return structuredClone(
      ids
        ? ids
            .filter((id, position) => ids.indexOf(id) == position)
            .map((id) => data.find((item) => item.id == id))
            .filter((item) => item !== undefined)
        : data,
    );
  },
  loadMemory() {
    const storedData = ["matches", "settings", "albums", "players"].map(
      (dataType) => ({
        dataType,
        items: INSTRUMENT.storage.getStorage("superpancs", dataType),
      }),
    );
    const oldSettings = INSTRUMENT.storage
      .getStorage("superpancs", "preferences")
      .map((setting) => ({ ...setting, id: "setting" }));

    storedData.map(({ dataType, items }) => this.setMemory(dataType, items));

    if (this.getMemory("settings").length == 0) {
      this.setMemory("settings", oldSettings);
    }

    return true;
  },
  saveMemory() {
    try {
      return INSTRUMENT.storage.updateStorage("superpancs", {
        matches: this.getMemory("matches"),
        settings: this.getMemory("settings"),
        albums: this.getMemory("albums"),
        players: this.getMemory("players"),
      });
    } catch {
      return false;
    }
  },
  watchMemory(callback) {
    if (typeof callback != "function") {
      throw new Error("callback must be a function");
    }

    return INSTRUMENT.storage.watchStorage("superpancs", callback);
  },
  setContext(context) {
    if (
      !context ||
      typeof context != "object" ||
      !["test", "dev"].includes(context.mode) ||
      typeof context.spreadsheet != "string" ||
      !Number.isFinite(context.clockOffset)
    ) {
      throw new Error(
        "context needs a mode (test or dev), a spreadsheet address (or none) and a clock offset",
      );
    }

    return this.setMemory("context", [
      {
        mode: context.mode,
        spreadsheet: context.spreadsheet,
        clockOffset: context.clockOffset,
      },
    ])[0];
  },
  getContext() {
    const [context]: MODEL["Data"]["Context"][] = this.getMemory("context");

    if (!context) {
      throw new Error("the context is not set: pass -mode test|dev");
    }

    return context;
  },
};

export default memory;
