type Handler = (msg: any) => void;

const listeners = new Set<Handler>();

// Figma sends messages to the UI via window.onmessage
window.onmessage = (event: MessageEvent) => {
  const msg = event.data?.pluginMessage;
  if (!msg) return;
  listeners.forEach(fn => fn(msg));
};

/** Subscribe to messages from the Figma plugin main thread. Returns a cleanup function. */
export function onPluginMessage(handler: Handler): () => void {
  listeners.add(handler);
  return () => listeners.delete(handler);
}

/** Send a message to the Figma plugin main thread. */
export function sendToPlugin(msg: object): void {
  parent.postMessage({ pluginMessage: msg }, '*');
}
