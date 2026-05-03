import type { VeilMessage, VeilResponse, MessageType } from "../../shared/types";

let _counter = 0;

export function sendMessage<T = unknown>(
  msg: Omit<VeilMessage, "id">
): Promise<VeilResponse<T>> {
  const id = `veil_${Date.now()}_${_counter++}`;
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ ...msg, id }, (response: VeilResponse<T>) => {
      if (chrome.runtime.lastError) {
        resolve({ id, ok: false, error: chrome.runtime.lastError.message });
      } else {
        resolve(response);
      }
    });
  });
}
