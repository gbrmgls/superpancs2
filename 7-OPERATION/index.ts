import type { MODEL } from "../1-MODEL/index.ts";
import play from "./71-play.ts";
import listen from "./72-listen.ts";
import collect from "./73-collect.ts";

const OPERATION: MODEL["OPERATION"] = {
  play,
  listen,
  collect,
};

export default OPERATION;
