/// <reference lib="webworker" />
import { bakeFitThumb } from "./fitThumbCore";

type FitRequest = { id: number; blob: Blob; size: number };
type FitResponse = { id: number; blob: Blob | null; frame?: { left: number; top: number; width: number; height: number } };

const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = async (event: MessageEvent<FitRequest>) => {
  const { id, blob, size } = event.data;
  try {
    const result = await bakeFitThumb(blob, size);
    const response: FitResponse = { id, blob: result?.blob ?? null, frame: result?.frame };
    ctx.postMessage(response);
  } catch {
    const response: FitResponse = { id, blob: null };
    ctx.postMessage(response);
  }
};
