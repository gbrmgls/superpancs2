import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";
import COMPONENT from "../5-COMPONENT/index.ts";

const sound: MODEL["SYSTEM"]["sound"] = {
  getBroadcast(matchId, moment) {
    const [match] = COMPONENT.match.getMatch([matchId]);
    const event = PROCEDURE.sound.getEvent(
      match,
      moment,
      COMPONENT.asset.getCard(),
    );

    if (event == "") {
      return [];
    }

    const [rival] = COMPONENT.asset.getRival([match.rivalId]);
    const round = match.rounds[match.rounds.length - 1];
    const [attribute] = COMPONENT.asset.getAttribute([
      round?.attributeId ?? "",
    ]);
    const seed = `${match.seed}:${moment}:${match.rounds.length}`;
    const tickerLine = COMPONENT.speech.pickLine(
      COMPONENT.asset.getLine("ticker", event),
      `${seed}:ticker`,
    );
    const ticker = {
      ...tickerLine,
      text: PROCEDURE.conversion.fillText(tickerLine.text, {
        rival: rival.name,
        attribute: attribute?.label.toLowerCase() ?? "",
        streak: PROCEDURE.sound.getStreak(match),
        winner: round?.winner == "player" ? "você" : rival.name,
        basket: Math.max((round?.wonCards.length ?? 0) - 2, 0),
        playerCards: match.playerCards.length,
        rivalCards: match.rivalCards.length,
      }),
    };
    const voices: MODEL["Data"]["Line"]["speaker"][] = [
      "narrator",
      "commentator",
    ];

    if (!this.getSetting().radio) {
      return [ticker];
    }

    return [
      ticker,
      ...voices.map((speaker) =>
        COMPONENT.speech.pickLine(
          COMPONENT.asset.getLine(speaker, event, attribute?.id),
          `${seed}:${speaker}`,
        ),
      ),
    ];
  },
  getRivalLine(matchId, moment) {
    const teaseChance = 0.4;
    const [match] = COMPONENT.match.getMatch([matchId]);
    const expression = PROCEDURE.sound.getExpression(match, moment);
    const seed = `${match.seed}:${moment}:${match.rounds.length}`;
    const isQuietTurn =
      moment == "before" &&
      match.turn == "player" &&
      PROCEDURE.random.getRandom(`${seed}:tease`) >= teaseChance;
    const isDraw =
      moment != "before" && ["thinking", "neutral"].includes(expression);

    if (isQuietTurn || isDraw) {
      return [];
    }

    return [
      COMPONENT.speech.pickLine(
        COMPONENT.asset.getLine(
          match.rivalId,
          expression,
          PROCEDURE.sound.getMood(match),
        ),
        `${seed}:rival`,
      ),
    ];
  },
  getSetting() {
    return COMPONENT.setting.getSetting();
  },
  updateSetting(setting) {
    const smoothness = 0.1;
    const [music]: MODEL["Data"]["Music"][] =
      INSTRUMENT.memory.getMemory("music");
    const updatedSetting = COMPONENT.setting.updateSetting(setting);

    INSTRUMENT.speaker.setVolume(
      "sound",
      PROCEDURE.sound.getSoundVolume(setting.soundLevel),
      smoothness,
    );

    if (!setting.voices) {
      this.stopLine();
    }

    if (music) {
      this.playMusic(music.mood);
    }

    return updatedSetting;
  },
  unlockSound() {
    const smoothness = 0.01;
    const isUnlocked = INSTRUMENT.speaker.unlockSpeaker();
    const [music]: MODEL["Data"]["Music"][] =
      INSTRUMENT.memory.getMemory("music");

    INSTRUMENT.speaker.setVolume(
      "sound",
      PROCEDURE.sound.getSoundVolume(this.getSetting().soundLevel),
      smoothness,
    );
    COMPONENT.asset
      .getSound()
      .map(({ audio }) => INSTRUMENT.speaker.loadSound(audio));

    if (music) {
      this.playMusic(music.mood);
    }

    return isUnlocked;
  },
  async playEffect(effect) {
    const [sound] = COMPONENT.asset.getSound([effect]);

    if (!this.getSetting().effects) {
      return false;
    }

    return INSTRUMENT.speaker.playSound("sound", sound.audio);
  },
  async playLine(line) {
    const musicVolume = 0.3;
    const pauseAfterVoice = 0.9;

    if (!this.getSetting().voices || line.audio == "") {
      return false;
    }

    this.stopLine();
    INSTRUMENT.speaker.setVolume("background", musicVolume, 0.08);

    const played = await INSTRUMENT.speaker.playSound("voice", line.audio);

    if (INSTRUMENT.speaker.getSound("voice").length == 0) {
      INSTRUMENT.speaker.setVolume("background", 1, 0.5, pauseAfterVoice);
    }

    return played;
  },
  stopLine() {
    return INSTRUMENT.speaker.stopSound("voice");
  },
  playMusic(mood) {
    const smoothness = 0.2;
    const { musicLevel } = this.getSetting();
    const [sound] = COMPONENT.asset.getSound([`music-${mood}`]);
    const isPlaying = INSTRUMENT.speaker
      .getSound("music")
      .includes(sound.audio);

    INSTRUMENT.memory.setMemory("music", [{ id: "music", mood }]);

    if (musicLevel == 0 || !isPlaying) {
      INSTRUMENT.speaker.stopSound("music");
    }

    if (musicLevel == 0 || !INSTRUMENT.speaker.unlockSpeaker()) {
      return false;
    }

    INSTRUMENT.speaker.setVolume(
      "music",
      PROCEDURE.sound.getMusicVolume(musicLevel, mood),
      smoothness,
    );

    if (!isPlaying) {
      INSTRUMENT.speaker.playSound("music", sound.audio, sound.loopDuration);
    }

    return true;
  },
};

export default sound;
