import type { MODEL } from "../../1-MODEL/index.ts";
import memory from "./manual_41-memory.ts";
import storage from "./manual_42-storage.ts";
import timer from "./manual_43-timer.ts";
import speaker from "./manual_44-speaker.ts";
import spreadsheet from "./manual_45-spreadsheet.ts";

const INSTRUMENT: MODEL["MANUAL"]["INSTRUMENT"] = (layer) => ({
  memory: memory(layer),
  storage: storage(layer),
  timer: timer(layer),
  speaker: speaker(layer),
  spreadsheet: spreadsheet(layer),
});

export default INSTRUMENT;
