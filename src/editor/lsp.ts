import type { Transport } from "@codemirror/lsp-client";
import LspWorker from "../workers/lsp?worker";

const FILE_URI = "file:///workspace/score.vfa";
const WORKSPACE_URI = "file:///workspace";

interface WorkerTransport {
  transport: Transport;
  dispose: () => void;
}

async function createWorkerTransport(): Promise<WorkerTransport> {
  const worker = new LspWorker();
  const handlers = new Set<(message: string) => void>();
  let disposed = false;

  const wasmLoaded = new Promise<void>((resolve, _reject) => {
    const cb = (event: MessageEvent<{ status: string }> | undefined) => {
      if (event?.data && event.data.status === "loaded") {
        worker.removeEventListener("message", cb);
        return resolve();
      }
    };

    worker.addEventListener("message", cb);
  });

  await wasmLoaded;

  worker.addEventListener("message", (event: MessageEvent<string>) => {
    for (const handler of handlers) {
      handler(event.data);
    }
  });

  worker.addEventListener("error", (event) => {
    console.error("LSP worker error:", event.message);
  });

  return {
    transport: {
      send(message) {
        if (!disposed) {
          worker.postMessage(message);
        }
      },
      subscribe(handler) {
        handlers.add(handler);
      },
      unsubscribe(handler) {
        handlers.delete(handler);
      },
    },
    dispose() {
      disposed = true;
      handlers.clear();
      worker.terminate();
    },
  };
}

export {
  createWorkerTransport,
  FILE_URI,
  WORKSPACE_URI,
  type WorkerTransport,
};
