import { context } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import type { MODEL } from "../../1-MODEL/index.ts";
import PROCEDURE from "../../3-PROCEDURE/index.ts";

import frontend from "./dev/index.js";

const web: MODEL["APPLICATION"]["web"] = {
  ...frontend,

  getAsset(folder) {
    const names = ["attributes", "cards", "rivals", "lines", "sounds"];

    if (
      typeof folder != "string" ||
      !names.every((name) => fs.existsSync(path.join(folder, `${name}.json`)))
    ) {
      throw new Error(
        `assets must be a folder with ${names.join(", ")} (.json), got "${folder}"`,
      );
    }

    return Object.fromEntries(
      names.map((name) => [
        name,
        JSON.parse(fs.readFileSync(path.join(folder, `${name}.json`), "utf8")),
      ]),
    ) as MODEL["Data"]["Asset"];
  },

  async run() {
    const {
      mode,
      assets,
      spreadsheet = "",
      port,
    } = PROCEDURE.conversion.argsToJson(process.argv.slice(2), [
      "mode",
      "assets",
      "spreadsheet",
      "port",
    ]);
    const isDev = mode == "dev";
    const givenPort = port === undefined ? undefined : Number(port);

    if (mode != "dev" && mode != "build") {
      throw new Error(`mode must be dev, build or test, got "${mode}"`);
    }

    this.getAsset(assets as string);

    if (spreadsheet !== "" && !URL.canParse(`${spreadsheet}`)) {
      throw new Error(`spreadsheet must be an address, got "${spreadsheet}"`);
    }

    if (
      givenPort !== undefined &&
      (!Number.isInteger(givenPort) || givenPort < 1 || givenPort > 65535)
    ) {
      throw new Error(`port must be a number from 1 to 65535, got "${port}"`);
    }

    const dev = path.resolve(import.meta.dirname, "dev");
    const folder = path.resolve(`${assets}`);
    const output = isDev ? folder : path.resolve(import.meta.dirname, "build");

    const builder = await context({
      entryPoints: ["index.html", "index.css", "index.js"].map((name) =>
        path.join(dev, name),
      ),
      outdir: output,
      loader: { ".html": "copy", ".css": "copy" },
      write: !isDev,
      bundle: true,
      minify: !isDev,
      format: "iife",
      platform: "browser",
      target: "es2022",
      define: {
        "process.env.SPREADSHEET": JSON.stringify(spreadsheet),
      },
      plugins: [
        {
          name: "assets",
          setup: ({ onResolve, onLoad }) => {
            onResolve({ filter: /^assets$/ }, () => ({
              path: "assets",
              namespace: "assets",
            }));
            onLoad({ filter: /^assets$/, namespace: "assets" }, () => ({
              contents: JSON.stringify(this.getAsset(folder)),
              loader: "json",
            }));
          },
        },
      ],
    });

    if (isDev) {
      const server = await builder.serve({ servedir: output, port: givenPort });

      console.log(
        `http://localhost:${server.port}${spreadsheet == "" ? "" : ` (sends sign-ups to ${spreadsheet})`}`,
      );

      return true;
    }

    fs.rmSync(output, { recursive: true, force: true });
    ["img", "audio"].map((name) =>
      fs.cpSync(path.join(folder, name), path.join(output, name), {
        recursive: true,
      }),
    );
    await builder.rebuild();
    await builder.dispose();
    console.log(output);

    return true;
  },
};

export default web;
