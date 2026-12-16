import type { MODEL } from "../../1-MODEL/index.ts";

const test = (
  layer: MODEL["PROCEDURE"],
): ReturnType<MODEL["MANUAL"]["PROCEDURE"]>["test"] => {
  return {
    runTest: async () => {
      const celebration = "All tests passed! :)";
      let methodsInRunOrder: string[] = [];

      const testWithFailure: MODEL["Data"]["Test"] = {
        COMPONENT: {
          note: {
            createNote: async () => {
              await Promise.resolve();
              methodsInRunOrder = [...methodsInRunOrder, "note.createNote"];

              return { createNotes: true, incrementIndex: false };
            },
            getNote: async () => {
              methodsInRunOrder = [...methodsInRunOrder, "note.getNote"];

              return { getNote: true };
            },
          },
          list: {
            createList: async () => {
              methodsInRunOrder = [...methodsInRunOrder, "list.createList"];

              return { createLists: true };
            },
          },
        },
      };
      const testWithSkippedMethod: MODEL["Data"]["Test"] = {
        COMPONENT: {
          note: {
            createNote: async () => ({ createNotes: true }),
            getNote: async () => ({}),
          },
        },
      };
      const testWithOnlySkippedMethods: MODEL["Data"]["Test"] = {
        COMPONENT: { note: { getNote: async () => ({}) } },
      };
      const testWithTextAssertion = {
        COMPONENT: {
          note: { createNote: async () => ({ createNotes: "yes" }) },
        },
      };
      const testWithoutFunctions = {
        COMPONENT: { note: { createNote: true } },
      };

      const logWithFailure = (await layer.test.runTest(testWithFailure)).split(
        "\n",
      );
      const logWithSkippedMethod = (
        await layer.test.runTest(testWithSkippedMethod)
      ).split("\n");
      const logWithOnlySkippedMethods = (
        await layer.test.runTest(testWithOnlySkippedMethods)
      ).split("\n");
      const logWithTextAssertion = (
        await layer.test.runTest(testWithTextAssertion as any)
      ).split("\n");
      const invalidTestError = await layer.test
        .runTest(testWithoutFunctions as any)
        .catch((error) => error);

      return {
        logEveryAssertion: [
          "✅ - COMPONENT.note.createNote.createNotes",
          "❌ - COMPONENT.note.createNote.incrementIndex",
          "✅ - COMPONENT.note.getNote.getNote",
          "✅ - COMPONENT.list.createList.createLists",
        ].every((line, position) => logWithFailure[position] == line),
        logScore: logWithFailure.includes("Score: 3 / 4"),
        logSkippedTests:
          logWithSkippedMethod.includes(
            "➖ - COMPONENT.note.getNote (skipped)",
          ) &&
          logWithSkippedMethod.includes("Skipped: 1") &&
          logWithSkippedMethod.includes("Score: 1 / 1"),
        celebrateWhenAllPassed: logWithSkippedMethod.includes(celebration),
        notCelebrateWhenSomeFailed: !logWithFailure.includes(celebration),
        notCelebrateWhenNothingRan:
          !logWithOnlySkippedMethods.includes(celebration),
        runMethodsInOrder:
          JSON.stringify(methodsInRunOrder) ==
          JSON.stringify([
            "note.createNote",
            "note.getNote",
            "list.createList",
          ]),
        failNonBooleanAssertion: logWithTextAssertion.includes(
          "❌ - COMPONENT.note.createNote.createNotes",
        ),
        rejectInvalidTest: invalidTestError instanceof Error,
      };
    },
  };
};

export default test;
