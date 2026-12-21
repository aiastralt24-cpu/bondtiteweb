import type { ServerFunctionClient } from "payload";
import "@payloadcms/next/css";
import { Suspense } from "react";
import { TOTPGuard, TOTPGate } from "@purposeinplay/payload-totp/guard";
import { RootLayout, handleServerFunctions } from "@payloadcms/next/layouts";
import config from "@payload-config";
import { importMap } from "./cms/importMap.js";
import "./payload-admin.css";

const serverFunction: ServerFunctionClient = async (args) => {
  "use server";
  return handleServerFunctions({ ...args, config, importMap });
};

export default function PayloadLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={null}><TOTPGuard config={config} adminRoute="/cms" forceSetup><TOTPGate><RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>{children}</RootLayout></TOTPGate></TOTPGuard></Suspense>;
}
