import { build, transform } from "esbuild";
import { once } from "node:events";
import fs from "node:fs";
import http from "node:http";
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

  async getFile(folder, spreadsheet, minify = false) {
    const dev = path.resolve(import.meta.dirname, "dev");
    const types: { [extension: string]: string } = {
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
      ".mp3": "audio/mpeg",
    };
    const asset = JSON.stringify(this.getAsset(folder), (_, value) => {
      const type = types[path.extname(`${value}`)];
      const file = path.join(folder, `${value}`);

      if (!type) {
        return value;
      }

      return fs.existsSync(file)
        ? `data:${type};base64,${fs.readFileSync(file, "base64")}`
        : "";
    });
    const { outputFiles } = await build({
      entryPoints: [path.join(dev, "index.js")],
      write: false,
      bundle: true,
      minify,
      format: "iife",
      platform: "browser",
      target: "es2022",
      define: {
        "process.env.SPREADSHEET": JSON.stringify(spreadsheet),
        "process.env.ASSETS": asset,
      },
    });
    const page = fs.readFileSync(path.join(dev, "index.html"), "utf8");
    const css = fs.readFileSync(path.join(dev, "index.css"), "utf8");
    const style = minify
      ? (await transform(css, { loader: "css", minify })).code.trim()
      : css;

    return (minify ? page.replace(/\s+/g, " ").trim() : page)
      .replace(
        '<link rel="stylesheet" href="index.css" />',
        () => `<style>${style}</style>`,
      )
      .replace(
        '<script defer src="index.js"></script>',
        () => `<script>${outputFiles[0].text}</script>`,
      );
  },

  async run() {
    const {
      mode,
      assets,
      spreadsheet = "",
      port = 8000,
    } = PROCEDURE.conversion.argsToJson(process.argv.slice(2), [
      "mode",
      "assets",
      "spreadsheet",
      "port",
    ]);

    if (mode != "dev" && mode != "build") {
      throw new Error(`mode must be dev, build or test, got "${mode}"`);
    }

    this.getAsset(assets as string);

    if (spreadsheet !== "" && !URL.canParse(`${spreadsheet}`)) {
      throw new Error(`spreadsheet must be an address, got "${spreadsheet}"`);
    }

    if (
      !Number.isInteger(Number(port)) ||
      Number(port) < 1 ||
      Number(port) > 65535
    ) {
      throw new Error(`port must be a number from 1 to 65535, got "${port}"`);
    }

    if (mode == "dev") {
      const server = http.createServer((_, response) =>
        this.getFile(`${assets}`, `${spreadsheet}`).then(
          (file) =>
            response
              .setHeader("Content-Type", "text/html; charset=utf-8")
              .end(file),
          (error) => response.writeHead(500).end(error.message),
        ),
      );

      await once(server.listen(Number(port), "localhost"), "listening");
      console.log(
        `http://localhost:${port}${spreadsheet == "" ? "" : ` (sends sign-ups to ${spreadsheet})`}`,
      );

      return true;
    }

    const output = path.resolve(import.meta.dirname, "build");
    const file = path.join(output, "index.html");

    fs.rmSync(output, { recursive: true, force: true });
    fs.mkdirSync(output);
    fs.writeFileSync(
      file,
      await this.getFile(`${assets}`, `${spreadsheet}`, true),
    );
    console.log(file);

    return true;
  },
};

export default web;
