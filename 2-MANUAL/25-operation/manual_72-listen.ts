import type { MODEL } from "../../1-MODEL/index.ts";

const listen = (
  layer: MODEL["OPERATION"],
  {
    PROCEDURE,
    INSTRUMENT,
    COMPONENT,
    SYSTEM,
  }: {
    PROCEDURE: MODEL["PROCEDURE"];
    INSTRUMENT: MODEL["INSTRUMENT"];
    COMPONENT: MODEL["COMPONENT"];
    SYSTEM: MODEL["SYSTEM"];
  },
): ReturnType<MODEL["MANUAL"]["OPERATION"]>["listen"] => ({
  getSetting: async () => {
    return {
      getSetting:
        JSON.stringify(await layer.listen.getSetting()) ==
        JSON.stringify(SYSTEM.sound.getSetting()),
    };
  },
  updateSetting: async () => {
    const originalSetting = await layer.listen.getSetting();
    const invalidSettings = [
      undefined,
      ...[
        { name: 1 },
        { mode: "long" },
        { rivalId: "tiao" },
        { radio: "yes" },
        { musicLevel: 6 },
        { soundLevel: 1.5 },
        { pace: -1 },
        { pace: undefined },
      ].map((changes) => ({ ...originalSetting, ...changes })),
    ] as any[];

    try {
      const invalidSettingErrors = await Promise.all(
        invalidSettings.map((setting) =>
          layer.listen.updateSetting(setting).catch((error) => error),
        ),
      );

      await layer.listen.updateSetting({
        ...originalSetting,
        autoplay: !originalSetting.autoplay,
        pace: 0.5,
        unknown: true,
      } as any);

      const updatedSetting = await layer.listen.getSetting();

      return {
        updateSetting:
          updatedSetting.autoplay == !originalSetting.autoplay &&
          updatedSetting.pace == 0.5,
        dropUnknownOption: !("unknown" in updatedSetting),
        rejectInvalidSetting: invalidSettingErrors.every(
          (error) => error instanceof Error,
        ),
      };
    } finally {
      COMPONENT.setting.updateSetting(originalSetting);
    }
  },
  unlockSound: async () => {
    return {
      returnFalseWithoutAudio: (await layer.listen.unlockSound()) === false,
    };
  },
  playEffect: async () => {
    const unknownEffectError = await layer.listen
      .playEffect("missing")
      .catch((error) => error);

    return {
      returnFalseWithoutAudio: (await layer.listen.playEffect("win")) === false,
      rejectUnknownEffect: unknownEffectError.cause?.code == "unknown",
    };
  },
  playLine: async () => {
    const [line] = COMPONENT.asset.getLine("narrator", "draw");
    const missingLineError = await layer.listen
      .playLine(undefined as any)
      .catch((error) => error);

    return {
      returnFalseWithoutAudio: (await layer.listen.playLine(line)) === false,
      rejectMissingLine: missingLineError instanceof Error,
    };
  },
  stopLine: async () => {
    return {
      returnFalseWithoutLine: (await layer.listen.stopLine()) === false,
    };
  },
  playMusic: async () => {
    try {
      const played = await layer.listen.playMusic("menu");
      const invalidMoodError = await layer.listen
        .playMusic("party" as any)
        .catch((error) => error);

      return {
        returnFalseWithoutAudio: played === false,
        rememberMoodForUnlock:
          INSTRUMENT.memory.getMemory("music")[0].mood == "menu",
        rejectInvalidMood: invalidMoodError instanceof Error,
      };
    } finally {
      INSTRUMENT.memory.setMemory("music", []);
    }
  },
});

export default listen;
