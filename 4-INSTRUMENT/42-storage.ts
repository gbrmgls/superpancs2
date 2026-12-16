import type { MODEL } from "../1-MODEL/index.ts";

const storage: MODEL["INSTRUMENT"]["storage"] = {
  getStorage(storageId, dataType) {
    if (typeof storageId != "string" || storageId.length == 0) {
      throw new Error(
        `storageId must be a non-empty string, got "${storageId}"`,
      );
    }

    if (typeof localStorage == "undefined") {
      throw new Error("localStorage is not available");
    }

    const content = localStorage.getItem(storageId);

    if (!content) {
      return [];
    }

    try {
      const data = JSON.parse(content);

      return Array.isArray(data?.[dataType]) ? data[dataType] : [];
    } catch (error: any) {
      throw new Error(`could not read ${storageId}: ${error.message}`);
    }
  },
  updateStorage(storageId, data) {
    if (typeof storageId != "string" || storageId.length == 0) {
      throw new Error(
        `storageId must be a non-empty string, got "${storageId}"`,
      );
    }

    if (typeof localStorage == "undefined") {
      throw new Error("localStorage is not available");
    }

    try {
      localStorage.setItem(storageId, JSON.stringify(data));
    } catch (error: any) {
      throw new Error(`could not save ${storageId}: ${error.message}`);
    }

    return true;
  },
  watchStorage(storageId, callback) {
    if (typeof storageId != "string" || storageId.length == 0) {
      throw new Error(
        `storageId must be a non-empty string, got "${storageId}"`,
      );
    }

    if (typeof callback != "function") {
      throw new Error("callback must be a function");
    }

    if (typeof addEventListener != "function") {
      return { close: () => undefined };
    }

    const controller = new AbortController();

    addEventListener(
      "storage",
      (event) => (!event.key || event.key == storageId) && callback(),
      { signal: controller.signal },
    );

    return { close: () => controller.abort() };
  },
};

export default storage;
