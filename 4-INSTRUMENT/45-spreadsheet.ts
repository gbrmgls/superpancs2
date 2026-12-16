import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "./index.ts";

const spreadsheet: MODEL["INSTRUMENT"]["spreadsheet"] = {
  async sendPlayer(name, player) {
    const address = INSTRUMENT.memory.getContext().spreadsheet;
    const isEmpty = name == "" && player.email == "";

    if (address == "" || !player.consent || isEmpty) {
      return false;
    }

    const isWebsite =
      typeof location != "undefined" && location.protocol.startsWith("http");

    return fetch(address, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        nome: name,
        email: player.email,
        consentimento: true,
        origem: isWebsite
          ? `${location.origin}${location.pathname}`
          : "arquivo local",
      }),
    }).then(
      () => true,
      () => false,
    );
  },
  async sendSticker(player, cardIds) {
    const address = INSTRUMENT.memory.getContext().spreadsheet;

    if (address == "" || !player.consent || player.email == "") {
      return false;
    }

    return fetch(address, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        acao: "album",
        email: player.email,
        ids: cardIds.map(Number),
        consentimento: true,
      }),
    }).then(
      () => true,
      () => false,
    );
  },
  async getSticker(player) {
    const address = INSTRUMENT.memory.getContext().spreadsheet;

    if (address == "" || !player.consent || player.email == "") {
      throw new Error("the spreadsheet needs an address, consent and an email");
    }

    const answer = await fetch(
      `${address}?acao=album&email=${encodeURIComponent(player.email)}`,
    )
      .then((response) => response.json())
      .catch((error) => {
        throw new Error(`could not read the spreadsheet: ${error.message}`, {
          cause: { code: "unreachable" },
        });
      });

    if (!Array.isArray(answer?.ids)) {
      throw new Error("the spreadsheet did not answer with an album", {
        cause: { code: "unreachable" },
      });
    }

    return INSTRUMENT.memory
      .getMemory("cards", answer.ids.map(String))
      .map(({ id }) => id);
  },
};

export default spreadsheet;
