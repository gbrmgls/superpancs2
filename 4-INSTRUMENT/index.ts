import type { MODEL } from "../1-MODEL/index.ts";
import memory from "./41-memory.ts";
import storage from "./42-storage.ts";
import timer from "./43-timer.ts";
import speaker from "./44-speaker.ts";
import spreadsheet from "./45-spreadsheet.ts";

const INSTRUMENT: MODEL["INSTRUMENT"] = {
  memory,
  storage,
  timer,
  speaker,
  spreadsheet,
};

export default INSTRUMENT;
