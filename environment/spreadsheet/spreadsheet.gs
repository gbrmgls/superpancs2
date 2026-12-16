/**
 * @OnlyCurrentDoc
 */

const spreadsheet = {
  getSheet(name, header) {
    const file = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = file.getSheetByName(name) || file.insertSheet(name);

    if (sheet.getLastRow() == 0) {
      sheet.appendRow(header);
    }

    return sheet;
  },
  getAlbumSheet() {
    const sheet = this.getSheet("Álbuns", [
      "E-mail",
      "Figurinhas",
      "Atualizado em",
    ]);

    sheet.getRange("B:B").setNumberFormat("@");

    return sheet;
  },
  getAlbumPosition(sheet, email) {
    return sheet
      .getRange(1, 1, sheet.getLastRow(), 1)
      .getValues()
      .findIndex(
        ([rowEmail], position) =>
          position > 0 && this.cleanEmail(rowEmail) == email,
      );
  },
  getAlbum(sheet, position) {
    return position == -1
      ? []
      : this.cleanCards(
          String(sheet.getRange(position + 1, 2).getValue()).split(","),
        );
  },
  savePlayer({ nome, email, consentimento, origem }) {
    const name = this.cleanText(nome, 30);
    const cleanEmail = this.cleanText(email, 120);

    if (consentimento !== true || (name == "" && cleanEmail == "")) {
      return "ignorado";
    }

    if (cleanEmail != "" && !this.isEmail(cleanEmail)) {
      return "email invalido";
    }

    this.getSheet("Cadastros", [
      "Data",
      "Nome",
      "E-mail",
      "Consentimento",
      "Origem",
    ]).appendRow([
      new Date(),
      name,
      cleanEmail,
      "sim",
      this.cleanText(origem, 200),
    ]);

    return "ok";
  },
  saveAlbum({ email, ids, consentimento }) {
    const albumEmail = this.cleanEmail(email);

    if (consentimento !== true || !this.isEmail(albumEmail)) {
      return "ignorado";
    }

    const sheet = this.getAlbumSheet();
    const position = this.getAlbumPosition(sheet, albumEmail);
    const cards = this.cleanCards([
      ...this.getAlbum(sheet, position),
      ...(Array.isArray(ids) ? ids : []),
    ]);
    const row = [this.cleanText(albumEmail, 120), cards.join(","), new Date()];

    if (position == -1) {
      sheet.appendRow(row);
    } else {
      sheet.getRange(position + 1, 1, 1, row.length).setValues([row]);
    }

    return "ok";
  },
  isEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },
  cleanCards(cardIds) {
    const lastCard = 32;

    return cardIds
      .map(Number)
      .filter(
        (cardId, position, allCardIds) =>
          Number.isInteger(cardId) &&
          cardId >= 1 &&
          cardId <= lastCard &&
          allCardIds.indexOf(cardId) == position,
      )
      .sort((first, second) => first - second);
  },
  cleanEmail(email) {
    return String(email || "")
      .trim()
      .toLowerCase()
      .replace(/^'/, "");
  },
  cleanText(text, longestText) {
    const shortText = String(text || "")
      .trim()
      .slice(0, longestText);
    const isFormula = /^[=+\-@]/.test(shortText);

    return isFormula ? `'${shortText}` : shortText;
  },
};

function doGet(request) {
  const { acao, email } = request?.parameter ?? {};

  if (acao != "album") {
    return ContentService.createTextOutput("ok");
  }

  const albumEmail = spreadsheet.cleanEmail(email);
  const sheets = spreadsheet.isEmail(albumEmail)
    ? [spreadsheet.getAlbumSheet()]
    : [];
  const [ids = []] = sheets.map((sheet) =>
    spreadsheet.getAlbum(
      sheet,
      spreadsheet.getAlbumPosition(sheet, albumEmail),
    ),
  );

  return ContentService.createTextOutput(JSON.stringify({ ids })).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function doPost(request) {
  const longestWait = 10000;
  const lock = LockService.getScriptLock();

  lock.waitLock(longestWait);

  try {
    const data = JSON.parse(request.postData.contents);

    return ContentService.createTextOutput(
      data.acao == "album"
        ? spreadsheet.saveAlbum(data)
        : spreadsheet.savePlayer(data),
    );
  } catch (error) {
    return ContentService.createTextOutput("erro");
  } finally {
    lock.releaseLock();
  }
}
