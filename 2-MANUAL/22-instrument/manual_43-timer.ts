import type { MODEL } from "../../1-MODEL/index.ts";

const timer = (
  layer: MODEL["INSTRUMENT"],
): ReturnType<MODEL["MANUAL"]["INSTRUMENT"]>["timer"] => ({
  setTime: async () => {
    const tolerance = 20;
    const timerPrecision = 5;
    const runningTime = 30;
    const newYearMorning = new Date(2030, 0, 1, 10, 0).getTime();
    const invalidTimes = [NaN, "1"] as any[];

    const returnedTime = layer.timer.setTime(newYearMorning);
    const timeAfterSet = layer.timer.getTime();

    await layer.timer.wait(runningTime);

    const timeAfterWait = layer.timer.getTime();

    layer.timer.setTime();

    const timeAfterReset = layer.timer.getTime();
    const originalContext = layer.memory.getContext();

    layer.timer.setTime(newYearMorning);
    layer.memory.setContext({ ...originalContext, mode: "dev" });

    const timeOutsideTests = layer.timer.getTime();
    const outsideTestsError = await Promise.resolve()
      .then(() => layer.timer.setTime(newYearMorning))
      .catch((error) => error);

    layer.memory.setContext(originalContext);
    layer.timer.setTime();

    const invalidTimeErrors = await Promise.all(
      invalidTimes.map((time) =>
        Promise.resolve()
          .then(() => layer.timer.setTime(time))
          .catch((error) => error),
      ),
    );

    return {
      setTime:
        Math.abs(returnedTime - newYearMorning) < tolerance &&
        Math.abs(timeAfterSet - newYearMorning) < tolerance,
      keepTimeRunning:
        timeAfterWait - timeAfterSet >= runningTime - timerPrecision,
      resetToRealTime: Math.abs(timeAfterReset - Date.now()) < tolerance,
      giveComputerTimeOutsideTests:
        Math.abs(timeOutsideTests - Date.now()) < tolerance,
      rejectOutsideTests: outsideTestsError instanceof Error,
      rejectInvalidTime: invalidTimeErrors.every(
        (error) => error instanceof Error,
      ),
    };
  },
  getTime: async () => {
    const tolerance = 20;

    return {
      getRealTimeByDefault:
        Math.abs(layer.timer.getTime() - Date.now()) < tolerance,
    };
  },
  wait: async () => {
    const timerPrecision = 5;
    const waitingTime = 30;
    const invalidDurations = [-1, NaN];
    const startTime = Date.now();
    let isCardDealt = false;

    const waited = await layer.timer.wait(waitingTime);
    const waitedTime = Date.now() - startTime;

    layer.timer.wait(10).then(() => {
      isCardDealt = true;
    });

    const waitedForCard = await layer.timer.wait(1000, () => isCardDealt);
    const startOfGivingUp = Date.now();
    const waitedForever = await layer.timer.wait(waitingTime, () => false);
    const timeBeforeGivingUp = Date.now() - startOfGivingUp;

    const invalidDurationErrors = await Promise.all(
      invalidDurations.map((duration) =>
        layer.timer.wait(duration).catch((error) => error),
      ),
    );
    const invalidConditionError = await layer.timer
      .wait(waitingTime, "ready" as any)
      .catch((error) => error);

    return {
      waitGivenTime: waited && waitedTime >= waitingTime - timerPrecision,
      waitForCondition: waitedForCard,
      giveUpAfterDuration:
        !waitedForever && timeBeforeGivingUp >= waitingTime - timerPrecision,
      rejectInvalidDuration: invalidDurationErrors.every(
        (error) => error instanceof Error,
      ),
      rejectInvalidCondition: invalidConditionError instanceof Error,
    };
  },
  setTimer: async () => {
    const longestTimeout = 2147483647;
    const soon = layer.timer.getTime() + 40;
    const past = layer.timer.getTime() - 1000;
    const beyondLongestTimeout = layer.timer.getTime() + longestTimeout + 1000;
    const invalidTimes = [NaN, "1"] as any[];
    let rings: string[] = [];

    const soonTimer = layer.timer.setTimer(soon, () => {
      rings = [...rings, "soon"];
    });

    layer.timer.setTimer(past, () => {
      rings = [...rings, "past"];
    });

    await layer.timer.wait(10);

    const ringsBeforeSoon = rings;

    await layer.timer.wait(80);

    const ringsAfterSoon = rings;

    const timeBeyondLongestTimeoutError = await Promise.resolve()
      .then(() =>
        layer.timer.setTimer(beyondLongestTimeout, () => {
          rings = [...rings, "far"];
        }),
      )
      .catch((error) => error);
    const invalidTimeErrors = await Promise.all(
      invalidTimes.map((time) =>
        Promise.resolve()
          .then(() =>
            layer.timer.setTimer(time, () => {
              rings = [...rings, "never"];
            }),
          )
          .catch((error) => error),
      ),
    );
    const missingCallbackError = await Promise.resolve()
      .then(() => layer.timer.setTimer(soon, undefined as any))
      .catch((error) => error);

    return {
      returnTimer:
        typeof soonTimer.id == "string" &&
        soonTimer.id.length > 0 &&
        soonTimer.time == soon &&
        Number.isFinite(soonTimer.timeout) &&
        JSON.stringify(structuredClone(soonTimer)) == JSON.stringify(soonTimer),
      fireAtTime: ringsAfterSoon.filter((ring) => ring == "soon").length == 1,
      notFireBeforeTime: !ringsBeforeSoon.includes("soon"),
      firePastTimeAtOnce: ringsBeforeSoon.includes("past"),
      rejectTimeBeyondLongestTimeout:
        timeBeyondLongestTimeoutError instanceof Error,
      rejectInvalidTime: invalidTimeErrors.every(
        (error) => error instanceof Error,
      ),
      rejectMissingCallback: missingCallbackError instanceof Error,
    };
  },
  clearTimer: async () => {
    const soon = layer.timer.getTime() + 20;
    let rings = 0;

    const timer = layer.timer.setTimer(soon, () => {
      rings = rings + 1;
    });
    const cleared = layer.timer.clearTimer(structuredClone(timer));

    const invalidTimers = [undefined, { id: timer.id }] as any[];

    await layer.timer.wait(50);

    const invalidTimerErrors = await Promise.all(
      invalidTimers.map((invalidTimer) =>
        Promise.resolve()
          .then(() => layer.timer.clearTimer(invalidTimer))
          .catch((error) => error),
      ),
    );

    return {
      missTimer: cleared === true && rings == 0,
      rejectInvalidTimer: invalidTimerErrors.every(
        (error) => error instanceof Error,
      ),
    };
  },
});

export default timer;
