import type { MODEL } from "./index.ts";

export type MANUAL = {
  PROCEDURE: (
    layer: MODEL["PROCEDURE"],
    asset: MODEL["Data"]["Asset"],
  ) => {
    [slice in keyof MODEL["PROCEDURE"]]: {
      [
        method in keyof MODEL["PROCEDURE"][slice]
      ]: MODEL["Data"]["Test"][string][string][string];
    };
  };
  INSTRUMENT: (
    layer: MODEL["INSTRUMENT"],
    dependency: {
      PROCEDURE: MODEL["PROCEDURE"];
    },
  ) => {
    [slice in keyof MODEL["INSTRUMENT"]]: {
      [
        method in Exclude<keyof MODEL["INSTRUMENT"][slice], "memory" | "output">
      ]: MODEL["Data"]["Test"][string][string][string];
    };
  };
  COMPONENT: (
    layer: MODEL["COMPONENT"],
    dependency: {
      PROCEDURE: MODEL["PROCEDURE"];
      INSTRUMENT: MODEL["INSTRUMENT"];
    },
  ) => {
    [slice in keyof MODEL["COMPONENT"]]: {
      [
        method in keyof MODEL["COMPONENT"][slice]
      ]: MODEL["Data"]["Test"][string][string][string];
    };
  };
  SYSTEM: (
    layer: MODEL["SYSTEM"],
    dependency: {
      PROCEDURE: MODEL["PROCEDURE"];
      INSTRUMENT: MODEL["INSTRUMENT"];
      COMPONENT: MODEL["COMPONENT"];
    },
  ) => {
    [slice in keyof MODEL["SYSTEM"]]: {
      [
        method in keyof MODEL["SYSTEM"][slice]
      ]: MODEL["Data"]["Test"][string][string][string];
    };
  };
  OPERATION: (
    layer: MODEL["OPERATION"],
    dependency: {
      PROCEDURE: MODEL["PROCEDURE"];
      INSTRUMENT: MODEL["INSTRUMENT"];
      COMPONENT: MODEL["COMPONENT"];
      SYSTEM: MODEL["SYSTEM"];
    },
  ) => {
    [slice in keyof MODEL["OPERATION"]]: {
      [
        method in keyof MODEL["OPERATION"][slice]
      ]: MODEL["Data"]["Test"][string][string][string];
    };
  };
  APPLICATION: {
    [slice in keyof MODEL["APPLICATION"]]: (
      layer: MODEL["APPLICATION"][slice],
      dependency: {
        PROCEDURE: MODEL["PROCEDURE"];
        INSTRUMENT: MODEL["INSTRUMENT"];
        COMPONENT: MODEL["COMPONENT"];
        SYSTEM: MODEL["SYSTEM"];
        OPERATION: MODEL["OPERATION"];
      },
    ) => MODEL["Data"]["Test"][string][string];
  };
};
