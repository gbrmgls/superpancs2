import type { MODEL } from "./index.ts";

export type APPLICATION = {
  web: {
    execute: <Result>(
      document: Document,
      operation: () => Result | Promise<Result>,
      errorId?: string,
    ) => Promise<Result | false>;
    createElement: (
      document: Document,
      tag: string,
      properties?: { [property: string]: any },
      children?: (Node | string)[],
    ) => HTMLElement;
    restartAnimation: (element: Element, className: string) => Element;
    isTouch: (document: Document) => boolean;
    isSideBySide: (document: Document) => boolean;
    showScreen: (document: Document, screen: string) => HTMLElement;
    renderCard: (
      document: Document,
      card: MODEL["Data"]["Card"],
      tag?: "span" | "button",
    ) => HTMLElement;
    renderFan: (
      document: Document,
      fanId: string,
      cardIds: MODEL["Data"]["Card"]["id"][],
    ) => HTMLElement;
    renderTableCard: (
      document: Document,
      card: MODEL["Data"]["Card"],
      side: "player" | "rival",
    ) => HTMLElement;
    renderPile: (
      document: Document,
      pile: "player" | "rival" | "basket",
      quantity: number,
    ) => HTMLElement;
    renderScoreboard: (
      document: Document,
      match: MODEL["Data"]["Match"],
    ) => HTMLElement;
    renderTable: (
      document: Document,
      match: MODEL["Data"]["Match"],
    ) => Promise<HTMLElement>;
    renderTurn: (
      document: Document,
      match: MODEL["Data"]["Match"],
    ) => HTMLElement;
    getPosition: (document: Document, place: string, cardId?: string) => string;
    moveCard: (
      document: Document,
      element: HTMLElement,
      place: string,
      options?: { turn?: "front" | "back"; duration?: number; delay?: number },
    ) => Promise<HTMLElement>;
    dealRound: (
      document: Document,
      match: MODEL["Data"]["Match"],
      signal: AbortSignal,
    ) => Promise<boolean>;
    chooseAttribute: (
      document: Document,
      signal: AbortSignal,
    ) => Promise<MODEL["Data"]["Attribute"]["id"]>;
    turnRivalCard: (
      document: Document,
      match: MODEL["Data"]["Match"],
      signal: AbortSignal,
    ) => Promise<boolean>;
    enterSuper: (document: Document, signal: AbortSignal) => Promise<boolean>;
    renderReveal: (
      document: Document,
      match: MODEL["Data"]["Match"],
      signal: AbortSignal,
    ) => Promise<boolean>;
    arrangeReveal: (document: Document) => HTMLElement;
    arrangeTable: (document: Document) => boolean;
    collectRound: (
      document: Document,
      match: MODEL["Data"]["Match"],
      signal: AbortSignal,
    ) => Promise<boolean>;
    renderLine: (
      document: Document,
      line: MODEL["Data"]["Line"],
    ) => HTMLElement;
    hideRadio: (document: Document) => HTMLElement;
    speak: (
      document: Document,
      match: MODEL["Data"]["Match"],
      moment: "before" | "after",
      signal: AbortSignal,
    ) => Promise<boolean>;
    answer: (
      document: Document,
      match: MODEL["Data"]["Match"],
      moment: "before" | "after",
      signal: AbortSignal,
    ) => Promise<boolean>;
    waitNext: (
      document: Document,
      match: MODEL["Data"]["Match"],
      reply: Promise<boolean>,
      signal: AbortSignal,
    ) => Promise<boolean>;
    renderEnding: (
      document: Document,
      match: MODEL["Data"]["Match"],
    ) => Promise<HTMLElement>;
    playMatch: (
      document: Document,
      match: MODEL["Data"]["Match"],
      signal: AbortSignal,
    ) => Promise<boolean>;
    openMatch: (
      document: Document,
      match: MODEL["Data"]["Match"],
      signal: AbortSignal,
    ) => Promise<boolean>;
    getZoomPosition: (document: Document) => string;
    openZoom: (
      document: Document,
      match: MODEL["Data"]["Match"],
      side: "player" | "rival",
    ) => Promise<boolean>;
    closeZoom: (document: Document, isAnimated?: boolean) => Promise<boolean>;
    renderSetting: (
      document: Document,
      setting: MODEL["Data"]["Setting"],
    ) => HTMLElement;
    changeSetting: (
      document: Document,
      changes: { [option: string]: boolean | number },
    ) => Promise<MODEL["Data"]["Setting"]>;
    openSoundPanel: (document: Document, button: HTMLElement) => HTMLElement;
    closeSoundPanel: (document: Document) => boolean;
    renderAlbumCount: (document: Document) => Promise<HTMLElement>;
    renderHome: (document: Document) => Promise<HTMLElement>;
    renderAlbum: (document: Document) => Promise<HTMLElement>;
    renderSticker: (
      document: Document,
      newCards: MODEL["Data"]["Card"][],
      albums: MODEL["Data"]["Album"][],
      wins: number,
    ) => HTMLElement;
    syncAlbum: (document: Document) => Promise<HTMLElement>;
    openSignUp: (document: Document) => Promise<HTMLElement>;
    enter: (document: Document) => Promise<HTMLElement>;
    renderImages: (document: Document) => HTMLImageElement[];
    listen: (document: Document) => Promise<boolean>;
    getAsset: (folder: string) => MODEL["Data"]["Asset"];
    getFile: (
      folder: string,
      spreadsheet: string,
      minify?: boolean,
    ) => Promise<string>;
    run: () => Promise<boolean>;
  };
};
