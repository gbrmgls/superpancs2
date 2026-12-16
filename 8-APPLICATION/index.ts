import { JSDOM } from "jsdom";
import type { MODEL } from "../1-MODEL/index.ts";
import MANUAL from "../2-MANUAL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";
import COMPONENT from "../5-COMPONENT/index.ts";
import SYSTEM from "../6-SYSTEM/index.ts";
import OPERATION from "../7-OPERATION/index.ts";
import web from "./81-web/index.ts";

const APPLICATION: MODEL["APPLICATION"] = {
  web,
};

const usage = [
  "usage: node 8-APPLICATION/index.ts",
  "  -mode dev -assets <folder> [-spreadsheet <address>] [-port <n>]",
  "  -mode build -assets <folder> [-spreadsheet <address>]",
  "  -mode test -assets <folder>",
].join("\n");

(async () => {
  try {
    const args = process.argv.slice(2);
    const options = PROCEDURE.conversion.argsToJson(args);

    if (options.mode == "test") {
      PROCEDURE.conversion.argsToJson(args, ["mode", "assets"]);

      INSTRUMENT.memory.setContext({
        mode: options.mode,
        spreadsheet: "",
        clockOffset: 0,
      });

      const { localStorage } = new JSDOM("", { url: "http://localhost" })
        .window;

      Object.defineProperty(globalThis, "localStorage", {
        value: localStorage,
        writable: true,
        configurable: true,
      });

      const dependency = {
        PROCEDURE,
        INSTRUMENT,
        COMPONENT,
        SYSTEM,
        OPERATION,
      };

      INSTRUMENT.memory.loadMemory();
      COMPONENT.setting.updateSetting({
        ...COMPONENT.setting.getSetting(),
        pace: 0,
      });

      const asset = COMPONENT.asset.updateAsset(
        APPLICATION.web.getAsset(options.assets as string),
      );

      const gradeLog = await PROCEDURE.test.runTest({
        PROCEDURE: MANUAL.PROCEDURE(PROCEDURE, asset),
        INSTRUMENT: MANUAL.INSTRUMENT(INSTRUMENT, dependency),
        COMPONENT: MANUAL.COMPONENT(COMPONENT, dependency),
        SYSTEM: MANUAL.SYSTEM(SYSTEM, dependency),
        OPERATION: MANUAL.OPERATION(OPERATION, dependency),
        APPLICATION: {
          web: MANUAL.APPLICATION.web(APPLICATION.web, dependency),
        },
      });

      console.log(gradeLog);

      process.exitCode = gradeLog.includes("❌") ? 1 : 0;
    } else {
      await APPLICATION.web.run();
    }
  } catch (error: any) {
    console.error(`Error: ${error.message}\n${usage}`);
    process.exitCode = 1;
  }
})();

export default APPLICATION;
