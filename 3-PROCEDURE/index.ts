import type { MODEL } from "../1-MODEL/index.ts";
import test from "./31-test.ts";
import conversion from "./32-conversion.ts";
import random from "./33-random.ts";
import rule from "./34-rule.ts";
import sound from "./35-sound.ts";

const PROCEDURE: MODEL["PROCEDURE"] = {
  test,
  conversion,
  random,
  rule,
  sound,
};

export default PROCEDURE;
