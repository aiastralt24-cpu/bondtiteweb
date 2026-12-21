import { getPayload } from "payload";
import config from "@payload-config";

let payloadPromise: ReturnType<typeof getPayload> | undefined;

export function getCMS() {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    throw new Error("Payload content is loaded at runtime after the production database is connected.");
  }
  payloadPromise ??= getPayload({ config });
  return payloadPromise;
}
