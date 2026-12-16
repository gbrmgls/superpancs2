import type { MODEL } from "./index.ts";

export type COMPONENT = {
  match: {
    createMatch(quantity?: number): MODEL["Data"]["Match"][];
    getMatch(
      matchIds?: MODEL["Data"]["Match"]["id"][],
    ): MODEL["Data"]["Match"][];
    updateMatch(matches: MODEL["Data"]["Match"][]): MODEL["Data"]["Match"][];
    deleteMatch(matchIds: MODEL["Data"]["Match"]["id"][]): boolean;
  };
  speech: {
    pickLine(
      lines: MODEL["Data"]["Line"][],
      seed: string,
    ): MODEL["Data"]["Line"];
  };
  setting: {
    getSetting(): MODEL["Data"]["Setting"];
    updateSetting(setting: MODEL["Data"]["Setting"]): MODEL["Data"]["Setting"];
  };
  player: {
    getPlayer(): MODEL["Data"]["Player"];
    updatePlayer(player: MODEL["Data"]["Player"]): MODEL["Data"]["Player"];
  };
  album: {
    getAlbum(
      albumIds?: MODEL["Data"]["Album"]["id"][],
    ): MODEL["Data"]["Album"][];
    updateAlbum(albums: MODEL["Data"]["Album"][]): MODEL["Data"]["Album"][];
  };
  asset: {
    updateAsset(asset: MODEL["Data"]["Asset"]): MODEL["Data"]["Asset"];
    getAttribute(attributeIds?: string[]): MODEL["Data"]["Attribute"][];
    getCard(cardIds?: string[]): MODEL["Data"]["Card"][];
    getRival(rivalIds?: string[]): MODEL["Data"]["Rival"][];
    getSound(soundIds?: string[]): MODEL["Data"]["Sound"][];
    getLine(
      speaker: MODEL["Data"]["Line"]["speaker"],
      event: string,
      group?: string,
    ): MODEL["Data"]["Line"][];
  };
};
