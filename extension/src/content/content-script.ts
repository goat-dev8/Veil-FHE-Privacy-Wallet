/**
 * VEIL content script — injects window.veil EIP-1193 provider.
 * Forwards requests to the background service worker.
 */

interface VeilProvider {
  isVeil: true;
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

const veil: VeilProvider = {
  isVeil: true,
  async request({ method, params }) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        {
          type: "__VEIL_RPC__",
          id: `veil_rpc_${Date.now()}`,
          payload: { method, params },
        },
        (res) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else if (res?.ok) {
            resolve(res.data);
          } else {
            reject(new Error(res?.error ?? "Request failed"));
          }
        }
      );
    });
  },
};

// Inject into page's window object
Object.defineProperty(window, "veil", {
  value: veil,
  writable: false,
  configurable: false,
});

// Also announce as ethereum provider for dApp compatibility
if (!window.ethereum) {
  Object.defineProperty(window, "ethereum", {
    value: veil,
    writable: true,
    configurable: true,
  });
}
