import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "./index.ts";

const random: MODEL["PROCEDURE"]["random"] = {
  getRandom(seed) {
    const hash = PROCEDURE.conversion.textToHash(seed);
    const mixedHash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
    const remixedHash = Math.imul(mixedHash ^ (mixedHash >>> 13), 0xc2b2ae35);

    return ((remixedHash ^ (remixedHash >>> 16)) >>> 0) / 4294967296;
  },
  shuffle(items, seed) {
    return items
      .map((item, position) => ({
        item,
        order: this.getRandom(`${seed}:${position}`),
      }))
      .sort((first, second) => first.order - second.order)
      .map(({ item }) => item);
  },
};

export default random;
