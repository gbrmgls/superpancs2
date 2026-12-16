export type Data = {
  Context: {
    mode: "test" | "dev" | "";
    spreadsheet: string;
    clockOffset: number;
  };
  Timer: {
    id: string;
    time: number;
    timeout: number;
  };
  Attribute: {
    id: "protein" | "carbohydrate" | "fiber" | "calories";
    name: string;
    label: string;
    unit: string;
    shortUnit: string;
    gain: string;
  };
  Card: {
    id: string;
    name: string;
    sport: string;
    type: "common" | "panc";
    super: boolean;
    trivia: string;
    images: { front: string; blank: string; back: string; mascot: string };
    values: { [attributeId in Data["Attribute"]["id"]]: number };
  };
  Rival: {
    id: "seu-ze" | "dona-cida";
    name: string;
    possessive: string;
    pronoun: "ele" | "ela";
    turnName: string;
    level: "easy" | "hard";
    levelName: string;
    images: {
      neutral: string;
      thinking: string;
      celebrating: string;
      frustrated: string;
    };
  };
  Line: {
    id: string;
    speaker: "ticker" | "narrator" | "commentator" | Data["Rival"]["id"];
    event: string;
    group: string;
    text: string;
    audio: string;
  };
  Sound: {
    id: string;
    audio: string;
    loopDuration: number;
  };
  Round: {
    attributeId: Data["Attribute"]["id"];
    chooser: "player" | "rival";
    playerCard: Data["Card"]["id"];
    rivalCard: Data["Card"]["id"];
    winner: "player" | "rival" | "draw";
    super: boolean;
    wonCards: Data["Card"]["id"][];
  };
  Match: {
    id: string;
    mode: "quick" | "classic";
    rivalId: Data["Rival"]["id"];
    seed: string;
    turn: "player" | "rival";
    playerCards: Data["Card"]["id"][];
    rivalCards: Data["Card"]["id"][];
    basket: Data["Card"]["id"][];
    rounds: Data["Round"][];
  };
  Summary: {
    wins: number;
    losses: number;
    draws: number;
    superWins: number;
    bestMargin: number;
    bestAttributeId: Data["Attribute"]["id"] | "";
    bestCard: Data["Card"]["id"];
    bestCardWins: number;
  };
  Setting: {
    id: string;
    name: string;
    mode: Data["Match"]["mode"];
    rivalId: Data["Rival"]["id"];
    effects: boolean;
    voices: boolean;
    radio: boolean;
    autoplay: boolean;
    musicLevel: number;
    soundLevel: number;
    pace: number;
  };
  Player: {
    id: string;
    email: string;
    consent: boolean;
    expiresAt: number;
  };
  Album: {
    id: string;
    cards: Data["Card"]["id"][];
  };
  Asset: {
    attributes: Data["Attribute"][];
    cards: Data["Card"][];
    rivals: Data["Rival"][];
    lines: Data["Line"][];
    sounds: Data["Sound"][];
  };
  Music: {
    id: string;
    mood: "showcase" | "menu" | "match";
  };
  Memory: {
    [type: string]: any[];
  };
  Test: {
    [layer: string]: {
      [slice: string]: {
        [method: string]: () => Promise<
          | {
              [assertion: string]: boolean;
            }
          | {}
        >;
      };
    };
  };
};
