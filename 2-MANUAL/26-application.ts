import { JSDOM } from "jsdom";
import { spawn } from "node:child_process";
import fs from "node:fs";
import type { MODEL } from "../1-MODEL/index.ts";

const APPLICATION: MODEL["MANUAL"]["APPLICATION"] = {
  web: (layer, { PROCEDURE, INSTRUMENT, COMPONENT, SYSTEM, OPERATION }) => ({
    execute: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const error = document.getElementById("error") as HTMLElement;

      const result = await layer.execute(document, () => "done");
      const isQuietOnSuccess = error.hidden;
      const failedResult = await layer.execute(document, () => {
        throw new Error("unknown match: 1", { cause: { code: "unknown" } });
      });
      const errorText = error.textContent;

      await layer.execute(document, () => {
        throw new Error("full");
      });

      const otherErrorText = error.textContent;

      const leavingResult = await layer.execute(document, () =>
        AbortSignal.abort().throwIfAborted(),
      );
      const isQuietWhenLeaving = error.hidden;

      await layer.execute(document, () => {
        throw new Error("full");
      });
      await layer.execute(document, () => "done");

      return {
        returnResult: result == "done" && isQuietOnSuccess,
        showErrorInPortuguese:
          failedResult === false &&
          `${errorText}`.includes("Esta partida não existe mais"),
        showUnexpectedError: `${otherErrorText}`.includes("full"),
        clearPreviousError: error.hidden,
        stayQuietWhenLeaving: leavingResult === false && isQuietWhenLeaving,
      };
    },
    createElement: async () => {
      const { document } = new JSDOM().window;
      const name = document.createElement("b");
      const button = layer.createElement(
        document,
        "button",
        { className: "button", hidden: true },
        [name, "Jogar"],
      );

      return {
        createElement:
          button.tagName == "BUTTON" &&
          button.className == "button" &&
          button.hidden,
        appendChildren:
          button.firstChild == name && button.textContent == "Jogar",
      };
    },
    restartAnimation: async () => {
      const { document } = new JSDOM().window;
      const element = layer.createElement(document, "b", {
        className: "score changed",
      });

      layer.restartAnimation(element, "changed");

      return { restartAnimation: element.className == "score changed" };
    },
    isTouch: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const touchOptions = {
        ...pageOptions,
        beforeParse: (window: any) => {
          pageOptions.beforeParse(window);
          window.matchMedia = () => ({ matches: false });
        },
      };

      return {
        recognizeTouch: layer.isTouch(
          new JSDOM(html, touchOptions).window.document,
        ),
        recognizeMouse: !layer.isTouch(
          new JSDOM(html, pageOptions).window.document,
        ),
      };
    },
    isSideBySide: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const rivalSlot = document.getElementById("rival-slot") as HTMLElement;
      const playerSlot = document.getElementById("player-slot") as HTMLElement;

      playerSlot.getBoundingClientRect = () => ({ right: 100 }) as any;
      rivalSlot.getBoundingClientRect = () => ({ left: 200 }) as any;

      const isSideBySide = layer.isSideBySide(document);

      rivalSlot.getBoundingClientRect = () => ({ left: 0 }) as any;

      return {
        recognizeSideBySide: isSideBySide,
        recognizeStacked: !layer.isSideBySide(document),
      };
    },
    showScreen: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;

      try {
        layer.showScreen(document, "match");

        const visibleScreens = [
          ...document.querySelectorAll<HTMLElement>(".screen"),
        ].filter(({ hidden }) => !hidden);
        const floatingSound = document.querySelector(
          ".floating-sound",
        ) as HTMLElement;
        const isSoundHidden = floatingSound.hidden;

        layer.showScreen(document, "home");

        const unknownScreenError = await Promise.resolve()
          .then(() => layer.showScreen(document, "shop"))
          .catch((error) => error);

        return {
          showOnlyGivenScreen:
            visibleScreens.map(({ id }) => id).join() == "match",
          hideFloatingSoundDuringMatch: isSoundHidden && !floatingSound.hidden,
          rejectUnknownScreen: unknownScreenError instanceof Error,
        };
      } finally {
        INSTRUMENT.memory.setMemory("music", []);
      }
    },
    renderCard: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const [superCard] = COMPONENT.asset.getCard(["24"]);
      const [pancCard] = COMPONENT.asset
        .getCard()
        .filter((card) => card.type == "panc" && !card.super);

      const superElement = layer.renderCard(document, superCard, "button");
      const pancElement = layer.renderCard(document, pancCard);
      const attributes = [
        ...superElement.querySelectorAll<HTMLButtonElement>(".attribute"),
      ];

      return {
        showName:
          superElement.querySelector(".name")?.textContent == "Ora-pro-nóbis",
        showAttributesInOrder:
          attributes.map(({ dataset }) => dataset.attribute).join() ==
          "protein,carbohydrate,fiber,calories",
        describeAttributes: attributes.every(
          (button) =>
            button.disabled &&
            `${button.ariaLabel ?? button.getAttribute("aria-label")}`.includes(
              ": ",
            ),
        ),
        useTextByDefault:
          pancElement.querySelector(".attribute")?.tagName == "SPAN",
        markPanc:
          pancElement.querySelector(".badge") !== null &&
          pancElement.querySelector(".super-badge") === null,
        markSuperCard:
          superElement.classList.contains("super") &&
          superElement.querySelector(".super-badge") !== null,
      };
    },
    renderFan: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;

      layer.renderFan(document, "home-fan", ["1"]);

      const fan = layer.renderFan(document, "home-fan", ["10", "24"]);

      return {
        replaceCards:
          fan.querySelectorAll(".fan-card").length == 2 &&
          `${fan.textContent}`.includes("Ora-pro-nóbis"),
      };
    },
    renderTableCard: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const [strongCard, ...weakerCards] = COMPONENT.asset
        .getCard()
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const weakCard = weakerCards[weakerCards.length - 1];
      const { document } = new JSDOM(html, pageOptions).window;

      const playerElement = layer.renderTableCard(
        document,
        strongCard,
        "player",
      );
      const rivalElement = layer.renderTableCard(document, weakCard, "rival");

      return {
        startFaceDown:
          playerElement.classList.contains("face-down") &&
          playerElement.querySelector(".front")?.getAttribute("aria-hidden") ==
            "true",
        rememberCard: playerElement.dataset.card == strongCard.id,
        letOnlyPlayerChoose:
          playerElement.querySelectorAll("button").length == 4 &&
          rivalElement.querySelectorAll("button").length == 0,
      };
    },
    renderPile: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;

      const pile = layer.renderPile(document, "player", 16);
      const shadow = pile.style.getPropertyValue("--pile-shadow");
      const count = pile.querySelector(".pile-count")?.textContent;

      layer.renderPile(document, "player", 0);

      const isEmptied = pile.classList.contains("empty");

      layer.renderPile(document, "basket", 2);

      const basketCount = document.getElementById(
        "basket-count",
      ) as HTMLElement;
      const isBasketShown = !basketCount.hidden;

      layer.renderPile(document, "basket", 0);

      return {
        showQuantity: count == "16",
        thickenWithQuantity: shadow.split("px 0 ").length == 8,
        markEmptyPile: isEmptied,
        showBasketOnlyWithCards: isBasketShown && basketCount.hidden,
      };
    },
    renderScoreboard: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const roundNumber = document.getElementById("round-number");

      layer.renderScoreboard(document, match);

      const quickRound = roundNumber?.textContent;

      layer.renderScoreboard(document, { ...match, mode: "classic" });

      const classicRound = roundNumber?.textContent;

      layer.renderScoreboard(document, {
        ...match,
        rounds: Array(20).fill(round),
      });

      return {
        showCards:
          document.getElementById("player-score")?.textContent == "4" &&
          document.getElementById("rival-score")?.textContent == "1",
        showRound: quickRound == "2/20" && classicRound == "2",
        stopAtLastRound: roundNumber?.textContent == "20/20",
      };
    },
    renderTable: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document } = new JSDOM(html, pageOptions).window;

      await layer.renderTable(document, {
        ...match,
        rivalId: "dona-cida",
        basket: ["7", "8"],
      });

      const basketCards = [
        ...document.querySelectorAll<HTMLElement>("#card-layer .card"),
      ];

      await layer.renderTable(document, match);

      return {
        showRival:
          document.getElementById("rival-name")?.textContent ==
          COMPONENT.asset.getRival(["seu-ze"])[0].name,
        resumeBasket:
          basketCards.map(({ dataset }) => dataset.card).join() == "7,8" &&
          basketCards.every(({ dataset }) => dataset.place == "basket"),
        removeOldCards:
          document.querySelectorAll("#card-layer .card").length == 0,
        hideReveal: Boolean(document.getElementById("reveal")?.hidden),
      };
    },
    renderTurn: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const touchOptions = {
        ...pageOptions,
        beforeParse: (window: any) => {
          pageOptions.beforeParse(window);
          window.matchMedia = () => ({ matches: false });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const touchDocument = new JSDOM(html, touchOptions).window.document;

      const hintText = layer.renderTurn(document, match).textContent;
      const touchHintText = layer.renderTurn(touchDocument, match).textContent;
      const isPlayerTurn = document
        .getElementById("scoreboard")
        ?.classList.contains("player-turn");
      const rivalHintText = layer.renderTurn(document, {
        ...match,
        turn: "rival",
      }).textContent;

      return {
        inviteToChoose: hintText == "Sua vez: escolha um atributo",
        inviteToZoomOnTouch: touchHintText == "Sua vez: toque na sua carta",
        explainRivalTurn: `${rivalHintText}`.includes("só ele escolhe"),
        markTurn:
          isPlayerTurn === true &&
          document
            .getElementById("scoreboard")
            ?.classList.contains("rival-turn") === true,
        announceRound:
          `${document.getElementById("announcement")?.textContent}`.startsWith(
            "Rodada 2 de 20.",
          ),
      };
    },
    getPosition: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const board = document.getElementById("board") as HTMLElement;
      const slot = document.getElementById("player-slot") as HTMLElement;
      const pile = document.getElementById("player-pile") as HTMLElement;

      board.getBoundingClientRect = () =>
        ({ left: 10, top: 20, right: 810, width: 800, height: 600 }) as any;
      slot.getBoundingClientRect = () =>
        ({ left: 110, top: 120, right: 210, width: 100, height: 166.8 }) as any;
      pile.getBoundingClientRect = () =>
        ({ left: 15, top: 20, right: 65, width: 50, height: 83.4 }) as any;

      const slotPosition = layer.getPosition(document, "player-slot");
      const pilePosition = layer.getPosition(document, "player-pile");

      return {
        placeInSlot:
          slotPosition.startsWith("translate(100px, ") &&
          slotPosition.endsWith("rotate(0deg) scale(1)"),
        shrinkToPile:
          pilePosition.startsWith("translate(-20px, ") &&
          pilePosition.endsWith("scale(0.5)"),
        keepBasketCardsCrookedTheSameWay:
          layer.getPosition(document, "basket", "7") ==
            layer.getPosition(document, "basket", "7") &&
          layer.getPosition(document, "basket", "7") !=
            layer.getPosition(document, "basket", "8"),
        growInCenter: layer
          .getPosition(document, "center")
          .endsWith("scale(1.25)"),
      };
    },
    moveCard: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const [strongCard] = COMPONENT.asset
        .getCard()
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const { document } = new JSDOM(html, pageOptions).window;
      const card = layer.renderTableCard(document, strongCard, "player");

      document.getElementById("card-layer")?.append(card);
      await layer.moveCard(document, card, "player-slot", { turn: "front" });

      const isFaceUp = !card.classList.contains("face-down");
      const isReadable =
        card.querySelector(".front")?.getAttribute("aria-hidden") == "false";

      await layer.moveCard(document, card, "player-pile", {});

      const keepsSide = !card.classList.contains("face-down");

      await layer.moveCard(document, card, "player-pile", { turn: "back" });

      return {
        moveCard: card.dataset.place == "player-pile",
        turnCard:
          isFaceUp && isReadable && card.classList.contains("face-down"),
        keepSideByDefault: keepsSide,
        landCard: !["flying", "lifted", "turning"].some((state) =>
          card.classList.contains(state),
        ),
      };
    },
    dealRound: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const leaving = new AbortController();

      await layer.renderTable(document, match);

      const dealt = await layer.dealRound(document, match, leaving.signal);
      const [playerCard, rivalCard] = [
        ...document.querySelectorAll<HTMLElement>("#card-layer .card"),
      ];

      leaving.abort();

      const leavingError: any = await layer
        .dealRound(document, match, leaving.signal)
        .catch((error) => error);

      return {
        dealFirstCards:
          dealt &&
          playerCard.dataset.card == match.playerCards[0] &&
          rivalCard.dataset.card == match.rivalCards[0],
        showOnlyPlayerCard:
          !playerCard.classList.contains("face-down") &&
          rivalCard.classList.contains("face-down"),
        takeCardsFromPiles:
          document.querySelector("#player-pile .pile-count")?.textContent ==
          "3",
        stopWhenLeaving: leavingError.name == "AbortError",
      };
    },
    chooseAttribute: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const playing = new AbortController();
      const leaving = new AbortController();

      await layer.renderTable(document, match);
      await layer.dealRound(document, match, playing.signal);

      const button = document.querySelector(
        '.card[data-place="player-slot"] [data-attribute="fiber"]',
      ) as HTMLButtonElement;
      const choice = layer.chooseAttribute(document, playing.signal);
      const isEnabled = !button.disabled;

      button.querySelector("b")?.click();

      const attributeId = await choice;
      const isDisabled = button.disabled;
      const abandonedChoice = layer
        .chooseAttribute(document, leaving.signal)
        .catch((error) => error);

      leaving.abort();

      const leavingError: any = await abandonedChoice;

      return {
        chooseAttribute: isEnabled && attributeId == "fiber",
        disableAfterChoice: isDisabled,
        chooseNothingWhenLeaving: leavingError.name == "AbortError",
      };
    },
    turnRivalCard: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const [strongCard] = COMPONENT.asset
        .getCard()
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const { signal } = new AbortController();
      const startedMatch = {
        ...match,
        playerCards: ["24", "3"],
        rivalCards: [strongCard.id, "5"],
      };

      await layer.renderTable(document, startedMatch);
      await layer.dealRound(document, startedMatch, signal);
      await layer.turnRivalCard(
        document,
        PROCEDURE.rule.playRound(
          startedMatch,
          "protein",
          COMPONENT.asset.getCard(),
        ),
        signal,
      );

      const [playerCard, rivalCard] = [
        ...document.querySelectorAll<HTMLElement>("#card-layer .card"),
      ];

      return {
        showRivalCard: !rivalCard.classList.contains("face-down"),
        highlightAttribute: [playerCard, rivalCard].every(
          (card) =>
            card.querySelector<HTMLElement>(".chosen")?.dataset.attribute ==
            "protein",
        ),
        markResult:
          playerCard.classList.contains("win") &&
          rivalCard.classList.contains("loss"),
        markSuperWin: playerCard.classList.contains("super-win"),
        announceResult:
          `${document.getElementById("announcement")?.textContent}`.startsWith(
            "Você venceu a rodada.",
          ),
      };
    },
    enterSuper: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const [strongCard] = COMPONENT.asset
        .getCard()
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const leaving = new AbortController();
      const card = layer.renderTableCard(document, strongCard, "player");

      card.classList.add("super-win");
      card.dataset.place = "player-slot";
      document.getElementById("card-layer")?.append(card);

      const entered = await layer.enterSuper(document, leaving.signal);

      const isInSlot = card.dataset.place == "player-slot";
      const isBackdropHidden =
        document.getElementById("super-backdrop")?.hidden;
      const isHighlighted = card.classList.contains("highlighted");
      const isBoardActive = document
        .getElementById("board")
        ?.classList.contains("super-active");

      leaving.abort();

      const leavingError: any = await layer
        .enterSuper(document, leaving.signal)
        .catch((error) => error);

      return {
        returnCardToSlot: entered && isInSlot,
        clearStage:
          isBackdropHidden === true && !isHighlighted && !isBoardActive,
        stopWhenLeaving: leavingError.name == "AbortError",
      };
    },
    renderReveal: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const [strongCard, ...weakerCards] = COMPONENT.asset
        .getCard()
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const weakCard = weakerCards[weakerCards.length - 1];
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const { signal } = new AbortController();
      const startedMatch = {
        ...match,
        playerCards: [strongCard.id, "3"],
        rivalCards: [weakCard.id, "5"],
        basket: ["7", "8"],
      };
      const wonMatch = PROCEDURE.rule.playRound(
        startedMatch,
        "protein",
        COMPONENT.asset.getCard(),
      );
      const nextRound = document.getElementById(
        "next-round",
      ) as HTMLButtonElement;
      const mascot = document.getElementById("mascot") as HTMLImageElement;

      await layer.renderTable(document, startedMatch);
      await layer.dealRound(document, startedMatch, signal);
      await layer.renderReveal(document, wonMatch, signal);

      const title = document.getElementById("reveal-title")?.textContent;
      const difference = document.getElementById("difference")?.textContent;
      const isMascotShown =
        !mascot.hidden && mascot.src.endsWith(`/${strongCard.id}.webp`);
      const nextText = nextRound.textContent;
      const winnerBar = document.querySelector<HTMLElement>(
        "#player-side .bar i",
      )?.style.width;

      await layer.renderReveal(
        document,
        {
          ...wonMatch,
          rivalCards: [],
          rounds: [{ ...wonMatch.rounds[1], winner: "draw", wonCards: [] }],
        },
        signal,
      );

      return {
        showResult: title == "Você leva!" && winnerBar == "100%",
        showBasketCards: `${difference}`.includes("+2"),
        showWinnersMascot: isMascotShown,
        waitForBroadcast: nextRound.disabled,
        announceLastRound:
          nextText == "Próxima rodada" &&
          nextRound.textContent == "Ver resultado",
        showDraw:
          document.getElementById("reveal-title")?.textContent == "Empatou!" &&
          mascot.hidden,
      };
    },
    arrangeReveal: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const playerSlot = document.getElementById("player-slot") as HTMLElement;
      const rivalSlot = document.getElementById("rival-slot") as HTMLElement;

      playerSlot.getBoundingClientRect = () =>
        ({ left: 0, right: 100, top: 0, bottom: 200 }) as any;
      rivalSlot.getBoundingClientRect = () =>
        ({ left: 300, right: 400, top: 0, bottom: 200 }) as any;

      const reveal = layer.arrangeReveal(document);

      return {
        placeBetweenCards:
          reveal.style.left == "200px" && reveal.style.top == "100px",
      };
    },
    arrangeTable: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const [strongCard] = COMPONENT.asset
        .getCard()
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const { document } = new JSDOM(html, pageOptions).window;
      const card = layer.renderTableCard(document, strongCard, "player");

      card.dataset.place = "player-slot";
      document.getElementById("card-layer")?.append(card);

      const arranged = layer.arrangeTable(document);
      const position = card.style.transform;

      card.classList.add("flying");

      return {
        arrangeTable: arranged && position.startsWith("translate("),
        waitForFlyingCards: !layer.arrangeTable(document),
      };
    },
    collectRound: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const [strongCard, ...weakerCards] = COMPONENT.asset
        .getCard()
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const weakCard = weakerCards[weakerCards.length - 1];
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const { signal } = new AbortController();
      const startedMatch = {
        ...match,
        playerCards: [strongCard.id, "3"],
        rivalCards: [weakCard.id, "5"],
        basket: ["7", "8"],
      };
      const wonMatch = PROCEDURE.rule.playRound(
        startedMatch,
        "protein",
        COMPONENT.asset.getCard(),
      );
      const [lastRound] = wonMatch.rounds.slice(-1);
      const drawnMatch = {
        ...wonMatch,
        basket: ["7", "8", strongCard.id, weakCard.id],
        rounds: [{ ...lastRound, winner: "draw" as const, wonCards: [] }],
      };

      await layer.renderTable(document, startedMatch);
      await layer.dealRound(document, startedMatch, signal);
      await layer.collectRound(document, wonMatch, signal);

      const cardsAfterWin = document.querySelectorAll("#card-layer .card");
      const playerCount = document.querySelector(
        "#player-pile .pile-count",
      )?.textContent;

      await layer.renderTable(document, startedMatch);
      await layer.dealRound(document, startedMatch, signal);
      await layer.collectRound(document, drawnMatch, signal);

      return {
        giveCardsToWinner: cardsAfterWin.length == 0 && playerCount == "5",
        keepDrawnCardsInBasket:
          document.querySelectorAll(
            '#card-layer .card.face-down[data-place="basket"]',
          ).length == 4 &&
          document.getElementById("basket-count")?.textContent == "4",
      };
    },
    renderLine: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const line: MODEL["Data"]["Line"] = {
        id: "l1",
        speaker: "ticker",
        event: "draw",
        group: "general",
        text: "Empatou!",
        audio: "",
      };

      layer.renderLine(document, line);
      layer.renderLine(document, { ...line, speaker: "commentator" });
      layer.renderLine(document, { ...line, speaker: "dona-cida" });

      return {
        showTicker:
          document.getElementById("ticker-text")?.textContent == line.text &&
          !document.getElementById("ticker")?.hidden,
        showAnnouncer:
          document.getElementById("radio-speaker")?.textContent ==
            "Tião da Xepa" &&
          document.querySelector(".announcer.visible.commentator") !== null &&
          document.querySelector(".announcer.visible.narrator") === null,
        showRivalBalloon:
          document.getElementById("rival-balloon")?.textContent == line.text,
      };
    },
    hideRadio: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;

      layer.renderLine(document, {
        ...COMPONENT.asset.getLine("narrator", "draw")[0],
      });

      return {
        hideRadio:
          layer.hideRadio(document).hidden &&
          document.querySelector(".announcer.visible") === null,
      };
    },
    speak: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const leaving = new AbortController();
      const originalSetting = COMPONENT.setting.getSetting();
      const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
      const startedMatch = SYSTEM.game.startMatch("quick", "seu-ze");

      try {
        const spoken = await layer.speak(
          document,
          startedMatch,
          "before",
          leaving.signal,
        );
        const ticker = document.getElementById("ticker") as HTMLElement;
        const tickerText =
          document.getElementById("ticker-text")?.textContent ?? "";
        const playedMatch = SYSTEM.game.playRound(startedMatch.id, "protein");
        const quiet = await layer.speak(
          document,
          playedMatch,
          "before",
          leaving.signal,
        );

        leaving.abort();

        return {
          speakBeforeFirstRound: spoken && tickerText != "",
          clearBeforeDealing:
            ticker.hidden &&
            Boolean(document.getElementById("radio-balloon")?.hidden),
          stayQuietBeforeOtherRounds: quiet === false,
          stopWhenLeaving: !(await layer.speak(
            document,
            playedMatch,
            "after",
            leaving.signal,
          )),
        };
      } finally {
        SYSTEM.game.deleteMatch([startedMatch.id]);
        COMPONENT.setting.updateSetting(originalSetting);
        INSTRUMENT.memory.setMemory("pickedLines", originalLines);
      }
    },
    answer: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const leaving = new AbortController();
      const originalSetting = COMPONENT.setting.getSetting();
      const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
      const startedMatch = SYSTEM.game.startMatch("quick", "dona-cida");
      const rivalMatch = { ...startedMatch, turn: "rival" as const };
      const balloon = document.getElementById("rival-balloon") as HTMLElement;
      const portrait = document.getElementById(
        "rival-portrait",
      ) as HTMLImageElement;

      try {
        COMPONENT.match.updateMatch([rivalMatch]);

        const answered = await layer.answer(
          document,
          rivalMatch,
          "before",
          leaving.signal,
        );

        leaving.abort();

        return {
          thinkAloud: answered && balloon.textContent != "" && !balloon.hidden,
          changeExpression: portrait.src.endsWith("/dona-cida-thinking.svg"),
          stopWhenLeaving: !(await layer.answer(
            document,
            rivalMatch,
            "before",
            leaving.signal,
          )),
        };
      } finally {
        SYSTEM.game.deleteMatch([startedMatch.id]);
        COMPONENT.setting.updateSetting(originalSetting);
        INSTRUMENT.memory.setMemory("pickedLines", originalLines);
      }
    },
    waitNext: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document, AbortController, Event } = new JSDOM(html, pageOptions)
        .window;
      const { signal } = new AbortController();
      const originalSetting = COMPONENT.setting.getSetting();
      const board = document.getElementById("board") as HTMLElement;
      const nextRound = document.getElementById(
        "next-round",
      ) as HTMLButtonElement;
      const zoom = document.getElementById("zoom") as HTMLElement;
      const finishedMatch = { ...match, rivalCards: [] };
      let steps: string[] = [];

      try {
        COMPONENT.setting.updateSetting({
          ...originalSetting,
          autoplay: true,
        });

        const advancedAlone = await layer.waitNext(
          document,
          match,
          Promise.resolve(true),
          signal,
        );

        zoom.hidden = false;

        const waitWithZoom = layer
          .waitNext(document, match, Promise.resolve(true), signal)
          .then(() => {
            steps = [...steps, "zoom"];
          });

        await INSTRUMENT.timer.wait(40);

        const stepsDuringZoom = steps.length;

        zoom.hidden = true;
        board.dispatchEvent(new Event("countdown"));
        await waitWithZoom;

        const waitForResult = layer
          .waitNext(document, finishedMatch, Promise.resolve(true), signal)
          .then(() => {
            steps = [...steps, "result"];
          });

        await INSTRUMENT.timer.wait(40);

        const stepsBeforeClick = steps.length;

        nextRound.click();
        await waitForResult;

        return {
          advanceAlone: advancedAlone,
          waitForZoom: stepsDuringZoom == 0 && steps.includes("zoom"),
          waitForClickOnLastRound:
            stepsBeforeClick == 1 && steps.includes("result"),
        };
      } finally {
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    renderEnding: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const originalSetting = COMPONENT.setting.getSetting();
      const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
      const startedMatch = SYSTEM.game.startMatch("quick", "seu-ze");
      const result = document.getElementById("ending-result") as HTMLElement;

      try {
        const [wonMatch] = COMPONENT.match.updateMatch([
          { ...match, id: startedMatch.id, rivalCards: [] },
        ]);

        await layer.renderEnding(document, wonMatch);

        const wonClass = result.className;
        const wonTitle = document.getElementById("ending-title")?.textContent;
        const starText = document.getElementById("star-text")?.textContent;
        const [drawnMatch] = COMPONENT.match.updateMatch([
          {
            ...match,
            id: startedMatch.id,
            playerCards: ["1"],
            basket: ["7", "8"],
            rounds: Array(20).fill({ ...round, winner: "draw", wonCards: [] }),
          },
        ]);

        await layer.renderEnding(document, drawnMatch);

        return {
          showVictory: wonTitle == "Vitória!" && wonClass == "ending win",
          showStarCard: `${starText}`.includes("venceu 1 rodada"),
          showDraw:
            document.getElementById("ending-title")?.textContent == "Empate!" &&
            Boolean(document.getElementById("star-card")?.hidden),
          explainBasket:
            `${document.getElementById("ending-text")?.textContent}`.includes(
              "2 cartas ficaram na cesta",
            ),
        };
      } finally {
        SYSTEM.game.deleteMatch([startedMatch.id]);
        COMPONENT.setting.updateSetting(originalSetting);
        INSTRUMENT.memory.setMemory("pickedLines", originalLines);
      }
    },
    playMatch: async () => {
      const waitTime = 4000;
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const [strongCard, ...weakerCards] = COMPONENT.asset
        .getCard()
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const weakCard = weakerCards[weakerCards.length - 1];
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const { signal } = new AbortController();
      const leaving = new AbortController();
      const originalSetting = COMPONENT.setting.getSetting();
      const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
      const startedMatch = SYSTEM.game.startMatch("quick", "dona-cida");
      const ending = document.getElementById("ending") as HTMLElement;
      const nextRound = document.getElementById(
        "next-round",
      ) as HTMLButtonElement;

      try {
        COMPONENT.setting.updateSetting({
          ...originalSetting,
          autoplay: true,
        });
        COMPONENT.match.updateMatch([
          {
            ...startedMatch,
            turn: "rival",
            playerCards: [strongCard.id, strongCard.id],
            rivalCards: [weakCard.id, weakCard.id],
            rounds: [round],
          },
        ]);

        const [shortMatch] = SYSTEM.game.getMatch([startedMatch.id]);

        await layer.renderTable(document, shortMatch);

        const playing = layer.playMatch(document, shortMatch, signal);

        await INSTRUMENT.timer.wait(
          waitTime,
          () =>
            document.querySelector(".card.choosing") !== null ||
            nextRound.textContent == "Ver resultado",
        );
        document
          .querySelector<HTMLElement>(
            '.card.choosing [data-attribute="protein"]',
          )
          ?.click();
        await INSTRUMENT.timer.wait(
          waitTime,
          () => nextRound.textContent == "Ver resultado" && !nextRound.disabled,
        );
        nextRound.click();

        const played = await playing;
        const [finishedMatch] = SYSTEM.game.getMatch([startedMatch.id]);

        leaving.abort();

        const unknownMatchError: any = await layer
          .playMatch(document, { ...match, rounds: [] }, signal)
          .catch((error) => error);
        const leavingError: any = await layer
          .playMatch(document, startedMatch, leaving.signal)
          .catch((error) => error);

        return {
          playUntilEnd:
            played &&
            !ending.hidden &&
            PROCEDURE.rule.getChampion(finishedMatch) != "",
          stopWhenLeaving: leavingError.name == "AbortError",
          rejectUnknownMatch: unknownMatchError.cause?.code == "unknown",
        };
      } finally {
        SYSTEM.game.deleteMatch([startedMatch.id]);
        INSTRUMENT.memory.setMemory("music", []);
        COMPONENT.setting.updateSetting(originalSetting);
        INSTRUMENT.memory.setMemory("pickedLines", originalLines);
      }
    },
    openMatch: async () => {
      const waitTime = 4000;
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document, AbortController } = new JSDOM(html, pageOptions).window;
      const leaving = new AbortController();
      const originalSetting = COMPONENT.setting.getSetting();
      const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
      const startedMatch = SYSTEM.game.startMatch("quick", "seu-ze");
      const screen = document.getElementById("match") as HTMLElement;

      try {
        const playing = layer
          .openMatch(document, startedMatch, leaving.signal)
          .catch((error) => error);
        const isDealt = await INSTRUMENT.timer.wait(
          waitTime,
          () => document.querySelector(".card.choosing") !== null,
        );

        leaving.abort();

        const leavingError: any = await playing;

        return {
          openMatch: isDealt && !screen.hidden,
          stopWhenLeaving: leavingError.name == "AbortError",
        };
      } finally {
        SYSTEM.game.deleteMatch([startedMatch.id]);
        INSTRUMENT.memory.setMemory("music", []);
        COMPONENT.setting.updateSetting(originalSetting);
        INSTRUMENT.memory.setMemory("pickedLines", originalLines);
      }
    },
    getZoomPosition: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const touchOptions = {
        ...pageOptions,
        beforeParse: (window: any) => {
          pageOptions.beforeParse(window);
          window.matchMedia = () => ({ matches: false });
        },
      };
      const [strongCard] = COMPONENT.asset
        .getCard()
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const { document } = new JSDOM(html, touchOptions).window;
      const zoom = document.getElementById("zoom") as HTMLElement;
      const zoomCard = document.getElementById("zoom-card") as HTMLElement;
      const card = layer.renderTableCard(document, strongCard, "player");
      const front = card.querySelector(".front") as HTMLElement;

      zoom.dataset.side = "player";

      const positionWithoutCard = layer.getZoomPosition(document);

      card.dataset.place = "player-slot";
      document.getElementById("card-layer")?.append(card);
      front.getBoundingClientRect = () =>
        ({ left: 0, top: 0, width: 100, height: 160 }) as any;
      zoomCard.getBoundingClientRect = () =>
        ({ left: 100, top: 100, width: 200, height: 320 }) as any;

      return {
        startFromTableCard:
          layer.getZoomPosition(document) ==
          "translate(-150px, -180px) scale(0.5)",
        getNothingWithoutCard: positionWithoutCard == "",
      };
    },
    openZoom: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const touchOptions = {
        ...pageOptions,
        beforeParse: (window: any) => {
          pageOptions.beforeParse(window);
          window.matchMedia = () => ({ matches: false });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document, AbortController } = new JSDOM(html, touchOptions)
        .window;
      const leaving = new AbortController();
      const zoom = document.getElementById("zoom") as HTMLElement;

      const openedWithoutCard = await layer.openZoom(document, match, "player");

      await layer.renderTable(document, match);
      await layer.dealRound(document, match, leaving.signal);

      const choice = layer.chooseAttribute(document, leaving.signal);
      const opened = await layer.openZoom(document, match, "player");
      const buttons = [
        ...zoom.querySelectorAll<HTMLButtonElement>(".attribute"),
      ];
      const hint = document.getElementById("zoom-hint")?.textContent;

      buttons[1].click();

      const attributeId = await choice;

      await layer.closeZoom(document);
      await layer.openZoom(document, { ...match, turn: "rival" }, "player");

      return {
        openZoom: opened && !zoom.hidden,
        chooseInZoom:
          attributeId == "carbohydrate" &&
          hint == "Toque em um atributo para escolher",
        onlyLookOnRivalTurn:
          [...zoom.querySelectorAll<HTMLButtonElement>(".attribute")].every(
            ({ disabled }) => disabled,
          ) &&
          `${document.getElementById("zoom-hint")?.textContent}`.includes(
            "você só olha a carta",
          ),
        returnFalseWithoutCard: openedWithoutCard === false,
      };
    },
    closeZoom: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const touchOptions = {
        ...pageOptions,
        beforeParse: (window: any) => {
          pageOptions.beforeParse(window);
          window.matchMedia = () => ({ matches: false });
        },
      };
      const { document } = new JSDOM(html, touchOptions).window;
      const zoom = document.getElementById("zoom") as HTMLElement;

      const closedWhenHidden = await layer.closeZoom(document);

      zoom.hidden = false;

      return {
        closeZoom: (await layer.closeZoom(document)) && zoom.hidden,
        returnFalseWhenHidden: closedWhenHidden === false,
      };
    },
    renderSetting: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const setting = {
        ...COMPONENT.setting.getSetting(),
        effects: true,
        radio: true,
        musicLevel: 3,
        soundLevel: 1,
      };

      layer.renderSetting(document, setting);

      const panel = layer.renderSetting(document, {
        ...setting,
        radio: false,
      });
      const radioTitle = document.getElementById("toggle-radio")?.title;
      const isSoundOn = document
        .querySelector(".sound-button")
        ?.getAttribute("aria-pressed");
      const litLevels = panel.querySelectorAll(
        '[data-level="musicLevel"] .lit',
      ).length;

      layer.renderSetting(document, {
        ...setting,
        musicLevel: 0,
        soundLevel: 0,
      });

      return {
        renderLevelsOnce:
          panel.querySelectorAll('[data-level="musicLevel"] button').length ==
          6,
        lightUpToLevel: litLevels == 3,
        showRadioOff: radioTitle == "Rádio desligado",
        showMutedSound:
          isSoundOn == "true" &&
          document
            .querySelector(".sound-button")
            ?.getAttribute("aria-pressed") == "false",
      };
    },
    changeSetting: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const originalSetting = COMPONENT.setting.getSetting();

      try {
        const setting = await layer.changeSetting(document, {
          autoplay: !originalSetting.autoplay,
        });

        return {
          changeSetting:
            setting.autoplay == !originalSetting.autoplay &&
            COMPONENT.setting.getSetting().autoplay == setting.autoplay,
          keepOtherOptions: setting.radio == originalSetting.radio,
          showChange:
            document
              .getElementById("toggle-autoplay")
              ?.getAttribute("aria-pressed") == String(setting.autoplay),
        };
      } finally {
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    openSoundPanel: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const button = document.querySelector(".sound-button") as HTMLElement;

      const panel = layer.openSoundPanel(document, button);

      return {
        openSoundPanel: !panel.hidden,
        markButton: button.getAttribute("aria-expanded") == "true",
        stayOnPage: panel.style.left == "10px",
      };
    },
    closeSoundPanel: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const button = document.querySelector(".sound-button") as HTMLElement;
      const panel = layer.openSoundPanel(document, button);

      return {
        closeSoundPanel: layer.closeSoundPanel(document) && panel.hidden,
        unmarkButton: button.getAttribute("aria-expanded") == "false",
        returnFalseWhenClosed: layer.closeSoundPanel(document) === false,
      };
    },
    renderAlbumCount: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const originalPlayer = COMPONENT.player.getPlayer();

      try {
        COMPONENT.player.updatePlayer({
          id: "player",
          email: `${crypto.randomUUID()}@feira.com`,
          consent: true,
          expiresAt: 0,
        });

        const count = (await layer.renderAlbumCount(document)).textContent;

        SYSTEM.collection.signOut();

        return {
          countStickers: count == "0/32",
          explainMissingEmail:
            (await layer.renderAlbumCount(document)).textContent ==
            "sem e-mail",
        };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
      }
    },
    renderHome: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = COMPONENT.player.getPlayer();
      const originalMatches = INSTRUMENT.memory.getMemory("matches");
      const resume = document.getElementById("continue-match") as HTMLElement;
      const signOut = document.getElementById("sign-out") as HTMLElement;

      try {
        INSTRUMENT.memory.setMemory("matches", []);
        COMPONENT.player.updatePlayer({
          id: "",
          email: "",
          consent: false,
          expiresAt: 0,
        });
        COMPONENT.setting.updateSetting({
          ...originalSetting,
          mode: "classic",
          rivalId: "dona-cida",
        });
        await layer.renderHome(document);

        const isResumeHidden = resume.hidden;
        const isSignOutHidden = signOut.hidden;
        const albumCount =
          document.getElementById("home-album-count")?.textContent;
        const choices = [
          ...document.querySelectorAll<HTMLInputElement>("input:checked"),
        ].map(({ value }) => value);

        INSTRUMENT.memory.setMemory("matches", [match]);
        COMPONENT.player.updatePlayer({
          id: "player",
          email: `${crypto.randomUUID()}@feira.com`,
          consent: true,
          expiresAt: 0,
        });
        await layer.renderHome(document);

        return {
          checkLastChoices:
            choices.includes("classic") && choices.includes("dona-cida"),
          offerUnfinishedMatch: isResumeHidden && !resume.hidden,
          offerSignOutToKnownPlayer: isSignOutHidden && !signOut.hidden,
          showAlbumCount:
            albumCount == "sem e-mail" &&
            document.getElementById("home-album-count")?.textContent == "0/32",
        };
      } finally {
        INSTRUMENT.memory.setMemory("matches", originalMatches);
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    renderAlbum: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const originalPlayer = COMPONENT.player.getPlayer();
      const originalAlbums = COMPONENT.album.getAlbum();

      try {
        COMPONENT.player.updatePlayer({
          id: "player",
          email: "",
          consent: false,
          expiresAt: 0,
        });
        await layer.renderAlbum(document);

        const isInviteShown = !document.getElementById("album-without-email")
          ?.hidden;

        COMPONENT.player.updatePlayer({
          id: "player",
          email: `${crypto.randomUUID()}@feira.com`,
          consent: true,
          expiresAt: 0,
        });

        const [album] = SYSTEM.collection.getAlbum();

        COMPONENT.album.updateAlbum([{ ...album, cards: ["24"] }]);

        const stickers = [
          ...(await layer.renderAlbum(document)).querySelectorAll(".sticker"),
        ];

        return {
          showEveryCard: stickers.length == 32,
          showPastedSticker:
            stickers[23].classList.contains("pasted") &&
            `${stickers[23].textContent}`.includes("Ora-pro-nóbis"),
          hideMissingSticker:
            `${stickers[0].textContent}`.includes("???") &&
            !stickers[0].classList.contains("pasted"),
          inviteToSignUp:
            isInviteShown &&
            Boolean(document.getElementById("album-without-email")?.hidden),
          showCount:
            document.getElementById("album-count")?.textContent == "1/32",
        };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
        INSTRUMENT.memory.setMemory("albums", originalAlbums);
        INSTRUMENT.memory.saveMemory();
      }
    },
    renderSticker: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const cards = COMPONENT.asset.getCard(["1", "2", "3", "24"]);
      const albums = [{ id: "0a1b2c3d", cards: ["1", "2", "3", "24"] }];
      const title = document.getElementById("new-sticker-title");
      const text = document.getElementById("new-sticker-text");

      const notice = layer.renderSticker(document, [cards[0]], albums, 1);
      const singleText = `${title?.textContent} ${text?.textContent}`;

      layer.renderSticker(document, cards, albums, 4);

      const severalText = `${title?.textContent} ${text?.textContent}`;

      layer.renderSticker(document, [], albums, 4);

      const isHiddenWithoutNews = notice.hidden;

      layer.renderSticker(document, [], [], 1);

      return {
        showNewSticker:
          singleText.includes("Figurinha nova!") &&
          singleText.includes(`${cards[0].name} entrou`),
        summarizeSeveralStickers:
          severalText.includes("4 figurinhas novas!") &&
          severalText.includes("e mais 2 entraram"),
        hideWithoutNews: isHiddenWithoutNews,
        inviteToSignUp:
          !notice.hidden && `${title?.textContent}`.includes("Sem e-mail"),
      };
    },
    syncAlbum: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const originalPlayer = COMPONENT.player.getPlayer();
      const originalAlbums = COMPONENT.album.getAlbum();
      const originalSpreadsheet = { ...INSTRUMENT.spreadsheet };
      const album = document.getElementById("album") as HTMLElement;

      try {
        Object.assign(INSTRUMENT.spreadsheet, {
          getSticker: async () => ["24"],
        });
        COMPONENT.player.updatePlayer({
          id: "player",
          email: `${crypto.randomUUID()}@feira.com`,
          consent: true,
          expiresAt: 0,
        });
        album.hidden = false;

        const count = await layer.syncAlbum(document);

        return {
          updateCount: count.textContent == "1/32",
          updateOpenAlbum:
            document.querySelectorAll("#album-list .pasted").length == 1,
        };
      } finally {
        Object.assign(INSTRUMENT.spreadsheet, originalSpreadsheet);
        COMPONENT.player.updatePlayer(originalPlayer);
        INSTRUMENT.memory.setMemory("albums", originalAlbums);
        INSTRUMENT.memory.saveMemory();
      }
    },
    openSignUp: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = COMPONENT.player.getPlayer();

      try {
        COMPONENT.setting.updateSetting({
          ...originalSetting,
          name: "Bia",
        });
        COMPONENT.player.updatePlayer({
          id: "player",
          email: "bia@feira.com",
          consent: true,
          expiresAt: 0,
        });

        const consentField = document.getElementById(
          "consent-field",
        ) as HTMLInputElement;

        consentField.checked = true;

        const screen = await layer.openSignUp(document);

        return {
          openSignUp: !screen.hidden,
          askForConsentAgain: !consentField.checked,
          fillKnownName:
            (document.getElementById("name-field") as HTMLInputElement).value ==
            "Bia",
          notFillEmail:
            (document.getElementById("email-field") as HTMLInputElement)
              .value == "",
        };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
        INSTRUMENT.memory.setMemory("music", []);
      }
    },
    enter: async () => {
      const waitTime = 4000;
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const originalPlayer = COMPONENT.player.getPlayer();
      const originalAlbums = COMPONENT.album.getAlbum();
      const originalSpreadsheet = { ...INSTRUMENT.spreadsheet };
      const count = document.getElementById("home-album-count") as HTMLElement;
      let checkedPlayers: string[] = [];

      document.addEventListener("session", () => {
        checkedPlayers = [...checkedPlayers, COMPONENT.player.getPlayer().id];
      });

      try {
        Object.assign(INSTRUMENT.spreadsheet, {
          getSticker: async () => ["24"],
        });
        COMPONENT.player.updatePlayer({
          id: "",
          email: "",
          consent: false,
          expiresAt: 0,
        });

        const visitorScreen = (await layer.enter(document)).id;

        COMPONENT.player.updatePlayer({
          id: "player",
          email: `${crypto.randomUUID()}@feira.com`,
          consent: true,
          expiresAt: 0,
        });

        const playerScreen = (await layer.enter(document)).id;

        return {
          askVisitorToSignUp: visitorScreen == "sign-up",
          openHomeToKnownPlayer: playerScreen == "home",
          startSignOutTimer: checkedPlayers.join() == "player",
          receiveStickers: await INSTRUMENT.timer.wait(
            waitTime,
            () => count.textContent == "1/32",
          ),
        };
      } finally {
        Object.assign(INSTRUMENT.spreadsheet, originalSpreadsheet);
        COMPONENT.player.updatePlayer(originalPlayer);
        INSTRUMENT.memory.setMemory("albums", originalAlbums);
        INSTRUMENT.memory.setMemory("music", []);
        INSTRUMENT.memory.saveMemory();
      }
    },
    renderImages: async () => {
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const { document } = new JSDOM(html, pageOptions).window;
      const [card] = COMPONENT.asset.getCard(["23"]);
      const [rival] = COMPONENT.asset.getRival(["dona-cida"]);

      const images = layer.renderImages(document);
      const addresses = images.map((image) => image.getAttribute("src"));

      return {
        showCards: addresses.includes(card.images.mascot),
        showRivals: addresses.includes(rival.images.neutral),
        fillEveryImage:
          images.length > 0 && addresses.every((address) => Boolean(address)),
        showCardBack: document.documentElement.style
          .getPropertyValue("--card-back")
          .includes(card.images.back),
      };
    },
    listen: async () => {
      const waitTime = 4000;
      const html = fs.readFileSync(
        "./8-APPLICATION/81-web/dev/index.html",
        "utf8",
      );
      const pageOptions = {
        url: "http://localhost",
        beforeParse: (window: any) => {
          window.matchMedia = () => ({ matches: true });
          window.Element.prototype.animate = () => ({
            finished: Promise.resolve(),
            cancel: () => undefined,
          });
        },
      };
      const touchOptions = {
        ...pageOptions,
        beforeParse: (window: any) => {
          pageOptions.beforeParse(window);
          window.matchMedia = () => ({ matches: false });
        },
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4", "1", "2"],
        rivalCards: ["5"],
        basket: [],
        rounds: [round],
      };
      const { document, Event, KeyboardEvent } = new JSDOM(html, touchOptions)
        .window;
      const originalStorage = (globalThis as any).localStorage;
      const originalMemory = structuredClone(INSTRUMENT.memory.memory);
      const screens = Object.fromEntries(
        ["showcase", "sign-up", "home", "match", "album"].map((id) => [
          id,
          document.getElementById(id) as HTMLElement,
        ]),
      );
      const emailField = document.getElementById(
        "email-field",
      ) as HTMLInputElement;
      const form = document.getElementById("sign-up-form") as HTMLFormElement;
      const leaveButton = document.getElementById("leave") as HTMLElement;

      try {
        INSTRUMENT.memory.setMemory("matches", [
          { ...match, id: "finished", rivalCards: [] },
          { ...match, id: "unfinished" },
        ]);
        INSTRUMENT.memory.saveMemory();

        Object.defineProperty(globalThis, "localStorage", {
          get: () => {
            throw new Error("blocked by the browser");
          },
          configurable: true,
        });

        const blockedPage = new JSDOM(html, touchOptions).window.document;
        const listenedWhenBlocked = await layer.listen(blockedPage);
        const blockedText = blockedPage.getElementById("error")?.textContent;
        const blockedMatch = await OPERATION.play.startMatch("quick", "seu-ze");

        await OPERATION.play.deleteMatch([blockedMatch.id]);
        Object.defineProperty(globalThis, "localStorage", {
          value: originalStorage,
          writable: true,
          configurable: true,
        });

        const listened = await layer.listen(document);
        const startsOnShowcase = !screens.showcase.hidden;
        const matchIds = SYSTEM.game.getMatch().map(({ id }) => id);

        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));

        const opensSignUp = await INSTRUMENT.timer.wait(
          waitTime,
          () => !screens["sign-up"].hidden,
        );

        Object.assign(document.getElementById("name-field") as HTMLElement, {
          value: "Bia",
        });
        emailField.value = "bia@feira";
        form.dispatchEvent(new Event("submit", { cancelable: true }));

        const showsSignUpError = await INSTRUMENT.timer.wait(
          waitTime,
          () => !document.getElementById("sign-up-error")?.hidden,
        );

        emailField.value = `${crypto.randomUUID()}@feira.com`;
        form.dispatchEvent(new Event("submit", { cancelable: true }));

        const asksForConsent = await INSTRUMENT.timer.wait(waitTime, () =>
          `${document.getElementById("sign-up-error")?.textContent}`.includes(
            "marque a autorização",
          ),
        );

        document.getElementById("consent-field")?.click();
        form.dispatchEvent(new Event("submit", { cancelable: true }));

        const opensHome = await INSTRUMENT.timer.wait(
          waitTime,
          () => !screens.home.hidden,
        );

        document.getElementById("open-album")?.click();

        const opensAlbum = await INSTRUMENT.timer.wait(
          waitTime,
          () => !screens.album.hidden,
        );

        document.getElementById("continue-match")?.click();

        const resumesMatch = await INSTRUMENT.timer.wait(
          waitTime,
          () => document.querySelector(".card.choosing") !== null,
        );

        document
          .querySelector<HTMLElement>(".card.choosing .front .name")
          ?.click();
        await INSTRUMENT.timer.wait(
          waitTime,
          () => !document.getElementById("zoom")?.hidden,
        );
        document
          .querySelector<HTMLElement>('#zoom-card [data-attribute="fiber"]')
          ?.click();

        const playsFromZoom = await INSTRUMENT.timer.wait(
          waitTime,
          () =>
            SYSTEM.game.getMatch(["unfinished"])[0].rounds[1]?.attributeId ==
            "fiber",
        );

        leaveButton.click();
        await INSTRUMENT.timer.wait(20);

        const asksForConfirmation =
          leaveButton.classList.contains("confirming") && !screens.match.hidden;

        leaveButton.click();

        const leavesMatch = await INSTRUMENT.timer.wait(
          waitTime,
          () => !screens.showcase.hidden,
        );
        const remainingMatches = SYSTEM.game.getMatch().length;

        INSTRUMENT.memory.loadMemory();

        const playerAfterLeaving = COMPONENT.player.getPlayer();
        const nameAfterLeaving = COMPONENT.setting.getSetting().name;

        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));

        const returnsHome = await INSTRUMENT.timer.wait(
          waitTime,
          () => !screens.home.hidden,
        );

        document.getElementById("sign-out")?.click();

        const signsOut = await INSTRUMENT.timer.wait(
          waitTime,
          () => !screens.showcase.hidden,
        );
        const playerAfterSignOut = COMPONENT.player.getPlayer();
        const nameAfterSignOut = COMPONENT.setting.getSetting().name;

        COMPONENT.player.updatePlayer({
          ...playerAfterLeaving,
          expiresAt: INSTRUMENT.timer.getTime() + 1000,
        });
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
        await INSTRUMENT.timer.wait(20);

        const { expiresAt: renewedTime } = COMPONENT.player.getPlayer();

        await layer.enter(document);
        COMPONENT.player.updatePlayer({
          ...playerAfterLeaving,
          expiresAt: INSTRUMENT.timer.getTime() + 50,
        });
        document.dispatchEvent(new Event("session"));
        await INSTRUMENT.timer.wait(20);

        const staysUntilTime = !screens.home.hidden;
        const expires = await INSTRUMENT.timer.wait(
          waitTime,
          () => !screens.showcase.hidden,
        );

        return {
          startOnShowcase: listened && startsOnShowcase,
          playWithBlockedStorage:
            listenedWhenBlocked === false &&
            `${blockedText}`.includes("só nesta visita") &&
            blockedMatch.playerCards.length == 16,
          deleteFinishedMatches: matchIds.join() == "unfinished",
          openSignUpWithAnyKey: opensSignUp,
          showSignUpError: showsSignUpError,
          askForConsent: asksForConsent,
          signUp: opensHome,
          openAlbum: opensAlbum,
          resumeMatch: resumesMatch,
          chooseFromZoom: playsFromZoom,
          confirmBeforeLeaving: asksForConfirmation && leavesMatch,
          forgetLeftMatch: remainingMatches == 0,
          keepPlayerWhenLeaving:
            playerAfterLeaving.email == emailField.value &&
            nameAfterLeaving == "Bia" &&
            returnsHome,
          signOutWhenAsked:
            signsOut &&
            playerAfterSignOut.email == "" &&
            nameAfterSignOut == "",
          renewWhenTouched: renewedTime > INSTRUMENT.timer.getTime() + 60_000,
          signOutAfterTime:
            staysUntilTime &&
            expires &&
            COMPONENT.player.getPlayer().email == "",
          workWithoutErrors: Boolean(document.getElementById("error")?.hidden),
        };
      } finally {
        Object.defineProperty(globalThis, "localStorage", {
          value: originalStorage,
          writable: true,
          configurable: true,
        });
        INSTRUMENT.memory.setMemory("music", []);
        [
          ...["context", "matches", "settings"],
          ...["albums", "players", "pickedLines"],
        ].map((dataType) =>
          INSTRUMENT.memory.setMemory(dataType, originalMemory[dataType] ?? []),
        );
        INSTRUMENT.memory.saveMemory();
        document.dispatchEvent(new Event("session"));
      }
    },
    getAsset: async () => {
      const folder = "./environment/assets";
      const { attributes, cards, rivals, lines, sounds } =
        layer.getAsset(folder);
      const images = [...cards, ...rivals]
        .map((owner) => Object.values(owner.images))
        .reduce((allImages, ownerImages) => [...allImages, ...ownerImages]);

      const unknownFolderError = await Promise.resolve()
        .then(() => layer.getAsset("./missing"))
        .catch((error) => error);
      const missingFolderError = await Promise.resolve()
        .then(() => layer.getAsset(undefined as any))
        .catch((error) => error);

      return {
        getAsset: [attributes, cards, rivals, lines, sounds].every(
          (items) => items.length > 0,
        ),
        haveEveryImage: images.every((image) =>
          fs.existsSync(`${folder}/${image}`),
        ),
        haveEverySound: sounds.every(({ audio }) =>
          fs.existsSync(`${folder}/${audio}`),
        ),
        rejectUnknownFolder: `${unknownFolderError}`.includes("./missing"),
        rejectMissingFolder: missingFolderError instanceof Error,
      };
    },
    getFile: async () => {
      const folder = "./environment/assets";
      const spreadsheet = "http://localhost:1/exec";
      const file = await layer.getFile(folder, spreadsheet);
      const minifiedFile = await layer.getFile(folder, spreadsheet, true);
      const { document } = new JSDOM(file).window;
      const { document: minifiedDocument } = new JSDOM(minifiedFile).window;
      const { cards, rivals, sounds } = layer.getAsset(folder);
      const addresses = [
        ...cards.map(({ images }) => images.front),
        ...rivals.map(({ images }) => images.neutral),
        ...sounds.map(({ audio }) => audio),
      ];

      return {
        bundleGame: file.includes("Ora-pro-n"),
        giveSpreadsheetAddress: file.includes(`"${spreadsheet}"`),
        needNoOtherFile:
          document.querySelectorAll(
            "script[src], link[rel=stylesheet]:not([href^=https])",
          ).length == 0,
        keepWholeScript: document.querySelectorAll("script").length == 1,
        haveStyle:
          document.querySelector("style")?.textContent ==
          fs.readFileSync("./8-APPLICATION/81-web/dev/index.css", "utf8"),
        askForNoMissingFile: !/"(img|audio)\/[^"]+"/.test(file),
        haveEveryAsset: addresses.every(
          (address) =>
            !file.includes(`"${address}"`) &&
            file.includes(fs.readFileSync(`${folder}/${address}`, "base64")),
        ),
        minifyPage: ["style", "script"].every(
          (tag) =>
            minifiedDocument.querySelectorAll(tag).length == 1 &&
            `${minifiedDocument.querySelector(tag)?.textContent}`.length <
              `${document.querySelector(tag)?.textContent}`.length,
        ),
        keepEveryElementMinified:
          minifiedDocument.querySelectorAll("*").length ==
          document.querySelectorAll("*").length,
        keepEveryAssetMinified: addresses.every((address) =>
          minifiedFile.includes(
            fs.readFileSync(`${folder}/${address}`, "base64"),
          ),
        ),
      };
    },
    run: async () => {
      const folder = "./environment/assets";
      const startTimeout = 15000;
      const port = 18000 + Math.floor(Math.random() * 1000);
      const page = `http://localhost:${port}`;
      const spreadsheet = "http://localhost:1/exec";
      const program = spawn(
        process.execPath,
        [
          ...process.execArgv,
          process.argv[1],
          ...["-mode", "dev", "-port", String(port)],
          ...["-assets", folder],
          ...["-spreadsheet", spreadsheet],
        ],
        { stdio: "ignore" },
      );

      try {
        const started = await INSTRUMENT.timer.wait(startTimeout, () =>
          fetch(page).then(
            (response) => response.ok,
            () => false,
          ),
        );
        const file = await fetch(page).then((response) => response.text());

        return {
          servePage: started,
          bundleGame: file.includes("Ora-pro-n"),
          giveSpreadsheetAddress: file.includes(`"${spreadsheet}"`),
        };
      } finally {
        program.kill();
      }
    },
  }),
};

export default APPLICATION;
