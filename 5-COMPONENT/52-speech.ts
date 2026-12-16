import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const speech: MODEL["COMPONENT"]["speech"] = {
  pickLine(lines, seed) {
    const lineIds = lines.map(({ id }) => id);
    const pickedLines: { id: string }[] =
      INSTRUMENT.memory.getMemory("pickedLines");
    const freshLines = lines.filter(
      ({ id }) => !pickedLines.some((pickedLine) => pickedLine.id == id),
    );
    const availableLines = freshLines.length > 0 ? freshLines : lines;
    const rememberedLines =
      freshLines.length > 0
        ? pickedLines
        : pickedLines.filter(({ id }) => !lineIds.includes(id));
    const position = Math.floor(
      PROCEDURE.random.getRandom(seed) * availableLines.length,
    );

    INSTRUMENT.memory.setMemory("pickedLines", [
      ...rememberedLines,
      { id: availableLines[position].id },
    ]);

    return availableLines[position];
  },
};

export default speech;
