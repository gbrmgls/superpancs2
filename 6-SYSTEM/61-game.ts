import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import COMPONENT from "../5-COMPONENT/index.ts";

const game: MODEL["SYSTEM"]["game"] = {
  startMatch(mode, rivalId, seed) {
    const [newMatch] = COMPONENT.match.createMatch();

    COMPONENT.setting.updateSetting({
      ...COMPONENT.setting.getSetting(),
      mode,
      rivalId,
    });

    return COMPONENT.match.updateMatch([
      PROCEDURE.rule.dealCards(
        {
          ...newMatch,
          mode,
          rivalId,
          seed: seed ?? newMatch.seed,
        },
        COMPONENT.asset.getCard(),
      ),
    ])[0];
  },
  getMatch(matchIds) {
    return COMPONENT.match.getMatch(matchIds);
  },
  playRound(matchId, attributeId) {
    const [match] = COMPONENT.match.getMatch([matchId]);

    if (match.turn == "player" && attributeId) {
      return COMPONENT.match.updateMatch([
        PROCEDURE.rule.playRound(match, attributeId, COMPONENT.asset.getCard()),
      ])[0];
    }

    const attributes = COMPONENT.asset.getAttribute();
    const random = PROCEDURE.random.getRandom(
      `${match.seed}:rival:${match.rounds.length}`,
    );
    const [rival] = COMPONENT.asset.getRival([match.rivalId]);
    const [rivalCard] = COMPONENT.asset.getCard([match.rivalCards[0]]);
    const rivalAttributeId =
      rival.level == "hard"
        ? PROCEDURE.rule.getBestAttribute(
            rivalCard,
            attributes,
            COMPONENT.asset.getCard(),
          )
        : attributes[Math.floor(random * attributes.length)].id;

    return COMPONENT.match.updateMatch([
      PROCEDURE.rule.playRound(
        match,
        rivalAttributeId,
        COMPONENT.asset.getCard(),
      ),
    ])[0];
  },
  deleteMatch(matchIds) {
    return COMPONENT.match.deleteMatch(matchIds);
  },
};

export default game;
