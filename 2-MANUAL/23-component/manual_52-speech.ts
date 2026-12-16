import type { MODEL } from "../../1-MODEL/index.ts";

const speech = (
  layer: MODEL["COMPONENT"],
  {
    PROCEDURE,
    INSTRUMENT,
  }: { PROCEDURE: MODEL["PROCEDURE"]; INSTRUMENT: MODEL["INSTRUMENT"] },
): ReturnType<MODEL["MANUAL"]["COMPONENT"]>["speech"] => ({
  pickLine: async () => {
    const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
    const lines = layer.asset.getLine("ticker", "draw");
    const [otherLine] = layer.asset.getLine("ticker", "win");

    try {
      INSTRUMENT.memory.setMemory("pickedLines", [{ id: otherLine.id }]);

      const firstTurn = lines.map(({ id }) =>
        layer.speech.pickLine(lines, `first:${id}`),
      );

      layer.speech.pickLine(lines, "second");

      const pickedLines = INSTRUMENT.memory.getMemory("pickedLines");

      return {
        pickEveryLineBeforeRepeating:
          new Set(firstTurn.map(({ id }) => id)).size == lines.length,
        startOverAfterLastLine:
          pickedLines.filter(({ id }) => lines.some((line) => line.id == id))
            .length == 1,
        rememberLinesOfOtherEvents: pickedLines.some(
          ({ id }) => id == otherLine.id,
        ),
      };
    } finally {
      INSTRUMENT.memory.setMemory("pickedLines", originalLines);
    }
  },
});

export default speech;
