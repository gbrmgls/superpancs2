import type { MODEL } from "./index.ts";

export type PROCEDURE = {
  test: {
    runTest(test: MODEL["Data"]["Test"]): Promise<string>;
  };
  conversion: {
    argsToJson(
      args: string[],
      keys?: string[],
    ): {
      [key: string]: boolean | string | string[];
    };
    textToHash(text: string): number;
    fillText(text: string, values: { [name: string]: string | number }): string;
    roundToText(
      round: MODEL["Data"]["Round"],
      rival: MODEL["Data"]["Rival"],
      attributes: MODEL["Data"]["Attribute"][],
      cards: MODEL["Data"]["Card"][],
    ): string;
    endingToText(
      match: MODEL["Data"]["Match"],
      rival: MODEL["Data"]["Rival"],
    ): string;
  };
  random: {
    getRandom(seed: string): number;
    shuffle(items: string[], seed: string): string[];
  };
  rule: {
    isSuperWin(
      card: MODEL["Data"]["Card"],
      otherCard: MODEL["Data"]["Card"],
    ): boolean;
    compareCards(
      playerCard: MODEL["Data"]["Card"],
      rivalCard: MODEL["Data"]["Card"],
      attributeId: MODEL["Data"]["Attribute"]["id"],
    ): MODEL["Data"]["Round"]["winner"];
    dealCards(
      match: MODEL["Data"]["Match"],
      cards: MODEL["Data"]["Card"][],
    ): MODEL["Data"]["Match"];
    playRound(
      match: MODEL["Data"]["Match"],
      attributeId: MODEL["Data"]["Attribute"]["id"],
      cards: MODEL["Data"]["Card"][],
    ): MODEL["Data"]["Match"];
    getRoundLimit(mode: MODEL["Data"]["Match"]["mode"]): number;
    getChampion(
      match: MODEL["Data"]["Match"],
    ): MODEL["Data"]["Round"]["winner"] | "";
    getSummary(
      match: MODEL["Data"]["Match"],
      cards: MODEL["Data"]["Card"][],
    ): MODEL["Data"]["Summary"];
    getWinChance(
      card: MODEL["Data"]["Card"],
      attributeId: MODEL["Data"]["Attribute"]["id"],
      cards: MODEL["Data"]["Card"][],
    ): number;
    getBestAttribute(
      card: MODEL["Data"]["Card"],
      attributes: MODEL["Data"]["Attribute"][],
      cards: MODEL["Data"]["Card"][],
    ): MODEL["Data"]["Attribute"]["id"];
  };
  sound: {
    getStreak(match: MODEL["Data"]["Match"]): number;
    getEvent(
      match: MODEL["Data"]["Match"],
      moment: "before" | "after" | "end",
      cards: MODEL["Data"]["Card"][],
    ): string;
    getMood(match: MODEL["Data"]["Match"]): "ahead" | "even" | "behind";
    getExpression(
      match: MODEL["Data"]["Match"],
      moment: "before" | "after" | "end",
    ): "neutral" | "thinking" | "celebrating" | "frustrated";
    getSoundVolume(level: number): number;
    getMusicVolume(level: number, mood: MODEL["Data"]["Music"]["mood"]): number;
  };
};
