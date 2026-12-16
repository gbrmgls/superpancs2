import type { MODEL } from "../../1-MODEL/index.ts";
import play from "./manual_71-play.ts";
import listen from "./manual_72-listen.ts";
import collect from "./manual_73-collect.ts";

const OPERATION: MODEL["MANUAL"]["OPERATION"] = (layer, dependency) => ({
  play: play(layer, dependency),
  listen: listen(layer, dependency),
  collect: collect(layer, dependency),
});

export default OPERATION;
