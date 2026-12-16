import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "./index.ts";

const speaker: MODEL["INSTRUMENT"]["speaker"] = {
  output: { contexts: [], channels: {}, buffers: {}, sounds: [] },

  unlockSpeaker() {
    const [openContext] = this.output.contexts;

    if (openContext) {
      if (openContext.state != "running") {
        openContext.resume().catch(() => undefined);
      }

      return true;
    }

    if (typeof AudioContext == "undefined") {
      return false;
    }

    const context = new AudioContext();
    const sound = context.createGain();
    const voice = context.createGain();
    const music = context.createGain();
    const background = context.createGain();

    music.gain.value = 0;
    sound.connect(context.destination);
    voice.connect(context.destination);
    music.connect(background).connect(context.destination);

    this.output = {
      ...this.output,
      contexts: [context],
      channels: { sound, voice, music, background },
    };
    context.resume().catch(() => undefined);

    return true;
  },
  setVolume(channel, volume, smoothness, delay = 0) {
    const [context] = this.output.contexts;
    const gain = this.output.channels[channel]?.gain;

    gain?.cancelScheduledValues(context.currentTime);
    gain?.setTargetAtTime(volume, context.currentTime + delay, smoothness);

    if (channel == "sound") {
      this.setVolume("voice", Math.min(volume, 1), smoothness);
    }

    return volume;
  },
  async loadSound(path) {
    const [context] = this.output.contexts;

    if (!context || this.output.buffers[path]) {
      return Boolean(context);
    }

    try {
      const response = await fetch(path);
      const buffer = await context.decodeAudioData(
        await response.arrayBuffer(),
      );

      this.output = {
        ...this.output,
        buffers: { ...this.output.buffers, [path]: buffer },
      };

      return true;
    } catch {
      return false;
    }
  },
  async playSound(channel, path, loopDuration = 0) {
    const loopStart = 0.4;
    const id = crypto.randomUUID();

    this.output = {
      ...this.output,
      sounds: [...this.output.sounds, { id, channel, path, sources: [] }],
    };

    const isLoaded = await this.loadSound(path);
    const isWanted = this.output.sounds.some((sound) => sound.id == id);

    if (!isLoaded || !isWanted) {
      this.output = {
        ...this.output,
        sounds: this.output.sounds.filter((sound) => sound.id != id),
      };

      return false;
    }

    const [context] = this.output.contexts;
    const buffer = this.output.buffers[path];
    const source = context.createBufferSource();

    source.buffer = buffer;
    source.connect(this.output.channels[channel]);
    this.output = {
      ...this.output,
      sounds: this.output.sounds.map((sound) =>
        sound.id == id ? { ...sound, sources: [source] } : sound,
      ),
    };

    if (loopDuration > 0) {
      source.loop = true;
      source.loopStart = loopStart;
      source.loopEnd = loopStart + loopDuration;
      source.start(0, context.currentTime % loopDuration);

      return true;
    }

    source.start();

    const isStopped = await INSTRUMENT.timer.wait(
      buffer.duration * 1000,
      () => !this.output.sounds.some((sound) => sound.id == id),
    );

    this.output = {
      ...this.output,
      buffers: Object.fromEntries(
        Object.entries(this.output.buffers).filter(
          ([bufferPath]) => channel != "voice" || bufferPath != path,
        ),
      ),
      sounds: this.output.sounds.filter((sound) => sound.id != id),
    };

    return !isStopped;
  },
  getSound(channel) {
    return this.output.sounds
      .filter((sound) => sound.channel == channel)
      .map(({ path }) => path);
  },
  stopSound(channel) {
    const stoppedSounds = this.output.sounds.filter(
      (sound) => sound.channel == channel,
    );

    stoppedSounds.map(({ sources }) => sources.map((source) => source.stop()));
    this.output = {
      ...this.output,
      sounds: this.output.sounds.filter((sound) => sound.channel != channel),
    };

    return stoppedSounds.length > 0;
  },
};

export default speaker;
