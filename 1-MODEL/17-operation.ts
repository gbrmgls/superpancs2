import type { MODEL } from "./index.ts";

export type OPERATION = {
  play: {
    startMatch(
      mode: MODEL["Data"]["Match"]["mode"],
      rivalId: MODEL["Data"]["Rival"]["id"],
      seed?: string,
    ): Promise<MODEL["Data"]["Match"]>;
    getMatch(
      matchIds?: MODEL["Data"]["Match"]["id"][],
    ): Promise<MODEL["Data"]["Match"][]>;
    playRound(
      matchId: MODEL["Data"]["Match"]["id"],
      attributeId?: MODEL["Data"]["Attribute"]["id"] | "",
    ): Promise<MODEL["Data"]["Match"]>;
    deleteMatch(matchIds: MODEL["Data"]["Match"]["id"][]): Promise<boolean>;
    getBroadcast(
      matchId: MODEL["Data"]["Match"]["id"],
      moment: "before" | "after",
    ): Promise<MODEL["Data"]["Line"][]>;
    getRivalLine(
      matchId: MODEL["Data"]["Match"]["id"],
      moment: "before" | "after" | "end",
    ): Promise<MODEL["Data"]["Line"][]>;
  };
  listen: {
    getSetting(): Promise<MODEL["Data"]["Setting"]>;
    updateSetting(
      setting: MODEL["Data"]["Setting"],
    ): Promise<MODEL["Data"]["Setting"]>;
    unlockSound(): Promise<boolean>;
    playEffect(effect: string): Promise<boolean>;
    playLine(line: MODEL["Data"]["Line"]): Promise<boolean>;
    stopLine(): Promise<boolean>;
    playMusic(mood: MODEL["Data"]["Music"]["mood"]): Promise<boolean>;
  };
  collect: {
    signUp(
      name: MODEL["Data"]["Setting"]["name"],
      player: MODEL["Data"]["Player"],
    ): Promise<MODEL["Data"]["Player"]>;
    signOut(): Promise<boolean>;
    renewPlayer(): Promise<MODEL["Data"]["Player"]>;
    expirePlayer(): Promise<boolean>;
    getPlayer(): Promise<MODEL["Data"]["Player"]>;
    getAlbum(): Promise<MODEL["Data"]["Album"][]>;
    syncAlbum(): Promise<MODEL["Data"]["Album"][]>;
    pasteSticker(
      matchId: MODEL["Data"]["Match"]["id"],
    ): Promise<MODEL["Data"]["Card"][]>;
  };
};
