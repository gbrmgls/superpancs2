import type { MODEL } from "./index.ts";

export type INSTRUMENT = {
  memory: {
    memory: MODEL["Data"]["Memory"];
    setMemory(dataType: string, data: any[]): any[];
    getMemory(dataType: string, dataIds?: string[]): any[];
    loadMemory(): boolean;
    saveMemory(): boolean;
    watchMemory(callback: () => void): { close: () => void };
    setContext(context: MODEL["Data"]["Context"]): MODEL["Data"]["Context"];
    getContext(): MODEL["Data"]["Context"];
  };
  storage: {
    getStorage(storageId: string, dataType: string): any[];
    updateStorage(storageId: string, data: MODEL["Data"]["Memory"]): boolean;
    watchStorage(
      storageId: string,
      callback: () => void,
    ): { close: () => void };
  };
  timer: {
    setTime(time?: number): number;
    getTime(): number;
    wait(
      duration: number,
      condition?: () => boolean | Promise<boolean>,
    ): Promise<boolean>;
    setTimer(time: number, callback: () => void): MODEL["Data"]["Timer"];
    clearTimer(timer: MODEL["Data"]["Timer"]): boolean;
  };
  speaker: {
    output: {
      contexts: AudioContext[];
      channels: { [channel: string]: GainNode };
      buffers: { [path: string]: AudioBuffer };
      sounds: {
        id: string;
        channel: string;
        path: string;
        sources: AudioBufferSourceNode[];
      }[];
    };
    unlockSpeaker(): boolean;
    setVolume(
      channel: "sound" | "voice" | "music" | "background",
      volume: number,
      smoothness: number,
      delay?: number,
    ): number;
    loadSound(path: string): Promise<boolean>;
    playSound(
      channel: "sound" | "voice" | "music",
      path: string,
      loopDuration?: number,
    ): Promise<boolean>;
    getSound(channel: "sound" | "voice" | "music"): string[];
    stopSound(channel: "sound" | "voice" | "music"): boolean;
  };
  spreadsheet: {
    sendPlayer(
      name: MODEL["Data"]["Setting"]["name"],
      player: MODEL["Data"]["Player"],
    ): Promise<boolean>;
    sendSticker(
      player: MODEL["Data"]["Player"],
      cardIds: MODEL["Data"]["Card"]["id"][],
    ): Promise<boolean>;
    getSticker(
      player: MODEL["Data"]["Player"],
    ): Promise<MODEL["Data"]["Card"]["id"][]>;
  };
};
