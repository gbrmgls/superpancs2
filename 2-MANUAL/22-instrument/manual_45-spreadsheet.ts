import http from "node:http";
import type { MODEL } from "../../1-MODEL/index.ts";

const spreadsheet = (
  layer: MODEL["INSTRUMENT"],
): ReturnType<MODEL["MANUAL"]["INSTRUMENT"]>["spreadsheet"] => {
  const unreachableAddress = "http://127.0.0.1:1";
  const player: MODEL["Data"]["Player"] = {
    id: "player",
    email: "bia+feira@feira.com",
    consent: true,
    expiresAt: 0,
  };

  return {
    sendPlayer: async () => {
      const originalContext = layer.memory.getContext();
      let requests: string[] = [];

      const server = http.createServer(async (request, response) => {
        const body = (await request.toArray()).join("");

        requests = [
          ...requests,
          `${request.method} ${request.headers["content-type"]} ${body}`,
        ];
        response.end("ok");
      });

      await new Promise<void>((resolve) =>
        server.listen(0, "127.0.0.1", resolve),
      );

      try {
        const { port }: any = server.address();

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: `http://127.0.0.1:${port}`,
        });

        const sent = await layer.spreadsheet.sendPlayer("Bia", player);
        const sentWithoutConsent = await layer.spreadsheet.sendPlayer("Bia", {
          ...player,
          consent: false,
          expiresAt: 0,
        });
        const sentEmpty = await layer.spreadsheet.sendPlayer("", {
          ...player,
          email: "",
        });

        layer.memory.setContext({ ...originalContext, spreadsheet: "" });

        const sentWithoutAddress = await layer.spreadsheet.sendPlayer(
          "Bia",
          player,
        );

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: unreachableAddress,
        });

        return {
          sendPlayer:
            sent &&
            requests[0] ==
              `POST text/plain;charset=utf-8 ${JSON.stringify({
                nome: "Bia",
                email: player.email,
                consentimento: true,
                origem: "arquivo local",
              })}`,
          skipWithoutConsent: sentWithoutConsent === false,
          skipEmptyPlayer: sentEmpty === false,
          skipWithoutAddress: sentWithoutAddress === false,
          sendOnlyOnce: requests.length == 1,
          surviveNoConnection:
            (await layer.spreadsheet.sendPlayer("Bia", player)) === false,
        };
      } finally {
        layer.memory.setMemory("context", [originalContext]);
        server.close();
      }
    },
    sendSticker: async () => {
      const originalContext = layer.memory.getContext();
      let bodies: string[] = [];

      const server = http.createServer(async (request, response) => {
        bodies = [...bodies, (await request.toArray()).join("")];
        response.end("ok");
      });

      await new Promise<void>((resolve) =>
        server.listen(0, "127.0.0.1", resolve),
      );

      try {
        const { port }: any = server.address();

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: `http://127.0.0.1:${port}`,
        });

        const sent = await layer.spreadsheet.sendSticker(player, ["1", "24"]);
        const sentWithoutConsent = await layer.spreadsheet.sendSticker(
          { ...player, consent: false },
          ["1"],
        );

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: unreachableAddress,
        });

        return {
          sendNumbers:
            sent &&
            bodies.join() ==
              JSON.stringify({
                acao: "album",
                email: player.email,
                ids: [1, 24],
                consentimento: true,
              }),
          skipWithoutConsent: sentWithoutConsent === false,
          surviveNoConnection:
            (await layer.spreadsheet.sendSticker(player, ["1"])) === false,
        };
      } finally {
        layer.memory.setMemory("context", [originalContext]);
        server.close();
      }
    },
    getSticker: async () => {
      const originalContext = layer.memory.getContext();
      let answer = JSON.stringify({ ids: [1, 24, 99, "x"] });
      let paths: string[] = [];

      const server = http.createServer((request, response) => {
        paths = [...paths, `${request.url}`];
        response.end(answer);
      });

      await new Promise<void>((resolve) =>
        server.listen(0, "127.0.0.1", resolve),
      );

      try {
        const { port }: any = server.address();

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: `http://127.0.0.1:${port}/exec`,
        });

        const cardIds = await layer.spreadsheet.getSticker(player);

        answer = "ok";

        const unreadableAnswerError = await layer.spreadsheet
          .getSticker(player)
          .catch((error) => error);

        answer = "{}";

        const otherAnswerError = await layer.spreadsheet
          .getSticker(player)
          .catch((error) => error);
        const missingConsentError = await layer.spreadsheet
          .getSticker({ ...player, consent: false })
          .catch((error) => error);
        const quantityOfRequests = paths.length;

        layer.memory.setContext({
          ...originalContext,
          spreadsheet: unreachableAddress,
        });

        const noConnectionError = await layer.spreadsheet
          .getSticker(player)
          .catch((error) => error);

        return {
          getKnownCards: cardIds.join() == "1,24",
          askForEmail:
            paths[0] == "/exec?acao=album&email=bia%2Bfeira%40feira.com",
          rejectUnreadableAnswer:
            unreadableAnswerError.cause?.code == "unreachable" &&
            otherAnswerError.cause?.code == "unreachable",
          rejectMissingConsent:
            missingConsentError instanceof Error && quantityOfRequests == 3,
          rejectNoConnection: noConnectionError.cause?.code == "unreachable",
        };
      } finally {
        layer.memory.setMemory("context", [originalContext]);
        server.close();
      }
    },
  };
};

export default spreadsheet;
