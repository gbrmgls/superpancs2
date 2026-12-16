import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "./21-procedure/index.ts";
import INSTRUMENT from "./22-instrument/index.ts";
import COMPONENT from "./23-component/index.ts";
import SYSTEM from "./24-system/index.ts";
import OPERATION from "./25-operation/index.ts";
import APPLICATION from "./26-application/index.ts";

const MANUAL: MODEL["MANUAL"] = {
  PROCEDURE,
  INSTRUMENT,
  COMPONENT,
  SYSTEM,
  OPERATION,
  APPLICATION,
};

export default MANUAL;
