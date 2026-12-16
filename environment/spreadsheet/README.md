# The Google Sheet

The sheet receives the sign-ups of players who give consent and keeps their albums, so that the same e-mail finds its stickers on any device. The game reaches it through `spreadsheet.gs`, a script that runs inside the sheet.

- [Fix the sheet that already exists](#fix-the-sheet-that-already-exists): start here if it answers **Acesso negado**.
- [Create a new sheet](#create-a-new-sheet)
- [Check that it works](#check-that-it-works)
- [Try a copy while developing](#try-a-copy-while-developing)
- [Change the script](#change-the-script)
- [Take care of the data](#take-care-of-the-data)
- [If something goes wrong](#if-something-goes-wrong)
- [How it works in the code](#how-it-works-in-the-code)

## Fix the sheet that already exists

On 2026-12-15 the address in `package.json` answered **Acesso negado** to visitors who weren't signed in, so no sign-up could reach the sheet.

1. Open the sheet and choose **Extensões → Apps Script**.
2. Choose **Implantar → Gerenciar implantações** and select the deployment whose address is in `81:build`, in `package.json`.
3. Click the pencil to edit it. Set **Executar como** to **Eu** and **Quem pode acessar** to **Qualquer pessoa**.
4. Click **Implantar**. The address stays the same, so the page doesn't need a new build.
5. [Check that it works](#check-that-it-works).

If that deployment isn't in the list, make a new one, from step 4 of the next part.

## Create a new sheet

1. Create a sheet in [sheets.google.com](https://sheets.google.com), such as "SuperPANCs – cadastros". The script creates the tabs.
2. Choose **Extensões → Apps Script**.
3. Delete what is in `Código.gs`, paste all of `spreadsheet.gs` and save.
4. Choose **Implantar → Nova implantação**. In **Selecione o tipo**, choose **App da Web**, then:
   - **Executar como:** Eu
   - **Quem pode acessar:** Qualquer pessoa
5. Click **Implantar** and authorize it. The script only asks for access to this sheet.
6. Copy the **URL do app da Web**, which ends in `/exec`.
7. In `package.json`, put it after `-spreadsheet` in `81:build`, in place of the old one.
8. Run `npm run 81:build` and publish the files of `8-APPLICATION/81-web/build`.

## Check that it works

1. Open `<address>?acao=album&email=x` in a private window. It must show `{"ids":[]}`. This writes nothing.
2. On the published page, sign up with your own e-mail and tick the consent box. A row must appear in the **Cadastros** tab.
3. Win a round and finish the match. Your e-mail must appear in the **Álbuns** tab, with the numbers of the cards.
4. Sign up with the same e-mail in another browser. The album on the home screen must show the same count.
5. Delete your rows from both tabs.

Do this after every change to the sheet. The page can't read the answer to a sign-up, so it never shows that one failed.

## Try a copy while developing

`npm run 81:dev` has no address, so playing on your computer sends nothing. To try the sheet, create another one with the steps above, skip steps 7 and 8, and run:

```sh
npm run 81:dev -- -spreadsheet <address of the copy>
```

Never use the real address here: every sign-up would add a row to the real sheet.

## Change the script

1. Change `spreadsheet.gs` in this folder and paste it into Apps Script, so that both stay the same.
2. Choose **Implantar → Gerenciar implantações**, click the pencil and, in **Versão**, choose **Nova versão**.
3. Click **Implantar**. The address stays the same. A new deployment would have another address.

## Take care of the data

| Tab           | Columns                                       | When it changes                                  |
| ------------- | --------------------------------------------- | ------------------------------------------------ |
| **Cadastros** | Data, Nome, E-mail, Consentimento, Origem     | One more row for each sign-up with consent       |
| **Álbuns**    | E-mail, Figurinhas (`3,10,24`), Atualizado em | One row for each e-mail. Stickers are only added |

- **When somebody asks to leave the list, delete their rows in both tabs** (LGPD).
- To empty an album, delete its row. A browser that still has those stickers sends them again when the player next enters.
- The address is visible in the published page. Anyone who has it can send rows and, knowing an e-mail, see the numbers of its stickers, but never the sign-ups.
- If there is spam, make a new deployment, archive the old one, and build and publish the page with the new address.

## If something goes wrong

| What you see                                                | What to do                                                                                                                          |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Acesso negado** or a login page                           | Set **Quem pode acessar** to **Qualquer pessoa**. If the option is missing, the organization of the account may not allow it        |
| `ok` instead of `{"ids":[]}`                                | If the address you opened has `?acao=album`, the published script is old. Paste the current one and publish a **Nova versão**       |
| `{"ids":[]}` is right, but no sign-up arrives               | Check that the page was built with this address and that the consent box was ticked                                                 |
| Sign-ups arrive, but the album is different in two browsers | Use the same e-mail in both. Stickers won without a connection are sent when the player next enters or at the end of the next match |

## How it works in the code

| Layer         | File             | What it does                                                                                   |
| ------------- | ---------------- | ---------------------------------------------------------------------------------------------- |
| `INSTRUMENT`  | `45-spreadsheet` | `sendPlayer`, `sendSticker` and `getSticker`. Sends nothing without an address or consent      |
| `SYSTEM`      | `64-collection`  | `signUp` sends the player. `syncAlbum` joins both albums and sends what the sheet doesn't have |
| `OPERATION`   | `73-collect`     | Refuses an e-mail that is incomplete or without consent                                        |
| `APPLICATION` | `81-web`         | Has the form, and calls `syncAlbum` when a player enters and after each match                  |

The messages are the same ones the first version of the game sent, with names in Portuguese:

| Message        | What the game sends                                                                          | What the script answers |
| -------------- | -------------------------------------------------------------------------------------------- | ----------------------- |
| Sign-up        | `POST {"nome":"Bia","email":"bia@feira.com","consentimento":true,"origem":"<page address>"}` | `ok`                    |
| Send the album | `POST {"acao":"album","email":"bia@feira.com","ids":[3,10],"consentimento":true}`            | `ok`                    |
| Get the album  | `GET ?acao=album&email=bia@feira.com`                                                        | `{"ids":[3,10]}`        |
