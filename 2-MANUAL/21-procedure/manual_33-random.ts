import type { MODEL } from "../../1-MODEL/index.ts";

const random = (
  layer: MODEL["PROCEDURE"],
  { cards }: MODEL["Data"]["Asset"],
): ReturnType<MODEL["MANUAL"]["PROCEDURE"]>["random"] => ({
  getRandom: async () => {
    const quantity = 4000;
    const numbers = Array(quantity)
      .fill("seed")
      .map((seed, position) => layer.random.getRandom(`${seed}:${position}`));
    const quarters = [0, 1, 2, 3].map(
      (quarter) =>
        numbers.filter((number) => Math.floor(number * 4) == quarter).length,
    );

    return {
      repeatWithSameSeed:
        layer.random.getRandom("seed:0") == layer.random.getRandom("seed:0"),
      stayFromZeroToOne: numbers.every((number) => number >= 0 && number < 1),
      spreadEvenly: quarters.every(
        (numbersInQuarter) => numbersInQuarter > 900 && numbersInQuarter < 1100,
      ),
    };
  },
  shuffle: async () => {
    const items = cards.map(({ id }) => id);
    const originalItems = items.join();

    const shuffledItems = layer.random.shuffle(items, "seed");

    return {
      changeOrder: shuffledItems.join() != originalItems,
      keepEveryItem:
        shuffledItems.length == items.length &&
        items.every((item) => shuffledItems.includes(item)),
      repeatWithSameSeed:
        layer.random.shuffle(items, "seed").join() == shuffledItems.join(),
      changeWithOtherSeed:
        layer.random.shuffle(items, "other").join() != shuffledItems.join(),
      keepGivenItems: items.join() == originalItems,
    };
  },
});

export default random;
