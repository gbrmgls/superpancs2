import type { MODEL } from "../../1-MODEL/index.ts";
import test from "./manual_31-test.ts";
import conversion from "./manual_32-conversion.ts";
import random from "./manual_33-random.ts";
import rule from "./manual_34-rule.ts";
import sound from "./manual_35-sound.ts";

const PROCEDURE: MODEL["MANUAL"]["PROCEDURE"] = (layer, asset) => ({
  test: test(layer),
  conversion: conversion(layer, asset),
  random: random(layer, asset),
  rule: rule(layer, asset),
  sound: sound(layer, asset),
});

export default PROCEDURE;
