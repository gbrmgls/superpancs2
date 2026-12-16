# SuperPANCs

## 1-MODEL

A card game about PANCs, nutrition and sport, played on a web page. The code is in eight numbered layers, where each layer uses itself and any layer below.

| Layer                           | What goes in it                                    |
| ------------------------------- | -------------------------------------------------- |
| [1-MODEL](#1-model)             | Every type                                         |
| [2-MANUAL](#2-manual)           | The tests, which also show how each method behaves |
| [3-PROCEDURE](#3-procedure)     | Pure functions: the rules, the sound, the numbers  |
| [4-INSTRUMENT](#4-instrument)   | Storage, clock, speaker, sheet and the only state  |
| [5-COMPONENT](#5-component)     | One kind of data at a time                         |
| [6-SYSTEM](#6-system)           | Components working together                        |
| [7-OPERATION](#7-operation)     | What a player can do, with the input checked       |
| [8-APPLICATION](#8-application) | The web page                                       |

From layer 3 up, each numbered file is a **slice**, such as `5-COMPONENT/51-match.ts`.

To play, install Node.js 24, run `npm install` and then `npm run 81:dev`.

**The code is in English and what the player reads is in Portuguese.** Names, ids and error messages are code. Card names, lines and the text on the page are for the player.

To add a feature, start in the lowest layer that doesn't have what it needs yet and work up to the player. The examples add a tip with the best attribute to choose, which is not in the repo. `PROCEDURE.rule.getBestAttribute` already exists, so the code starts in `SYSTEM`. Each new method goes after `getMatch`.

### Types

Every type is inside `MODEL`, as in `MODEL["Data"]["Match"]`. `11-data.ts` has the data, `12-manual.ts` the tests, and each other file the methods of one layer.

- **Write a method's types only here.** The code is typed as a whole: `const game: MODEL["SYSTEM"]["game"] = {`.
- **Return one value, or an array of one type**, never a mix. Tests are the exception.
- **Take complete data**, never only the fields to change: `updateMatch([{ ...match, turn }])`.
- **Reference types with brackets**, never with `Pick`, `Omit` or `Partial`.
- **Never use `null` or `unknown`.** Use empty data (`""`, `[]` or `{}`) and `any`.

### Example: the types

In `16-system.ts`. In `17-operation.ts` it returns a `Promise`.

```ts
getTip(matchId: MODEL["Data"]["Match"]["id"]): MODEL["Data"]["Attribute"][];
```

## 2-MANUAL

Each file has the tests of one layer, in one constant with the layer's name: in `24-system.ts`, `SYSTEM.game` tests `61-game.ts`.

- Each method has one test, which returns named results: `{ startMatch: true }`.
- A test creates its own data, deletes it in `finally` and shares nothing with other tests.
- **Nothing goes outside the slices.** A test declares everything it uses inside itself, even when other tests repeat it. Never write a shared helper.
- Break the method once, to be sure that its test fails.
- Tests can call every layer. Never add a method or a slice that only tests use.
- The page is tested without a browser, in jsdom, which has no layout, motion or sound. Check those by playing.

### Example: the test

In `SYSTEM.game`, in `24-system.ts`. `OPERATION` needs one too.

```ts
getTip: async () => {
  const originalSetting = COMPONENT.setting.getSetting();
  const match = layer.game.startMatch("quick", "seu-ze");

  try {
    const [card] = COMPONENT.asset.getCard([match.playerCards[0]]);

    return {
      getBestAttribute:
        layer.game.getTip(match.id)[0].id ==
        PROCEDURE.rule.getBestAttribute(
          card,
          COMPONENT.asset.getAttribute(),
          COMPONENT.asset.getCard(),
        ),
    };
  } finally {
    layer.game.deleteMatch([match.id]);
    COMPONENT.setting.updateSetting(originalSetting);
  }
},
```

## 3-PROCEDURE

No state and no outside world: the same input always gives the same output.

| Slice           | What it does                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `31-test`       | Runs the tests one at a time                                                                                                          |
| `32-conversion` | Reads the command line, makes a number from a text, fills the marks in a line, such as `{rival}`, and describes a round and an ending |
| `33-random`     | Draws numbers from a seed, so that a match can be repeated                                                                            |
| `34-rule`       | The rules of the game                                                                                                                 |
| `35-sound`      | The event and the rival's mood to speak about, and the volume of each level                                                           |

A procedure never looks for the cards: it receives them, as in `PROCEDURE.rule.playRound(match, attributeId, cards)`.

These style rules apply to every layer:

- **No helpers.** No named local functions, and nothing shared at the top of a file. Write it inline or, if several places really need it, make it a method in `MODEL`, with tests.
- **No comments.** Use names that explain: `const longestTimeout = 2147483647`.
- **No loops.** Use `map`, `filter`, `reduce`, `some`, `every` and `find`, at most two levels deep, and nothing that other languages don't have, such as `flatMap`.
- **No top-level `await`.** Wrap it: `(async () => { ... })()`.
- **No changing data in place.** Build new data: `{ ...match, turn }`.
- **Read from top to bottom:** get the input, check it, do the work, return. Return or throw early instead of nesting.
- **Follow the file numbers** in types, imports, tests and methods, with setters before getters.
- **Compare with `==`.** Use `===` only when the exact type matters, as in `value === undefined`.

## 4-INSTRUMENT

The data lives in `41-memory` while the page is open, and `42-storage` always saves it in the browser's `localStorage` too. When the browser blocks it, `saveMemory` returns `false`, the page warns the player and the game goes on in memory.

Everything saved is under `superpancs` in the storage: `matches`, `settings`, which has the player's name, `albums`, and `players`, which has the player's e-mail. An album is found by a short code made from the e-mail.

**Only `signOut` forgets the player.** Finishing a match, leaving it or closing the page keeps everything, and a player who returns goes straight to the home screen. It runs with the button "Sair da conta", or after 1 hour without a touch or a key, even with the page closed. It forgets the name, the e-mail and the unfinished match, and keeps the albums and the other settings.

`loadMemory` also reads `preferences`, the old name of `settings`, so that nobody loses theirs.

`45-spreadsheet` talks to a Google Sheet, at the address given with `-spreadsheet`. It receives the name and e-mail of players who give consent, and keeps their albums, so that the same e-mail finds its stickers on any device. Without an address, or without a connection, the game goes on and the album stays in the browser. The next time the player enters, or the end of the next match, sends what is missing.

- **Never test on the real sheet.** Tests use a server on this computer, and `81:dev` has no address.
- **The fields sent are in Portuguese** (`nome`, `consentimento`, `acao`), because the script published in the sheet expects them.

`44-speaker` plays files on channels: `sound` for the effects, `voice` and `music`. The `background` channel lowers the music while someone speaks.

- **Keep state in `INSTRUMENT.memory` only.** The exceptions are the sounds that are open, in `INSTRUMENT.speaker.output`, because they can't be copied, and temporary variables inside a running application method.
- **Ask `timer` for the time**, never `Date.now` or `setTimeout`, so that tests can set the clock.
- **A missing or blocked sound is not an error.** The speaker returns `false` and the game goes on.

## 5-COMPONENT

`51-match`, `53-setting`, `54-player` and `55-album` each keep one kind of data. `52-speech` picks a line and avoids repeating it until the others have been used.

`56-asset` gives the attributes, cards, rivals and lines. They come from the folder given with `-assets`, which is the game's input:

| In `environment/assets`     | What it has                                              |
| --------------------------- | -------------------------------------------------------- |
| `attributes.json`           | The values that the cards compare                        |
| `cards.json`, `rivals.json` | The cards and the rivals, with the address of each image |
| `lines.json`                | What everyone says, with the address of each recording   |
| `sounds.json`               | The effects and the music, with the address of each file |
| `img`, `audio`              | The images and the recordings                            |

- **Never import an asset or write its address in the code.** Ask `COMPONENT.asset`, as in `card.images.front`. In `index.html`, use `data-card-id` or `data-rival-id` with `data-image`.
- **The application reads the folder** and gives it to `COMPONENT.asset.updateAsset`, before anything else runs.

- A slice has exactly the methods in its type, nothing private, and calls its own methods with `this`.
- **Every slice can import its own layer and any layer below it**, through the layer's `index.ts`, never another slice's file. Use your own layer's import only inside methods, because the files import each other.
- Only `8-APPLICATION/index.ts` imports `MANUAL`. The tests receive the layers as parameters.

## 6-SYSTEM

`61-game` plays the match, `63-sound` chooses who says what and joins the settings to the speaker, and `64-collection` takes care of the player and joins the album in the browser with the one in the sheet.

**Always call the highest layer below that has what you need.** Skipping one causes bugs without any error: `INSTRUMENT.speaker.playSound` would speak even with the voices turned off, and `SYSTEM.sound.playLine` doesn't.

### Example: the code

In `61-game.ts`:

```ts
getTip(matchId) {
  const [match] = this.getMatch([matchId]);
  const [card] = COMPONENT.asset.getCard([match.playerCards[0]]);

  return COMPONENT.asset.getAttribute([
    PROCEDURE.rule.getBestAttribute(
      card,
      COMPONENT.asset.getAttribute(),
      COMPONENT.asset.getCard(),
    ),
  ]);
},
```

## 7-OPERATION

Each method checks its input, then calls `SYSTEM`.

- **Validate where the input is used**, never in a validation procedure.
- **Throw errors with a short lowercase message:** `throw new Error("missing matchIds")`. Add a `cause` with a `code` when the page has its own text for it, as in `cause: { code: "unknown" }`.

### Example: check the input

In `71-play.ts`:

```ts
async getTip(matchId) {
  const [match] = await this.getMatch([matchId]);

  if (!match) {
    throw new Error(`unknown match: ${matchId}`, {
      cause: { code: "unknown" },
    });
  }

  if (PROCEDURE.rule.getChampion(match) != "") {
    throw new Error("the match is over");
  }

  return SYSTEM.game.getTip(matchId);
},
```

### Contribution rules

1. **Ask before creating a slice**, and say why the existing ones don't fit. Changing one needs no permission.
2. **Copy what is already there.** Find the closest method and follow its shape.
3. **Prefer removing to adding.** Don't store what can be worked out from the data.
4. **Keep the code and `README.md` in sync**, in the same change.

## 8-APPLICATION

| Command            | What it does                                                   |
| ------------------ | -------------------------------------------------------------- |
| `npm run 81:dev`   | Serves the page on `http://localhost:8000`. Reload for changes |
| `npm run 81:build` | Builds the game into `8-APPLICATION/81-web/build/index.html`   |
| `npm run 81:test`  | Tests every layer                                              |

- Add `-- -port <n>` to `81:dev` to choose the port. Browsers keep separate data for each port.
- **The build is one file, with everything inside**, including the images and the sound. Double-click it to play, send it alone or put it on any static host. It only needs the internet for the fonts and the sheet.
- The build is minified: the page, the style and the script.
- `81:dev` serves the same file without minifying it, so that it can be read in the browser's tools, and builds it again on each reload.
- `81:build` has the address of the real sheet, in `package.json`. To try a sheet while developing, use a copy: `npm run 81:dev -- -spreadsheet <address>`.
- The page is in `8-APPLICATION/81-web/dev`: `index.html`, `index.css` and `index.js`.
- To use other assets, give another folder with `-assets`. `getFile` puts the `.json` files in the page, with each `.webp`, `.svg` and `.mp3` file in place of its address.
- To add a recording, save it in `environment/assets/audio` with the path that its line has in `lines.json`. A line without its recording is only shown.
- To change an effect or the music, replace its file. Music repeats every `loopDuration` seconds, and its file must go on for 0.4 seconds more, repeating the start, so that nobody hears the cut.
- **An application only translates.** It adds only the checks that `OPERATION` can't make.
- **Every step of a match takes a `signal`** and calls `signal.throwIfAborted()` after waiting, so that everything stops when the player leaves. `execute` ignores that error. Only `speak` and `answer` return `false` instead, because the match doesn't always wait for them.
- **Multiply every wait by the `pace` of the settings**: `1` is the normal speed, `0.5` is twice as fast, and tests use `0`.
- **Use the sizes and shadows at the top of `index.css`.** Each screen size has one block, at the end of the file, so a rule that must win over a shared class names both, as in `.fan.showcase-fan`.

### GitHub Pages

Every push to `main` runs `.github/workflows/81-web.yml`, which tests every layer, builds the page and puts it on GitHub Pages. If a test fails, the page that is already there stays. To publish again without a push, run the workflow `81-web` in the Actions tab.

It needs one setting, only once: in the repo on GitHub, **Settings → Pages → Build and deployment → Source: GitHub Actions**.

- **The published page uses the real sheet**, because it comes from `81:build`.
- The whole file, about 29 MB, loads before the game starts, so keep new images and recordings small.

### The Google Sheet

The steps to create, fix, check and change the sheet are in [environment/spreadsheet](environment/spreadsheet/README.md).

### Example: give it to the player

In `listen`, in `81-web/dev/index.js`, add an action. Its name is the `id` of a button in `index.html`:

```js
tip: async () => {
  const [attribute] = await OPERATION.play.getTip(playedMatchId);

  document.getElementById("hint").textContent =
    `Dica: ${attribute.name}`;
},
```

Then test it in `2-MANUAL/26-application.ts`.

### Before you finish

1. Run `npm run 81:test`. It must end with `All tests passed! :)`.

2. Check the types. Only `TS7016` is expected, for `81-web/dev/index.js`:

   ```sh
   npx -p typescript tsc --noEmit --strict --target esnext --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --resolveJsonModule --skipLibCheck --types node --lib esnext,dom,dom.iterable 8-APPLICATION/index.ts
   ```

3. Format the changed files with `npx prettier --write <file>`, using its default settings.

4. If you changed the page, play a match on a computer and on a phone.
