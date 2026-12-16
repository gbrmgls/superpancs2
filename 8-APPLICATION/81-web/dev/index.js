import PROCEDURE from "../../../3-PROCEDURE/index.ts";
import INSTRUMENT from "../../../4-INSTRUMENT/index.ts";
import COMPONENT from "../../../5-COMPONENT/index.ts";
import OPERATION from "../../../7-OPERATION/index.ts";

const web = {
  async execute(document, operation, errorId = "error") {
    const errorElement = document.getElementById(errorId);
    const messages = {
      name: "Use um nome com até 30 letras.",
      email: "Confira o e-mail: parece incompleto.",
      consent:
        "Para guardarmos seu e-mail, marque a autorização. Se preferir, apague o e-mail.",
      unknown: "Esta partida não existe mais. Comece outra.",
    };

    errorElement.hidden = true;

    try {
      return await operation();
    } catch (error) {
      if (error.name == "AbortError") {
        return false;
      }

      errorElement.hidden = false;
      errorElement.textContent =
        messages[error.cause?.code] ?? `Algo deu errado: ${error.message}`;

      return false;
    }
  },

  createElement(document, tag, properties = {}, children = []) {
    const createdElement = document.createElement(tag);

    Object.assign(createdElement, properties);
    createdElement.append(...children);

    return createdElement;
  },

  restartAnimation(element, className) {
    element.classList.remove(className);
    element.getBoundingClientRect();
    element.classList.add(className);

    return element;
  },

  isTouch(document) {
    return !document.defaultView.matchMedia(
      "(hover: hover) and (min-width: 701px)",
    ).matches;
  },

  isSideBySide(document) {
    const playerSlot = document.getElementById("player-slot");
    const rivalSlot = document.getElementById("rival-slot");

    return (
      rivalSlot.getBoundingClientRect().left >=
      playerSlot.getBoundingClientRect().right
    );
  },

  showScreen(document, screen) {
    const screens = [...document.querySelectorAll(".screen")];
    const moods = { showcase: "showcase", match: "match" };

    if (!screens.some(({ id }) => id == screen)) {
      throw new Error(`unknown screen: ${screen}`);
    }

    screens.map((element) =>
      Object.assign(element, { hidden: element.id != screen }),
    );
    document.querySelector(".floating-sound").hidden = screen == "match";
    this.closeSoundPanel(document);
    document.documentElement.scrollTop = 0;
    OPERATION.listen.playMusic(moods[screen] ?? "menu");

    return document.getElementById(screen);
  },

  renderCard(document, card, tag = "span") {
    const longestNameSize = 10.5;
    const nameElement = this.createElement(document, "span", {
      className: "name",
      textContent: card.name,
    });
    const superBadge = this.createElement(
      document,
      "span",
      { className: "super-badge" },
      [
        this.createElement(document, "b", { textContent: "★ Super PANC ★" }),
        this.createElement(document, "small", {
          textContent: "vence qualquer hortaliça comum",
        }),
      ],
    );
    const superFrame = this.createElement(document, "span", {
      className: "super-frame",
    });
    const badge = this.createElement(document, "span", {
      className: "badge",
      textContent: "PANC",
    });
    const attributeElements = COMPONENT.asset
      .getAttribute()
      .map((attribute) => {
        const value = card.values[attribute.id].toLocaleString("pt-BR");
        const element = this.createElement(
          document,
          tag,
          { className: "attribute" },
          [
            this.createElement(document, "span", {
              textContent: attribute.label,
            }),
            this.createElement(document, "b", {}, [
              value,
              this.createElement(document, "small", {
                textContent: attribute.shortUnit,
              }),
            ]),
          ],
        );

        element.dataset.attribute = attribute.id;

        if (tag == "button") {
          element.type = "button";
          element.disabled = true;
          element.setAttribute(
            "aria-label",
            `${attribute.name}: ${value} ${attribute.unit}`,
          );
        }

        return element;
      });

    nameElement.style.setProperty(
      "--name-size",
      `${Math.min(longestNameSize, 140 / card.name.length)}cqw`,
    );

    return this.createElement(
      document,
      "div",
      { className: card.super ? "face front super" : "face front" },
      [
        this.createElement(document, "img", {
          alt: "",
          src: card.images.blank,
        }),
        ...(card.super ? [superFrame, superBadge] : []),
        ...(card.type == "panc" && !card.super ? [badge] : []),
        this.createElement(document, "div", { className: "info" }, [
          nameElement,
          this.createElement(document, "span", {
            className: "sport",
            textContent: card.sport,
          }),
          this.createElement(
            document,
            "div",
            { className: "attributes" },
            attributeElements,
          ),
        ]),
      ],
    );
  },

  renderFan(document, fanId, cardIds) {
    const fan = document.getElementById(fanId);

    fan.replaceChildren(
      ...COMPONENT.asset
        .getCard(cardIds)
        .map((card) =>
          this.createElement(document, "div", { className: "fan-card" }, [
            this.renderCard(document, card),
          ]),
        ),
    );

    return fan;
  },

  renderTableCard(document, card, side) {
    const front = this.renderCard(
      document,
      card,
      side == "player" ? "button" : "span",
    );
    const element = this.createElement(
      document,
      "div",
      { className: "card face-down" },
      [
        this.createElement(document, "div", { className: "card-scale" }, [
          this.createElement(document, "div", { className: "card-inner" }, [
            front,
            this.createElement(document, "div", { className: "face back" }, [
              this.createElement(document, "img", {
                alt: "Carta virada para baixo",
                src: card.images.back,
              }),
            ]),
          ]),
        ]),
      ],
    );

    front.setAttribute("aria-hidden", "true");
    element.dataset.card = card.id;

    return element;
  },

  renderPile(document, pile, quantity) {
    const isBasket = pile == "basket";
    const mostLayers = 6;
    const cardsPerLayer = 3;
    const element = document.getElementById(
      isBasket ? "basket" : `${pile}-pile`,
    );
    const count = isBasket
      ? document.getElementById("basket-count")
      : element.querySelector(".pile-count");
    const layers = Math.min(mostLayers, Math.ceil(quantity / cardsPerLayer));
    const shadows = Array(layers)
      .fill(1)
      .map((firstLayer, position) => firstLayer + position)
      .map(
        (layer) =>
          `${layer}px ${layer}px 0 ${layer % 2 == 1 ? "#f6e7c8" : "#c9b48a"}`,
      );

    if (count.textContent != String(quantity)) {
      count.textContent = String(quantity);
      this.restartAnimation(count, "changed");
    }

    if (isBasket) {
      count.hidden = quantity == 0;

      return element;
    }

    element.classList.toggle("empty", quantity == 0);
    element.style.setProperty(
      "--pile-shadow",
      [...shadows, `${layers + 2}px ${layers + 4}px 0 rgba(0, 0, 0, .3)`].join(
        ", ",
      ),
    );

    return element;
  },

  renderScoreboard(document, match) {
    const roundLimit = PROCEDURE.rule.getRoundLimit(match.mode);
    const isOver = PROCEDURE.rule.getChampion(match) != "";
    const round = match.rounds.length + (isOver ? 0 : 1);
    const scores = {
      "player-score": match.playerCards.length,
      "rival-score": match.rivalCards.length,
    };

    Object.entries(scores)
      .map(([id, score]) => ({ element: document.getElementById(id), score }))
      .filter(({ element, score }) => element.textContent != String(score))
      .map(({ element, score }) => {
        element.textContent = String(score);

        return this.restartAnimation(element, "changed");
      });
    document.getElementById("round-number").textContent = Number.isFinite(
      roundLimit,
    )
      ? `${round}/${roundLimit}`
      : String(round);

    return document.getElementById("scoreboard");
  },

  async renderTable(document, match) {
    const [rival] = COMPONENT.asset.getRival([match.rivalId]);
    const { name } = await OPERATION.listen.getSetting();
    const portrait = document.getElementById("rival-portrait");
    const basketCards = COMPONENT.asset.getCard(match.basket).map((card) => {
      const element = this.renderTableCard(document, card, "rival");

      element.dataset.place = "basket";

      return element;
    });
    const hiddenIds = [
      ...["reveal", "next-round", "mascot", "super-backdrop", "super-title"],
      ...["ticker", "rival-balloon", "zoom"],
    ];

    hiddenIds.map((id) =>
      Object.assign(document.getElementById(id), { hidden: true }),
    );
    this.hideRadio(document);
    document.getElementById("super-backdrop").classList.remove("leaving");
    document.getElementById("board").classList.remove("super-active");
    document
      .getElementById("scoreboard")
      .classList.remove("player-turn", "rival-turn");
    document.getElementById("hint").classList.add("silent");
    document.getElementById("player-name").textContent = name || "Você";
    document.getElementById("rival-name").textContent = rival.name;
    document.getElementById("rival-turn").textContent = rival.turnName;
    document.getElementById("rival-tag").textContent = rival.name;
    document.getElementById("rival-level").textContent = rival.levelName;
    portrait.alt = rival.name;
    portrait.src = rival.images.neutral;
    document.getElementById("card-layer").replaceChildren(...basketCards);
    this.renderPile(document, "player", match.playerCards.length);
    this.renderPile(document, "rival", match.rivalCards.length);
    this.renderPile(document, "basket", match.basket.length);
    this.renderScoreboard(document, match);

    return document.getElementById("board");
  },

  getPosition(document, place, cardId = "") {
    const cardProportion = 1181 / 708;
    const board = document.getElementById("board").getBoundingClientRect();
    const reveal = document.getElementById("reveal");
    const playerSlot = document
      .getElementById("player-slot")
      .getBoundingClientRect();
    const rivalSlot = document
      .getElementById("rival-slot")
      .getBoundingClientRect();
    const isSideBySide = this.isSideBySide(document);
    const width = playerSlot.width;
    const height = width * cardProportion;

    if (place == "center") {
      const largestScale = 1.25;
      const scale = Math.min(
        largestScale,
        (board.height * (isSideBySide ? 0.7 : 0.62)) / (height || 1),
      );
      const x = board.width / 2 - width / 2;
      const y = board.height * (isSideBySide ? 0.57 : 0.62) - height / 2;

      return `translate(${x}px, ${y}px) rotate(0deg) scale(${scale})`;
    }

    const target = document.getElementById(place).getBoundingClientRect();
    const isSpread = place.endsWith("-slot") && !reveal.hidden && isSideBySide;
    const panelWidth = reveal.querySelector(".comparison").offsetWidth || 260;
    const missingSpace = Math.max(
      0,
      (panelWidth + 28 - (rivalSlot.left - playerSlot.right)) / 2,
    );
    const offsets = {
      "player-slot": {
        tilt: -3,
        x: -Math.min(missingSpace, playerSlot.left - board.left - 8),
        y: 0,
      },
      "rival-slot": {
        tilt: 3,
        x: Math.min(missingSpace, board.right - rivalSlot.right - 8),
        y: 0,
      },
      basket: {
        tilt: PROCEDURE.random.getRandom(`${cardId}:tilt`) * 24 - 12,
        x: PROCEDURE.random.getRandom(`${cardId}:x`) * 10 - 5,
        y: PROCEDURE.random.getRandom(`${cardId}:y`) * 10 - 5,
      },
    };
    const { tilt, x, y } =
      isSpread || place == "basket" ? offsets[place] : { tilt: 0, x: 0, y: 0 };
    const left = target.left - board.left + (target.width - width) / 2;
    const top = target.top - board.top + (target.height - height) / 2;

    return `translate(${left + x}px, ${top + y}px) rotate(${tilt}deg) scale(${target.width / (width || 1)})`;
  },

  async moveCard(document, element, place, options = {}) {
    const { pace } = await OPERATION.listen.getSetting();
    const { turn = "", duration = 650, delay = 0 } = options;
    const isReduced = document.defaultView.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const start = element.style.transform;
    const end = this.getPosition(document, place, element.dataset.card);
    const inner = element.querySelector(".card-inner");
    const isFaceDown = element.classList.contains("face-down");
    const endsFaceDown = turn == "" ? isFaceDown : turn == "back";
    const startAngle = isFaceDown ? 180 : 0;
    const endAngle = endsFaceDown ? 180 : 360;
    const timing = {
      duration: isReduced ? 1 : duration * pace,
      easing: "ease-in-out",
      fill: "forwards",
    };

    element.classList.remove("on-table");
    await INSTRUMENT.timer.wait(isReduced ? 0 : delay * pace);
    element.classList.add("flying", "lifted");
    element.classList.toggle("turning", isFaceDown != endsFaceDown);

    const animations = [
      element.animate(
        [
          { transform: `${start} translateY(0px) scale(1)`, offset: 0 },
          { transform: `${start} translateY(-14px) scale(1.1)`, offset: 0.2 },
          { transform: `${end} translateY(-14px) scale(1.1)`, offset: 0.8 },
          { transform: `${end} translateY(0px) scale(1)`, offset: 1 },
        ],
        timing,
      ),
      ...(isFaceDown == endsFaceDown
        ? []
        : [
            inner.animate(
              [
                { transform: `rotateY(${startAngle}deg)`, offset: 0 },
                { transform: `rotateY(${startAngle}deg)`, offset: 0.2 },
                { transform: `rotateY(${endAngle}deg)`, offset: 0.8 },
                { transform: `rotateY(${endAngle}deg)`, offset: 1 },
              ],
              timing,
            ),
          ]),
    ];

    await Promise.all(
      animations.map(({ finished }) => finished.catch(() => undefined)),
    );
    element.style.transform = end;
    element.dataset.place = place;
    element.classList.toggle("face-down", endsFaceDown);
    element
      .querySelector(".front")
      .setAttribute("aria-hidden", String(endsFaceDown));
    element.querySelector(".back img").alt = endsFaceDown
      ? "Carta virada para baixo"
      : "";
    animations.map((animation) => animation.cancel());
    element.classList.remove("flying", "lifted", "turning");

    return element;
  },

  async dealRound(document, match, signal) {
    const delayBetweenCards = 110;
    const layer = document.getElementById("card-layer");
    const hands = { player: match.playerCards, rival: match.rivalCards };
    const elements = Object.entries(hands).map(([side, hand]) => {
      const [card] = COMPONENT.asset.getCard([hand[0]]);
      const element = this.renderTableCard(document, card, side);

      element.style.transform = this.getPosition(document, `${side}-pile`);
      this.renderPile(document, side, hand.length - 1);

      return element;
    });

    layer.append(...elements);
    OPERATION.listen.playEffect("turn");
    await Promise.all([
      this.moveCard(document, elements[0], "player-slot", { turn: "front" }),
      this.moveCard(document, elements[1], "rival-slot", {
        delay: delayBetweenCards,
      }),
    ]);

    signal.throwIfAborted();

    OPERATION.listen.playEffect("land");
    elements.map((element) => element.classList.add("on-table"));
    this.renderTurn(document, match);

    return true;
  },

  renderTurn(document, match) {
    const [rival] = COMPONENT.asset.getRival([match.rivalId]);
    const roundLimit = PROCEDURE.rule.getRoundLimit(match.mode);
    const isPlayerTurn = match.turn == "player";
    const isTouch = this.isTouch(document);
    const scoreboard = this.renderScoreboard(document, match);
    const hint = document.getElementById("hint");
    const round = Number.isFinite(roundLimit)
      ? `Rodada ${match.rounds.length + 1} de ${roundLimit}`
      : `Rodada ${match.rounds.length + 1}`;
    const playerHint = isTouch ? "toque na sua carta" : "escolha um atributo";
    const playerExplanation = isTouch
      ? "toque na sua carta para ampliar e escolher um atributo."
      : "escolha um atributo da sua carta.";
    const rivalHint = `só ${rival.pronoun} escolhe o atributo`;

    scoreboard.classList.toggle("player-turn", isPlayerTurn);
    scoreboard.classList.toggle("rival-turn", !isPlayerTurn);
    hint.classList.remove("silent");
    hint.replaceChildren(
      isPlayerTurn ? "Sua vez: " : `Vez ${rival.possessive}: `,
      this.createElement(document, "b", {
        textContent: isPlayerTurn ? playerHint : rivalHint,
      }),
    );
    document.getElementById("announcement").textContent = isPlayerTurn
      ? `${round}. Sua vez: ${playerExplanation}`
      : `${round}. Vez ${rival.possessive}: ${rivalHint}.`;

    return hint;
  },

  async chooseAttribute(document, signal) {
    const page = document.defaultView;
    const choosing = new page.AbortController();
    const zoomCard = document.getElementById("zoom-card");
    const card = document.querySelector('.card[data-place="player-slot"]');

    signal.throwIfAborted();

    const buttons = [...card.querySelectorAll(".attribute")];

    card.classList.add("choosing");
    buttons.map((button) => Object.assign(button, { disabled: false }));
    buttons[0].focus({ preventScroll: true });

    const attributeId = await new Promise((resolve) => {
      [card, zoomCard].map((element) =>
        element.addEventListener(
          "click",
          ({ target }) => {
            const button = target.closest(".attribute:enabled");

            if (button) {
              resolve(button.dataset.attribute);
            }
          },
          { signal: choosing.signal },
        ),
      );
      signal.addEventListener("abort", () => resolve(""), {
        signal: choosing.signal,
      });
    });

    choosing.abort();
    card.classList.remove("choosing");
    buttons.map((button) => Object.assign(button, { disabled: true }));

    signal.throwIfAborted();
    OPERATION.listen.playEffect("choose");

    return attributeId;
  },

  async turnRivalCard(document, match, signal) {
    const turnDuration = 700;
    const round = match.rounds[match.rounds.length - 1];
    const [rival] = COMPONENT.asset.getRival([match.rivalId]);
    const [playerCard, rivalCard] = ["player-slot", "rival-slot"].map((place) =>
      document.querySelector(`.card[data-place="${place}"]`),
    );
    const results = {
      player: ["win", "loss"],
      rival: ["loss", "win"],
      draw: ["draw", "draw"],
    }[round.winner];
    const announcements = {
      player: "Você venceu a rodada.",
      rival: `${rival.name} venceu a rodada.`,
      draw: "Empate: as cartas vão para a cesta.",
    };
    const chosenAttribute = `[data-attribute="${round.attributeId}"]`;

    await this.closeZoom(document, false);
    document.getElementById("hint").classList.add("silent");
    playerCard.querySelector(chosenAttribute).classList.add("chosen");
    rivalCard.classList.remove("thinking");
    OPERATION.listen.playEffect("turn");
    await this.moveCard(document, rivalCard, "rival-slot", {
      turn: "front",
      duration: turnDuration,
    });

    signal.throwIfAborted();

    OPERATION.listen.playEffect("land");
    rivalCard.querySelector(chosenAttribute).classList.add("chosen");
    playerCard.classList.add(results[0]);
    rivalCard.classList.add("on-table", results[1]);
    document.getElementById("rival-balloon").hidden = true;
    document.getElementById("announcement").textContent = [
      announcements[round.winner],
      PROCEDURE.conversion.roundToText(
        round,
        rival,
        COMPONENT.asset.getAttribute(),
        COMPONENT.asset.getCard(),
      ),
    ].join(" ");
    OPERATION.listen.playEffect(round.super ? "super" : results[0]);

    if (round.super) {
      [playerCard, rivalCard]
        .filter(({ classList }) => classList.contains("win"))
        .map(({ classList }) => classList.add("super-win"));
    }

    return true;
  },

  async enterSuper(document, signal) {
    const { pace } = await OPERATION.listen.getSetting();
    const entranceDuration = 520;
    const displayTime = 1900;
    const card = document.querySelector(".card.super-win");
    const place = card.dataset.place;
    const board = document.getElementById("board");
    const backdrop = document.getElementById("super-backdrop");
    const title = document.getElementById("super-title");
    const { width, height } = board.getBoundingClientRect();
    const isSideBySide = this.isSideBySide(document);

    backdrop.style.setProperty("--center-x", `${width / 2}px`);
    backdrop.style.setProperty(
      "--center-y",
      `${height * (isSideBySide ? 0.57 : 0.62)}px`,
    );
    backdrop.style.setProperty("--size", `${height * 1.33}px`);
    board.classList.add("super-active");
    backdrop.hidden = false;
    title.hidden = false;
    this.restartAnimation(title, "entering");
    card.classList.add("highlighted", "holo");
    await this.moveCard(document, card, "center", {
      duration: entranceDuration,
    });
    await INSTRUMENT.timer.wait(displayTime * pace, () => signal.aborted);

    signal.throwIfAborted();

    backdrop.classList.add("leaving");
    title.hidden = true;
    await this.moveCard(document, card, place, { duration: entranceDuration });

    signal.throwIfAborted();

    card.classList.remove("highlighted", "holo");
    backdrop.hidden = true;
    backdrop.classList.remove("leaving");
    board.classList.remove("super-active");

    return true;
  },

  async renderReveal(document, match, signal) {
    const spreadDuration = 320;
    const round = match.rounds[match.rounds.length - 1];
    const [rival] = COMPONENT.asset.getRival([match.rivalId]);
    const [attribute] = COMPONENT.asset.getAttribute([round.attributeId]);
    const [playerCard, rivalCard] = COMPONENT.asset.getCard([
      round.playerCard,
      round.rivalCard,
    ]);
    const isDraw = round.winner == "draw";
    const isOver = PROCEDURE.rule.getChampion(match) != "";
    const reveal = document.getElementById("reveal");
    const chooser = document.getElementById("chooser");
    const difference = document.getElementById("difference");
    const nextRound = document.getElementById("next-round");
    const mascot = document.getElementById("mascot");
    const result = { player: "win", rival: "loss", draw: "draw" }[round.winner];
    const titles = {
      player: "Você leva!",
      rival: `${rival.name} leva!`,
      draw: "Empatou!",
    };
    const highestValue = Math.max(
      playerCard.values[attribute.id],
      rivalCard.values[attribute.id],
    );
    const margin = Math.abs(
      playerCard.values[attribute.id] - rivalCard.values[attribute.id],
    );
    const basketQuantity = round.wonCards.length - 2;
    const basketIcon =
      '<svg class="basket-icon" viewBox="0 0 40 32"><use href="#icon-basket"></use></svg>';
    const superIcon =
      '<svg class="super-icon" viewBox="0 0 24 24"><use href="#icon-super"></use></svg>';
    const drawNote = `<b>=</b><span class="arrow">➜</span>${basketIcon}`;
    const marginNote = `<b>+${margin.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}</b> ${attribute.shortUnit}`;
    const basketNote =
      basketQuantity > 0
        ? `<span class="from-basket">${basketIcon}<b>+${basketQuantity}</b></span>`
        : "";

    reveal.className = `reveal ${result}${this.isSideBySide(document) ? "" : " stacked"}`;
    document.getElementById("reveal-title").textContent = titles[round.winner];
    document.getElementById("comparison-title").textContent = round.super
      ? "Super PANC"
      : attribute.label;
    document
      .getElementById("comparison-icon")
      .setAttribute("href", `#icon-${round.super ? "super" : attribute.id}`);
    chooser.hidden = round.chooser == "player";
    chooser.src = rival.images.thinking;
    Object.entries({ player: playerCard, rival: rivalCard }).map(
      ([side, card]) => {
        const panel = document.getElementById(`${side}-side`);
        const value = card.values[attribute.id];
        const smallestBar = 4;
        const bar = Math.max(smallestBar, (value / highestValue) * 100);
        const sideResult = round.winner == side ? "winning" : "losing";

        panel.className = `side ${isDraw ? "tied" : sideResult}`;
        panel.querySelector(".who img").src = card.images.blank;
        panel.querySelector(".value").replaceChildren(
          value.toLocaleString("pt-BR"),
          this.createElement(document, "small", {
            textContent: attribute.shortUnit,
          }),
        );
        panel.querySelector(".bar i").style.width =
          `${highestValue == 0 ? 0 : bar}%`;

        return panel;
      },
    );
    difference.className = isDraw ? "difference draw-difference" : "difference";
    difference.innerHTML = [
      round.super ? superIcon : isDraw ? drawNote : marginNote,
      basketNote,
    ].join("");
    document.getElementById("round-detail").textContent =
      PROCEDURE.conversion.roundToText(
        round,
        rival,
        COMPONENT.asset.getAttribute(),
        COMPONENT.asset.getCard(),
      );
    nextRound.textContent = isOver ? "Ver resultado" : "Próxima rodada";
    nextRound.title = "Espere a transmissão terminar";
    nextRound.disabled = true;
    nextRound.hidden = false;
    mascot.hidden = true;
    reveal.hidden = false;
    this.arrangeReveal(document);

    const elements = await Promise.all(
      ["player-slot", "rival-slot"].map((place) =>
        this.moveCard(
          document,
          document.querySelector(`.card[data-place="${place}"]`),
          place,
          { duration: spreadDuration },
        ),
      ),
    );

    signal.throwIfAborted();

    elements.map(({ classList }) => classList.add("on-table"));

    if (!isDraw) {
      mascot.src = (
        round.winner == "player" ? playerCard : rivalCard
      ).images.mascot;
      mascot.dataset.side = round.winner;
      mascot.classList.toggle("from-rival", round.winner == "rival");
      mascot.hidden = false;
      this.arrangeReveal(document);
      this.restartAnimation(mascot, "entering");
    }

    return true;
  },

  arrangeReveal(document) {
    const mascotProportion = 0.94;
    const board = document.getElementById("board").getBoundingClientRect();
    const player = document
      .getElementById("player-slot")
      .getBoundingClientRect();
    const rival = document.getElementById("rival-slot").getBoundingClientRect();
    const reveal = document.getElementById("reveal");
    const mascot = document.getElementById("mascot");
    const isSideBySide = this.isSideBySide(document);
    const [x, y] = isSideBySide
      ? [(player.right + rival.left) / 2, (player.top + player.bottom) / 2]
      : [board.left + board.width / 2, (rival.bottom + player.top) / 2];
    const winner = document.querySelector(
      `.card[data-place="${mascot.dataset.side}-slot"] .front`,
    );

    reveal.style.left = `${x - board.left}px`;
    reveal.style.top = `${y - board.top}px`;

    if (mascot.hidden || !winner) {
      return reveal;
    }

    const card = winner.getBoundingClientRect();
    const width = mascot.offsetWidth;
    const isOnTheLeft = isSideBySide && mascot.dataset.side == "player";
    const left = isOnTheLeft
      ? card.left - width * 0.6
      : card.right - width * 0.4;

    mascot.style.left = `${left - board.left}px`;
    mascot.style.top = `${card.bottom - width * mascotProportion * 0.92 - board.top}px`;

    return reveal;
  },

  arrangeTable(document) {
    const board = document.getElementById("board");
    const cards = [...document.querySelectorAll("#card-layer .card")];
    const isMoving =
      board.classList.contains("super-active") ||
      cards.some(({ classList }) => classList.contains("flying"));

    if (isMoving) {
      return false;
    }

    cards
      .filter((card) => card.dataset.place)
      .map((card) =>
        Object.assign(card.style, {
          transform: this.getPosition(
            document,
            card.dataset.place,
            card.dataset.card,
          ),
        }),
      );
    this.arrangeReveal(document);

    return true;
  },

  async collectRound(document, match, signal) {
    const delayBetweenCards = 110;
    const moveDuration = 650;
    const round = match.rounds[match.rounds.length - 1];
    const isDraw = round.winner == "draw";
    const layer = document.getElementById("card-layer");
    const pile = isDraw ? "basket" : round.winner;
    const cardIds = isDraw
      ? [round.playerCard, round.rivalCard]
      : round.wonCards;
    const quantities = {
      player: match.playerCards.length,
      rival: match.rivalCards.length,
      basket: match.basket.length,
    };

    ["reveal", "next-round", "mascot", "rival-balloon", "ticker"].map((id) =>
      Object.assign(document.getElementById(id), { hidden: true }),
    );
    this.hideRadio(document);
    OPERATION.listen.stopLine();
    OPERATION.listen.playEffect("turn");

    if (!isDraw) {
      this.renderPile(document, "basket", 0);
    }

    await Promise.all(
      cardIds.map(async (cardId, position) => {
        const element = layer.querySelector(`[data-card="${cardId}"]`);
        const cardsStillFlying = cardIds.length - position - 1;

        element.classList.remove("win", "loss", "draw", "super-win");
        element.querySelector(".chosen")?.classList.remove("chosen");
        await this.moveCard(
          document,
          element,
          isDraw ? "basket" : `${round.winner}-pile`,
          {
            turn: "back",
            duration: moveDuration,
            delay: position * delayBetweenCards,
          },
        );

        signal.throwIfAborted();

        if (!isDraw) {
          element.remove();
        }

        this.renderPile(document, pile, quantities[pile] - cardsStillFlying);
      }),
    );

    signal.throwIfAborted();

    if (isDraw) {
      OPERATION.listen.playEffect("basket");
    }

    this.renderScoreboard(document, match);

    return true;
  },

  renderLine(document, line) {
    const announcers = {
      narrator: "Agrião Bueno",
      commentator: "Tião da Xepa",
    };
    const radioBalloon = document.getElementById("radio-balloon");
    const ticker = document.getElementById("ticker");
    const rivalBalloon = document.getElementById("rival-balloon");

    if (line.speaker == "ticker") {
      document.getElementById("ticker-text").textContent = line.text;
      ticker.hidden = false;

      return this.restartAnimation(ticker, "entering");
    }

    if (!announcers[line.speaker]) {
      rivalBalloon.textContent = line.text;
      rivalBalloon.hidden = false;

      return this.restartAnimation(rivalBalloon, "appearing");
    }

    document.getElementById("radio-speaker").textContent =
      announcers[line.speaker];
    document.getElementById("radio-text").textContent = line.text;
    radioBalloon.className = `radio-balloon from-${line.speaker}`;
    radioBalloon.dataset.line = line.id;
    radioBalloon.hidden = false;
    [...document.querySelectorAll(".announcer")].map(({ classList }) =>
      classList.toggle("visible", classList.contains(line.speaker)),
    );

    return this.restartAnimation(radioBalloon, "appearing");
  },

  hideRadio(document) {
    const radioBalloon = document.getElementById("radio-balloon");

    document.getElementById("radio").classList.remove("speaking");
    radioBalloon.hidden = true;
    [...document.querySelectorAll(".announcer")].map(({ classList }) =>
      classList.remove("visible"),
    );

    return radioBalloon;
  },

  async speak(document, match, moment, signal) {
    const { pace } = await OPERATION.listen.getSetting();
    const breath = 700;
    const readingTime = 1200;
    const radio = document.getElementById("radio");
    const radioBalloon = document.getElementById("radio-balloon");
    const [ticker, ...voices] = await OPERATION.play.getBroadcast(
      match.id,
      moment,
    );

    if (!ticker || signal.aborted) {
      return false;
    }

    this.renderLine(document, ticker);
    await voices.reduce(async (previousVoice, line, position) => {
      await previousVoice;
      await INSTRUMENT.timer.wait(
        position == 0 ? 0 : breath * pace,
        () => signal.aborted,
      );

      const setting = await OPERATION.listen.getSetting();

      if (signal.aborted || !setting.radio) {
        return;
      }

      this.renderLine(document, line);
      radio.classList.add("speaking");
      await Promise.all([
        OPERATION.listen.playLine(line),
        INSTRUMENT.timer.wait(
          readingTime * pace,
          () => signal.aborted || radioBalloon.hidden,
        ),
      ]);

      if (radioBalloon.dataset.line == line.id) {
        radio.classList.remove("speaking");
      }
    }, Promise.resolve());

    if (signal.aborted) {
      return false;
    }

    if (moment == "before") {
      await INSTRUMENT.timer.wait(breath * pace, () => signal.aborted);
      document.getElementById("ticker").hidden = true;
      this.hideRadio(document);

      return !signal.aborted;
    }

    const lastLineId = radioBalloon.dataset.line;

    INSTRUMENT.timer.wait(readingTime * pace).then(() => {
      if (radioBalloon.dataset.line == lastLineId) {
        this.hideRadio(document);
      }
    });

    return true;
  },

  async answer(document, match, moment, signal) {
    const { pace } = await OPERATION.listen.getSetting();
    const breath = 700;
    const thinkingTime = 1500;
    const teaseTime = 3200;
    const isThinking = moment == "before" && match.turn == "rival";
    const isTeasing = moment == "before" && match.turn == "player";
    const expression = PROCEDURE.sound.getExpression(match, moment);
    const [rival] = COMPONENT.asset.getRival([match.rivalId]);
    const balloon = document.getElementById("rival-balloon");
    const portrait = document.getElementById("rival-portrait");
    const deadline = INSTRUMENT.timer.getTime() + thinkingTime * pace;

    if (moment == "after") {
      await INSTRUMENT.timer.wait(breath * pace, () => signal.aborted);
    }

    if (signal.aborted) {
      return false;
    }

    balloon.hidden = true;
    portrait.src = rival.images[expression];

    const [line] = await OPERATION.play.getRivalLine(match.id, moment);

    if (isTeasing) {
      await INSTRUMENT.timer.wait(breath * pace, () => signal.aborted);
    }

    if (signal.aborted || !line) {
      return false;
    }

    this.renderLine(document, line);

    if (isTeasing) {
      INSTRUMENT.timer
        .wait(teaseTime * pace, () => signal.aborted)
        .then(() =>
          Object.assign(balloon, { hidden: !signal.aborted || balloon.hidden }),
        );
    }

    await OPERATION.listen.playLine(line);

    if (isThinking) {
      await INSTRUMENT.timer.wait(
        Math.max(breath * pace, deadline - INSTRUMENT.timer.getTime()),
        () => signal.aborted,
      );
    }

    return !signal.aborted;
  },

  async waitNext(document, match, reply, signal) {
    const { pace } = await OPERATION.listen.getSetting();
    const countdown = 2000;
    const page = document.defaultView;
    const waiting = new page.AbortController();
    const board = document.getElementById("board");
    const zoom = document.getElementById("zoom");
    const nextRound = document.getElementById("next-round");
    const isOver = PROCEDURE.rule.getChampion(match) != "";
    let hasReplied = false;
    let timers = [];

    signal.throwIfAborted();

    nextRound.disabled = false;
    nextRound.removeAttribute("title");
    nextRound.style.setProperty("--countdown", `${countdown * pace}ms`);

    if (zoom.hidden) {
      nextRound.focus({ preventScroll: true });
    }

    await new Promise((resolve) => {
      nextRound.addEventListener("click", resolve, { signal: waiting.signal });
      signal.addEventListener("abort", resolve, { signal: waiting.signal });
      board.addEventListener(
        "click",
        ({ target }) => !target.closest(".card, button") && resolve(),
        { signal: waiting.signal },
      );
      board.addEventListener(
        "countdown",
        async () => {
          const { autoplay } = await OPERATION.listen.getSetting();
          const isCounting =
            autoplay &&
            hasReplied &&
            zoom.hidden &&
            !isOver &&
            !waiting.signal.aborted;

          timers.map((timer) => INSTRUMENT.timer.clearTimer(timer));
          timers = isCounting
            ? [
                INSTRUMENT.timer.setTimer(
                  INSTRUMENT.timer.getTime() + countdown * pace,
                  resolve,
                ),
              ]
            : [];
          nextRound.classList.remove("counting");

          if (isCounting) {
            this.restartAnimation(nextRound, "counting");
          }
        },
        { signal: waiting.signal },
      );
      reply.then(() => {
        hasReplied = true;
        board.dispatchEvent(new page.Event("countdown"));
      });
    });

    waiting.abort();
    timers.map((timer) => INSTRUMENT.timer.clearTimer(timer));
    nextRound.classList.remove("counting");

    signal.throwIfAborted();

    return true;
  },

  async renderEnding(document, match) {
    const summary = PROCEDURE.rule.getSummary(match, COMPONENT.asset.getCard());
    const champion = PROCEDURE.rule.getChampion(match);
    const [rival] = COMPONENT.asset.getRival([match.rivalId]);
    const [bestCard] = COMPONENT.asset.getCard([summary.bestCard]);
    const [bestAttribute] = COMPONENT.asset.getAttribute([
      summary.bestAttributeId,
    ]);
    const { name } = await OPERATION.listen.getSetting();
    const newCards = await OPERATION.collect.pasteSticker(match.id);
    const albums = await OPERATION.collect.getAlbum();
    const [line] = await OPERATION.play.getRivalLine(match.id, "end");
    const expression = PROCEDURE.sound.getExpression(match, "end");
    const rounds = match.rounds.length;
    const roundCount = `${rounds} ${rounds == 1 ? "rodada" : "rodadas"}`;
    const isDraw = champion == "draw";
    const titles = { player: "Vitória!", rival: "Quase lá!", draw: "Empate!" };
    const balloon = document.getElementById("ending-balloon");
    const portrait = document.getElementById("ending-portrait");
    const starCard = document.getElementById("star-card");
    const texts = {
      "ending-title": titles[champion],
      "ending-rounds": roundCount,
      "ending-text": PROCEDURE.conversion.endingToText(match, rival),
      "ending-player-name": name || "Você",
      "ending-rival-name": rival.name,
      "ending-player-score": match.playerCards.length,
      "ending-rival-score": match.rivalCards.length,
      "ending-ticker": document.getElementById("ticker-text").textContent,
      "summary-wins": summary.wins,
      "summary-losses": summary.losses,
      "summary-draws": summary.draws,
      "summary-super": `${summary.superWins}×`,
      "summary-margin": bestAttribute
        ? `${summary.bestMargin.toLocaleString("pt-BR")} ${bestAttribute.shortUnit} ${bestAttribute.gain}`
        : "—",
    };

    Object.entries(texts).map(([id, text]) =>
      Object.assign(document.getElementById(id), { textContent: text }),
    );
    document.getElementById("ending-result").className =
      `ending ${{ player: "win", rival: "loss", draw: "draw" }[champion]}`;
    document.getElementById("stage").classList.toggle("drawn", isDraw);
    Object.entries({ player: name || "Você", rival: rival.name }).map(
      ([side, sideName]) => {
        const podium = document.getElementById(`${side}-podium`);
        const isFirst = isDraw || champion == side;

        podium.classList.toggle("first", champion == side);
        podium.classList.toggle("second", !isFirst);
        podium.querySelector(".step").replaceChildren(
          this.createElement(document, "span", {
            className: "step-number",
            textContent: isFirst ? "1º" : "2º",
          }),
          this.createElement(document, "span", {
            className: "step-name",
            textContent: sideName,
          }),
        );

        return podium;
      },
    );
    starCard.hidden = !bestCard;

    if (bestCard) {
      const wins = `${summary.bestCardWins} ${summary.bestCardWins == 1 ? "rodada" : "rodadas"}`;

      document
        .getElementById("star-front")
        .replaceChildren(this.renderCard(document, bestCard));
      document.getElementById("star-text").textContent =
        `${bestCard.name}, ${bestCard.sport}: venceu ${wins}`;
      document.getElementById("star-mascot").hidden = false;
      document.getElementById("star-mascot").src = bestCard.images.mascot;
    }

    portrait.alt = rival.name;
    portrait.src = rival.images[expression];
    balloon.hidden = !line;
    balloon.textContent = line?.text ?? "";
    this.renderSticker(document, newCards, albums, summary.wins);

    if (line) {
      OPERATION.listen.playLine(line);
    }

    OPERATION.listen.playEffect(
      { player: "match-win", rival: "match-loss", draw: "match-draw" }[
        champion
      ],
    );

    return document.getElementById("ending");
  },

  async playMatch(document, match, signal) {
    const { pace } = await OPERATION.listen.getSetting();
    const pauseBeforeEnding = 300;

    if (PROCEDURE.rule.getChampion(match) != "") {
      await INSTRUMENT.timer.wait(
        pauseBeforeEnding * pace,
        () => signal.aborted,
      );

      signal.throwIfAborted();

      await this.renderEnding(document, match);
      this.showScreen(document, "ending");
      this.execute(document, () => this.syncAlbum(document));
      document.getElementById("rematch").focus({ preventScroll: true });

      return true;
    }

    const turn = new document.defaultView.AbortController();

    signal.addEventListener("abort", () => turn.abort(), {
      signal: turn.signal,
    });
    await this.speak(document, match, "before", signal);

    signal.throwIfAborted();

    await this.dealRound(document, match, signal);

    const answer = this.answer(document, match, "before", turn.signal);

    if (match.turn == "rival") {
      document
        .querySelector('.card[data-place="rival-slot"]')
        .classList.add("thinking");
      await answer;
    }

    const attributeId =
      match.turn == "player"
        ? await this.chooseAttribute(document, signal)
        : "";

    signal.throwIfAborted();

    turn.abort();

    const playedMatch = await OPERATION.play.playRound(match.id, attributeId);
    const { super: isSuper } =
      playedMatch.rounds[playedMatch.rounds.length - 1];

    await this.turnRivalCard(document, playedMatch, signal);

    const speech = this.speak(document, playedMatch, "after", signal);

    if (isSuper) {
      await this.enterSuper(document, signal);
    }

    await this.renderReveal(document, playedMatch, signal);
    await speech;

    signal.throwIfAborted();

    const reaction = new document.defaultView.AbortController();

    signal.addEventListener("abort", () => reaction.abort(), {
      signal: reaction.signal,
    });
    await this.waitNext(
      document,
      playedMatch,
      this.answer(document, playedMatch, "after", reaction.signal),
      signal,
    );
    reaction.abort();
    await this.collectRound(document, playedMatch, signal);

    return this.playMatch(document, playedMatch, signal);
  },

  async openMatch(document, match, signal) {
    await this.renderTable(document, match);

    signal.throwIfAborted();

    this.showScreen(document, "match");
    this.arrangeTable(document);

    if (match.rounds.length == 0) {
      OPERATION.listen.playEffect("whistle");
    }

    return this.playMatch(document, match, signal);
  },

  getZoomPosition(document) {
    const { side } = document.getElementById("zoom").dataset;
    const tableCard = document.querySelector(
      `.card[data-place="${side}-slot"] .front`,
    );
    const zoomCard = document
      .getElementById("zoom-card")
      .getBoundingClientRect();

    if (!tableCard || zoomCard.width == 0) {
      return "";
    }

    const card = tableCard.getBoundingClientRect();
    const x = card.left + card.width / 2 - zoomCard.left - zoomCard.width / 2;
    const y = card.top + card.height / 2 - zoomCard.top - zoomCard.height / 2;

    return `translate(${x}px, ${y}px) scale(${card.width / zoomCard.width})`;
  },

  async openZoom(document, match, side) {
    const page = document.defaultView;
    const zoom = document.getElementById("zoom");
    const zoomCard = document.getElementById("zoom-card");
    const hint = document.getElementById("zoom-hint");
    const [rival] = COMPONENT.asset.getRival([match.rivalId]);
    const tableCard = document.querySelector(
      `.card[data-place="${side}-slot"]`,
    );

    if (!tableCard || !zoom.hidden) {
      return false;
    }

    const [card] = COMPONENT.asset.getCard([tableCard.dataset.card]);
    const canChoose = tableCard.classList.contains("choosing");
    const isRivalTurn =
      match.turn == "rival" && document.getElementById("reveal").hidden;
    const chosenId = tableCard.querySelector(".chosen")?.dataset.attribute;
    const results = ["win", "loss", "draw"].filter((result) =>
      tableCard.classList.contains(result),
    );
    const front = this.renderCard(document, card, "button");

    zoomCard.className = [
      "zoom-card",
      ...(canChoose ? ["choosing"] : []),
      ...(card.super ? ["super"] : []),
      ...results,
    ].join(" ");
    zoomCard.replaceChildren(...front.childNodes);
    [...zoomCard.querySelectorAll(".attribute")].map((button) => {
      button.disabled = !canChoose;
      button.classList.toggle("chosen", button.dataset.attribute == chosenId);

      return button;
    });
    hint.textContent = canChoose
      ? "Toque em um atributo para escolher"
      : isRivalTurn
        ? `Vez ${rival.possessive}: você só olha a carta`
        : `${card.name} · ${card.sport}`;
    zoom.dataset.side = side;
    zoom.hidden = false;
    document.getElementById("board").dispatchEvent(new page.Event("countdown"));

    const position = this.getZoomPosition(document);
    const isReduced = page.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (position != "" && !isReduced) {
      zoomCard.animate([{ transform: position }, { transform: "none" }], {
        duration: 280,
        easing: "cubic-bezier(.2, .8, .3, 1)",
      });
      zoom
        .querySelector(".zoom-backdrop")
        .animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    }

    (canChoose
      ? zoomCard.querySelector(".attribute")
      : document.getElementById("close-zoom")
    ).focus({ preventScroll: true });

    return true;
  },

  async closeZoom(document, isAnimated = true) {
    const page = document.defaultView;
    const zoom = document.getElementById("zoom");
    const zoomCard = document.getElementById("zoom-card");
    const isReduced = page.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (zoom.hidden) {
      return false;
    }

    const position =
      isAnimated && !isReduced ? this.getZoomPosition(document) : "";

    zoomCard.classList.remove("choosing");

    if (position != "") {
      const timing = { duration: 220, easing: "ease-in", fill: "forwards" };
      const animations = [
        zoomCard.animate(
          [{ transform: "none" }, { transform: position }],
          timing,
        ),
        zoom
          .querySelector(".zoom-backdrop")
          .animate([{ opacity: 1 }, { opacity: 0 }], timing),
      ];

      await Promise.all(
        animations.map(({ finished }) => finished.catch(() => undefined)),
      );
      zoom.hidden = true;
      animations.map((animation) => animation.cancel());
    }

    zoom.hidden = true;
    document.getElementById("board").dispatchEvent(new page.Event("countdown"));

    return true;
  },

  renderSetting(document, setting) {
    const channels = {
      musicLevel: "Música",
      soundLevel: "Vozes e efeitos",
    };
    const titles = {
      effects: ["Efeitos ligados", "Efeitos desligados"],
      voices: ["Vozes ligadas", "Vozes desligadas"],
      radio: ["Rádio ligado (narrador e Tião)", "Rádio desligado"],
      autoplay: ["Avançar sozinho: sim", "Avançar sozinho: não"],
    };
    const hasSound =
      setting.musicLevel > 0 ||
      (setting.soundLevel > 0 && (setting.effects || setting.voices));
    const panel = document.getElementById("sound-panel");

    Object.entries(titles).map(([option, [onTitle, offTitle]]) => {
      const button = document.getElementById(`toggle-${option}`);

      button.setAttribute("aria-pressed", String(setting[option]));
      button.title = setting[option] ? onTitle : offTitle;

      return button;
    });
    document
      .getElementById("radio")
      .classList.toggle("turned-off", !setting.radio);
    [...document.querySelectorAll(".sound-button")].map((button) =>
      button.setAttribute("aria-pressed", String(hasSound)),
    );
    [...panel.querySelectorAll(".volume-levels")]
      .filter((group) => group.children.length == 0)
      .map((group) =>
        group.append(
          ...[0, 1, 2, 3, 4, 5].map((level) => {
            const channel = channels[group.dataset.level];
            const button = this.createElement(document, "button", {
              type: "button",
              className:
                level == 0 ? "volume-level volume-mute" : "volume-level",
              innerHTML:
                level == 0
                  ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
                  : "",
            });

            button.dataset.value = String(level);
            button.style.setProperty("--n", String(level));
            button.setAttribute("role", "radio");
            button.setAttribute(
              "aria-label",
              level == 0
                ? `${channel}: desligado`
                : `${channel}: nível ${level}`,
            );

            return button;
          }),
        ),
      );
    [...panel.querySelectorAll(".volume-level")].map((button) => {
      const level = Number(button.dataset.value);
      const currentLevel = setting[button.parentElement.dataset.level];

      button.setAttribute("aria-checked", String(level == currentLevel));
      button.classList.toggle("lit", level > 0 && level <= currentLevel);

      return button;
    });

    return panel;
  },

  async changeSetting(document, changes) {
    const page = document.defaultView;
    const setting = await OPERATION.listen.updateSetting({
      ...(await OPERATION.listen.getSetting()),
      ...changes,
    });

    this.renderSetting(document, setting);
    document.getElementById("board").dispatchEvent(new page.Event("countdown"));

    return setting;
  },

  openSoundPanel(document, button) {
    const margin = 10;
    const page = document.defaultView;
    const panel = document.getElementById("sound-panel");

    [...document.querySelectorAll(".sound-button")].map((soundButton) =>
      soundButton.setAttribute("aria-expanded", String(soundButton == button)),
    );
    panel.hidden = false;

    const anchor = button.getBoundingClientRect();
    const { width, height } = panel.getBoundingClientRect();
    const fitsBelow = anchor.bottom + margin + height <= page.innerHeight;
    const top = fitsBelow
      ? anchor.bottom + margin
      : anchor.top - margin - height;
    const isOnTheLeft = anchor.left < page.innerWidth / 2;
    const left = isOnTheLeft
      ? anchor.left
      : Math.min(anchor.right - width, page.innerWidth - width - margin);

    panel.style.top = `${Math.max(margin, top)}px`;
    panel.style.left = `${Math.max(margin, left)}px`;
    panel
      .querySelector('[aria-checked="true"]')
      ?.focus({ preventScroll: true });

    return panel;
  },

  closeSoundPanel(document) {
    const panel = document.getElementById("sound-panel");
    const button = document.querySelector(
      '.sound-button[aria-expanded="true"]',
    );

    if (panel.hidden) {
      return false;
    }

    panel.hidden = true;
    button?.setAttribute("aria-expanded", "false");
    button?.focus({ preventScroll: true });

    return true;
  },

  async renderAlbumCount(document) {
    const [album] = await OPERATION.collect.getAlbum();
    const cardQuantity = COMPONENT.asset.getCard().length;

    return Object.assign(document.getElementById("home-album-count"), {
      textContent: album
        ? `${album.cards.length}/${cardQuantity}`
        : "sem e-mail",
    });
  },

  async renderHome(document) {
    const { mode, rivalId } = await OPERATION.listen.getSetting();
    const matches = await OPERATION.play.getMatch();
    const player = await OPERATION.collect.getPlayer();

    [...document.querySelectorAll('input[name="mode"]')].map((input) =>
      Object.assign(input, { checked: input.value == mode }),
    );
    [...document.querySelectorAll('input[name="rival"]')].map((input) =>
      Object.assign(input, { checked: input.value == rivalId }),
    );
    await this.renderAlbumCount(document);
    document.getElementById("continue-match").hidden = !matches.some(
      (match) => PROCEDURE.rule.getChampion(match) == "",
    );
    document.getElementById("sign-out").hidden = player.id == "";

    return document.getElementById("home");
  },

  async renderAlbum(document) {
    const { email } = await OPERATION.collect.getPlayer();
    const [album] = await OPERATION.collect.getAlbum();
    const cards = COMPONENT.asset.getCard();
    const list = document.getElementById("album-list");
    const stickers = cards.map((card) => {
      const isPasted = album?.cards.includes(card.id) ?? false;
      const type = card.type == "panc" ? "PANC" : "Hortaliça";
      const sticker = this.createElement(
        document,
        "li",
        {
          className: [
            "sticker",
            ...(isPasted ? ["pasted"] : []),
            ...(card.type == "panc" ? ["panc"] : []),
          ].join(" "),
        },
        [
          this.createElement(document, "span", {
            className: "sticker-number",
            textContent: card.id.padStart(2, "0"),
          }),
          this.createElement(document, "img", {
            alt: "",
            src: isPasted ? card.images.front : card.images.back,
          }),
          this.createElement(document, "span", { className: "sticker-text" }, [
            this.createElement(document, "b", {
              textContent: isPasted ? card.name : "???",
            }),
            this.createElement(document, "small", {
              textContent: isPasted ? `${type} · ${card.sport}` : type,
            }),
            this.createElement(document, "span", {
              textContent: isPasted ? card.trivia : "Ainda não colada.",
            }),
          ]),
        ],
      );

      if (!isPasted) {
        sticker.setAttribute(
          "aria-label",
          `Figurinha ${card.id}: ainda não colada`,
        );
      }

      return sticker;
    });

    list.replaceChildren(...stickers);
    document.getElementById("album-count").textContent =
      `${album?.cards.length ?? 0}/${cards.length}`;
    document.getElementById("album-with-email").hidden = !album;
    document.getElementById("album-without-email").hidden = Boolean(album);
    document.getElementById("album-email").textContent = email;

    return list;
  },

  renderSticker(document, newCards, albums, wins) {
    const mostNames = 3;
    const cards = COMPONENT.asset.getCard();
    const [album] = albums;
    const notice = document.getElementById("new-sticker");
    const image = document.getElementById("new-sticker-image");
    const title = document.getElementById("new-sticker-title");
    const text = document.getElementById("new-sticker-text");
    const names = newCards.map(({ name }) => name);
    const quantity = newCards.length;
    const list =
      quantity > mostNames
        ? `${names.slice(0, 2).join(", ")} e mais ${quantity - 2}`
        : new Intl.ListFormat("pt-BR").format(names);

    if (!album) {
      notice.hidden = wins == 0;
      image.src = cards[0].images.back;
      title.textContent = "Sem e-mail, sem figurinhas";
      text.textContent =
        "Coloque seu e-mail no cadastro para colecionar as cartas que vencem rodadas.";

      return notice;
    }

    notice.hidden = quantity == 0;

    if (quantity == 0) {
      return notice;
    }

    image.src = newCards[0].images.front;
    title.textContent =
      quantity == 1 ? "Figurinha nova!" : `${quantity} figurinhas novas!`;
    text.textContent = `${list} ${quantity == 1 ? "entrou" : "entraram"} no seu álbum · ${album.cards.length}/${cards.length}`;

    return notice;
  },

  async syncAlbum(document) {
    await OPERATION.collect.syncAlbum();

    if (!document.getElementById("album").hidden) {
      await this.renderAlbum(document);
    }

    return this.renderAlbumCount(document);
  },

  async openSignUp(document) {
    const { name } = await OPERATION.listen.getSetting();

    document.getElementById("name-field").value = name;
    document.getElementById("email-field").value = "";
    document.getElementById("consent-field").checked = false;
    document.getElementById("sign-up-error").hidden = true;

    return this.showScreen(document, "sign-up");
  },

  async enter(document) {
    const page = document.defaultView;
    const { id } = await OPERATION.collect.getPlayer();

    if (id == "") {
      return this.openSignUp(document);
    }

    document.dispatchEvent(new page.Event("session"));
    await this.renderHome(document);
    this.execute(document, () => this.syncAlbum(document));

    return this.showScreen(document, "home");
  },

  renderImages(document) {
    const [card] = COMPONENT.asset.getCard();

    document.documentElement.style.setProperty(
      "--card-back",
      `url("${card.images.back}")`,
    );

    return [...document.querySelectorAll("img[data-image]")].map((image) => {
      const { cardId, rivalId, image: name } = image.dataset;
      const [owner] = cardId
        ? COMPONENT.asset.getCard([cardId])
        : COMPONENT.asset.getRival([rivalId]);

      return Object.assign(image, { src: owner.images[name] });
    });
  },

  async listen(document) {
    const page = document.defaultView;
    const leaveButton = document.getElementById("leave");
    const soundPanel = document.getElementById("sound-panel");
    let playing = new page.AbortController();
    let playedMatchId = "";
    let panelClosedAt = 0;
    let leavingTimers = [];
    let signOutTimers = [];
    let resizeTimers = [];

    this.renderImages(document);

    const isLoaded = await this.execute(document, async () =>
      INSTRUMENT.memory.loadMemory(),
    );

    if (!isLoaded) {
      document.getElementById("error").textContent =
        "Este navegador não deixou guardar dados: o jogo vale só nesta visita.";
    }

    const setting = await OPERATION.listen.getSetting();
    const finishedMatchIds = (await OPERATION.play.getMatch())
      .filter((match) => PROCEDURE.rule.getChampion(match) != "")
      .map(({ id }) => id);
    const actions = {
      play: async () => {
        const mode = document.querySelector('input[name="mode"]:checked').value;
        const rivalId = document.querySelector(
          'input[name="rival"]:checked',
        ).value;

        playing.abort();

        const oldMatches = await OPERATION.play.getMatch();

        if (oldMatches.length > 0) {
          await OPERATION.play.deleteMatch(oldMatches.map(({ id }) => id));
        }

        const match = await OPERATION.play.startMatch(mode, rivalId);

        playing = new page.AbortController();
        playedMatchId = match.id;
        await this.openMatch(document, match, playing.signal);
      },
      "continue-match": async () => {
        const [match] = (await OPERATION.play.getMatch()).filter(
          (storedMatch) => PROCEDURE.rule.getChampion(storedMatch) == "",
        );

        playing.abort();
        playing = new page.AbortController();
        playedMatchId = match.id;
        await this.openMatch(document, match, playing.signal);
      },
      rematch: async () => {
        OPERATION.listen.stopLine();
        await this.renderHome(document);
        await actions.play();
      },
      "change-rival": async () => {
        OPERATION.listen.stopLine();
        await this.renderHome(document);
        this.showScreen(document, "home");
        document.querySelector('input[name="rival"]:checked').focus();
      },
      finish: async () => {
        playing.abort();
        OPERATION.listen.stopLine();

        const [match] = await OPERATION.play.getMatch([playedMatchId]);

        if (match) {
          await OPERATION.play.deleteMatch([match.id]);
        }

        this.showScreen(document, "showcase");
      },
      "sign-out": async () => {
        await OPERATION.collect.signOut();
        document.dispatchEvent(new page.Event("session"));
        this.showScreen(document, "showcase");
      },
      leave: async () => {
        const confirmationTime = 3000;
        const isConfirmed = leaveButton.classList.contains("confirming");

        leavingTimers.map((timer) => INSTRUMENT.timer.clearTimer(timer));
        leavingTimers = isConfirmed
          ? []
          : [
              INSTRUMENT.timer.setTimer(
                INSTRUMENT.timer.getTime() + confirmationTime,
                () => {
                  leaveButton.classList.remove("confirming");
                  leaveButton.setAttribute("aria-label", "Sair da partida");
                },
              ),
            ];
        leaveButton.classList.toggle("confirming", !isConfirmed);
        leaveButton.setAttribute(
          "aria-label",
          isConfirmed
            ? "Sair da partida"
            : "Toque de novo para sair da partida",
        );

        if (isConfirmed) {
          await actions.finish();
        }
      },
      "open-album": async () => {
        await this.renderAlbum(document);
        this.showScreen(document, "album");
        document.getElementById("close-album").focus({ preventScroll: true });
      },
      "close-album": async () => {
        await this.renderHome(document);
        this.showScreen(document, "home");
        document.getElementById("open-album").focus();
      },
      "album-sign-up": () => this.openSignUp(document),
      "skip-sign-up": async () => {
        const { name } = await OPERATION.listen.getSetting();

        await OPERATION.collect.signUp(name, {
          id: "player",
          email: "",
          consent: false,
        });
        await this.enter(document);
      },
      "close-zoom": () => this.closeZoom(document),
      ...Object.fromEntries(
        ["effects", "voices", "radio", "autoplay"].map((option) => [
          `toggle-${option}`,
          async () => {
            const oldSetting = await OPERATION.listen.getSetting();
            const radio = document.getElementById("radio");

            await this.changeSetting(document, {
              [option]: !oldSetting[option],
            });

            if (option != "autoplay") {
              OPERATION.listen.playEffect("choose");
            }

            if (option != "radio" || !oldSetting.radio) {
              return;
            }

            if (radio.classList.contains("speaking")) {
              OPERATION.listen.stopLine();
            }

            this.hideRadio(document);
          },
        ]),
      ),
    };

    if (finishedMatchIds.length > 0) {
      await OPERATION.play.deleteMatch(finishedMatchIds);
    }

    this.renderFan(document, "showcase-fan", ["10", "29", "24", "11", "25"]);
    this.renderFan(document, "home-fan", ["10", "29", "24", "11"]);
    this.renderSetting(document, setting);

    ["pointerdown", "keydown"].map((touch) =>
      document.addEventListener(touch, () => OPERATION.listen.unlockSound(), {
        capture: true,
      }),
    );

    ["session", "pointerdown", "keydown"].map((event) =>
      document.addEventListener(
        event,
        async () => {
          const isExpired = await OPERATION.collect.expirePlayer();

          if (isExpired) {
            playing.abort();
            OPERATION.listen.stopLine();
            this.closeZoom(document);
            this.showScreen(document, "showcase");
          } else if (event != "session") {
            await OPERATION.collect.renewPlayer();
          }

          const { id, expiresAt } = await OPERATION.collect.getPlayer();

          signOutTimers.map((timer) => INSTRUMENT.timer.clearTimer(timer));
          signOutTimers =
            id == ""
              ? []
              : [
                  INSTRUMENT.timer.setTimer(expiresAt, () =>
                    document.dispatchEvent(new page.Event("session")),
                  ),
                ];
        },
        { capture: true },
      ),
    );

    Object.entries(actions).map(([id, action]) =>
      document
        .getElementById(id)
        .addEventListener("click", () => this.execute(document, action)),
    );

    document
      .getElementById("sign-up-form")
      .addEventListener("submit", async (event) => {
        event.preventDefault();

        const player = await this.execute(
          document,
          () =>
            OPERATION.collect.signUp(
              document.getElementById("name-field").value,
              {
                id: "player",
                email: document.getElementById("email-field").value,
                consent: document.getElementById("consent-field").checked,
              },
            ),
          "sign-up-error",
        );

        if (player) {
          await this.enter(document);
        }
      });

    document.getElementById("showcase").addEventListener("click", () => {
      const timeAfterClosingPanel = 400;

      if (INSTRUMENT.timer.getTime() - panelClosedAt > timeAfterClosingPanel) {
        this.execute(document, () => this.enter(document));
      }
    });

    document.addEventListener("keydown", ({ key, repeat }) => {
      const isShowcase = !document.getElementById("showcase").hidden;

      if (key == "Escape") {
        this.closeZoom(document);
        this.closeSoundPanel(document);

        return;
      }

      if (isShowcase && soundPanel.hidden && !repeat && key != "Tab") {
        this.execute(document, () => this.enter(document));
      }
    });

    [...document.querySelectorAll(".sound-button")].map((button) =>
      button.addEventListener("click", (event) => {
        const isOpen = button.getAttribute("aria-expanded") == "true";

        event.stopPropagation();

        return isOpen
          ? this.closeSoundPanel(document)
          : this.openSoundPanel(document, button);
      }),
    );

    document.addEventListener("pointerdown", ({ target }) => {
      if (
        !soundPanel.hidden &&
        !target.closest("#sound-panel, .sound-button")
      ) {
        this.closeSoundPanel(document);
        panelClosedAt = INSTRUMENT.timer.getTime();
      }
    });

    soundPanel.addEventListener("click", ({ target }) => {
      const button = target.closest(".volume-level");

      if (button) {
        this.execute(document, async () => {
          await this.changeSetting(document, {
            [button.parentElement.dataset.level]: Number(button.dataset.value),
          });

          if (button.parentElement.dataset.level == "soundLevel") {
            OPERATION.listen.playEffect("choose");
          }
        });
      }
    });

    document.getElementById("card-layer").addEventListener(
      "click",
      (event) => {
        const card = event.target.closest(".card.on-table:not(.face-down)");

        if (card && this.isTouch(document)) {
          event.stopPropagation();
          this.execute(document, async () => {
            const [match] = await OPERATION.play.getMatch([playedMatchId]);

            await this.openZoom(
              document,
              match,
              card.dataset.place.replace("-slot", ""),
            );
          });
        }
      },
      { capture: true },
    );

    document
      .querySelector(".zoom-backdrop")
      .addEventListener("click", () => this.closeZoom(document));
    document
      .getElementById("zoom-card")
      .addEventListener("click", ({ target }) => {
        const isChoosing = target.closest(".zoom-card.choosing");

        if (!isChoosing || target.closest(".attribute")) {
          this.closeZoom(document);
        }
      });

    ["mascot", "star-mascot"].map((id) =>
      document
        .getElementById(id)
        .addEventListener("error", ({ target }) =>
          Object.assign(target, { hidden: true }),
        ),
    );

    page.addEventListener("resize", () => {
      const timeAfterResize = 80;

      this.closeSoundPanel(document);
      resizeTimers.map((timer) => INSTRUMENT.timer.clearTimer(timer));
      resizeTimers = [
        INSTRUMENT.timer.setTimer(
          INSTRUMENT.timer.getTime() + timeAfterResize,
          () => this.arrangeTable(document),
        ),
      ];
    });

    INSTRUMENT.memory.watchMemory(() =>
      this.execute(document, async () => {
        INSTRUMENT.memory.loadMemory();
        this.renderSetting(document, await OPERATION.listen.getSetting());
      }),
    );

    COMPONENT.asset
      .getCard()
      .map(({ images }) =>
        this.createElement(document, "img", { src: images.blank }),
      );
    this.showScreen(document, "showcase");
    document.dispatchEvent(new page.Event("session"));

    return Boolean(isLoaded);
  },
};

export default web;

if (typeof window != "undefined") {
  INSTRUMENT.memory.setContext({
    mode: "dev",
    spreadsheet: process.env.SPREADSHEET,
    clockOffset: 0,
  });
  COMPONENT.asset.updateAsset(process.env.ASSETS);
  web.listen(document);
}
