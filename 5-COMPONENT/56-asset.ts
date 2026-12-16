import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const asset: MODEL["COMPONENT"]["asset"] = {
  updateAsset(asset) {
    INSTRUMENT.memory.setMemory("attributes", asset.attributes);
    INSTRUMENT.memory.setMemory("cards", asset.cards);
    INSTRUMENT.memory.setMemory("rivals", asset.rivals);
    INSTRUMENT.memory.setMemory("lines", asset.lines);
    INSTRUMENT.memory.setMemory("sounds", asset.sounds);

    return asset;
  },
  getAttribute(attributeIds) {
    return INSTRUMENT.memory.getMemory("attributes", attributeIds);
  },
  getCard(cardIds) {
    return INSTRUMENT.memory.getMemory("cards", cardIds);
  },
  getRival(rivalIds) {
    return INSTRUMENT.memory.getMemory("rivals", rivalIds);
  },
  getSound(soundIds) {
    return INSTRUMENT.memory.getMemory("sounds", soundIds);
  },
  getLine(speaker, event, group = "general") {
    const allLines: MODEL["Data"]["Line"][] =
      INSTRUMENT.memory.getMemory("lines");
    const eventLines = allLines.filter(
      (line) => line.speaker == speaker && line.event == event,
    );
    const groupLines = eventLines.filter((line) => line.group == group);

    return groupLines.length > 0
      ? groupLines
      : eventLines.filter((line) => line.group == "general");
  },
};

export default asset;
