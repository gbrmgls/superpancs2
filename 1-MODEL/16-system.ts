import type { MODEL } from "./index.ts";

export type SYSTEM = {
  game: {
    startMatch(
      mode: MODEL["Data"]["Match"]["mode"],
      rivalId: MODEL["Data"]["Rival"]["id"],
      seed?: string,
    ): MODEL["Data"]["Match"];
    getMatch(
      matchIds?: MODEL["Data"]["Match"]["id"][],
    ): MODEL["Data"]["Match"][];
    playRound(
      matchId: MODEL["Data"]["Match"]["id"],
      attributeId?: MODEL["Data"]["Attribute"]["id"] | "",
    ): MODEL["Data"]["Match"];
    deleteMatch(matchIds: MODEL["Data"]["Match"]["id"][]): boolean;
  };
  sound: {
    getBroadcast(
      matchId: MODEL["Data"]["Match"]["id"],
      moment: "before" | "after",
    ): MODEL["Data"]["Line"][];
    getRivalLine(
      matchId: MODEL["Data"]["Match"]["id"],
      moment: "before" | "after" | "end",
    ): MODEL["Data"]["Line"][];
    getSetting(): MODEL["Data"]["Setting"];
    updateSetting(setting: MODEL["Data"]["Setting"]): MODEL["Data"]["Setting"];
    unlockSound(): boolean;
    playEffect(effect: string): Promise<boolean>;
    playLine(line: MODEL["Data"]["Line"]): Promise<boolean>;
    stopLine(): boolean;
    playMusic(mood: MODEL["Data"]["Music"]["mood"]): boolean;
  };
  collection: {
    signUp(
      name: MODEL["Data"]["Setting"]["name"],
      player: MODEL["Data"]["Player"],
    ): MODEL["Data"]["Player"];
    signOut(): boolean;
    renewPlayer(): MODEL["Data"]["Player"];
    expirePlayer(): boolean;
    getPlayer(): MODEL["Data"]["Player"];
    getAlbum(): MODEL["Data"]["Album"][];
    syncAlbum(): Promise<MODEL["Data"]["Album"][]>;
    pasteSticker(
      matchId: MODEL["Data"]["Match"]["id"],
    ): MODEL["Data"]["Card"][];
  };
};
