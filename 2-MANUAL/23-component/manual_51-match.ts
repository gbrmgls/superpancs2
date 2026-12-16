import type { MODEL } from "../../1-MODEL/index.ts";

const match = (
  layer: MODEL["COMPONENT"],
  {
    PROCEDURE,
    INSTRUMENT,
  }: { PROCEDURE: MODEL["PROCEDURE"]; INSTRUMENT: MODEL["INSTRUMENT"] },
): ReturnType<MODEL["MANUAL"]["COMPONENT"]>["match"] => ({
  createMatch: async () => {
    const [defaultMatch] = layer.match.createMatch();
    const twoMatches = layer.match.createMatch(2);
    const matchIds = [defaultMatch, ...twoMatches].map(({ id }) => id);

    try {
      return {
        createOneMatchByDefault:
          layer.match.getMatch([defaultMatch.id]).length == 1,
        createMatches: layer.match.getMatch(matchIds).length == 3,
        createWithoutCards:
          defaultMatch.playerCards.length == 0 &&
          defaultMatch.rivalCards.length == 0 &&
          defaultMatch.rounds.length == 0,
        createWithOwnSeed: twoMatches[0].seed != twoMatches[1].seed,
      };
    } finally {
      layer.match.deleteMatch(matchIds);
    }
  },
  getMatch: async () => {
    const [firstMatch, secondMatch] = layer.match.createMatch(2);

    try {
      const allMatchIds = layer.match.getMatch().map(({ id }) => id);

      return {
        getMatch:
          JSON.stringify(layer.match.getMatch([firstMatch.id])) ==
          JSON.stringify([firstMatch]),
        getAllMatchesByDefault: [firstMatch, secondMatch].every(({ id }) =>
          allMatchIds.includes(id),
        ),
        ignoreUnknownMatch:
          layer.match.getMatch([crypto.randomUUID()]).length == 0,
      };
    } finally {
      layer.match.deleteMatch([firstMatch.id, secondMatch.id]);
    }
  },
  updateMatch: async () => {
    const [firstMatch, secondMatch] = layer.match.createMatch(2);

    try {
      const dealtMatch = PROCEDURE.rule.dealCards(
        firstMatch,
        layer.asset.getCard(),
      );

      layer.match.updateMatch([dealtMatch]);
      INSTRUMENT.memory.loadMemory();

      return {
        updateMatch:
          JSON.stringify(layer.match.getMatch([firstMatch.id])) ==
          JSON.stringify([dealtMatch]),
        keepOtherMatches:
          JSON.stringify(layer.match.getMatch([secondMatch.id])) ==
          JSON.stringify([secondMatch]),
      };
    } finally {
      layer.match.deleteMatch([firstMatch.id, secondMatch.id]);
    }
  },
  deleteMatch: async () => {
    const [firstMatch, secondMatch] = layer.match.createMatch(2);

    try {
      const deleted = layer.match.deleteMatch([firstMatch.id]);

      INSTRUMENT.memory.loadMemory();

      return {
        deleteMatch:
          deleted && layer.match.getMatch([firstMatch.id]).length == 0,
        keepOtherMatches: layer.match.getMatch([secondMatch.id]).length == 1,
      };
    } finally {
      layer.match.deleteMatch([secondMatch.id]);
    }
  },
});

export default match;
