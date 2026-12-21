import { createSign } from "node:crypto";

type SearchRow = { clicks?: number; impressions?: number; ctr?: number; position?: number; keys?: string[] };
type SearchData = { rows?: SearchRow[] };
export type SearchConsoleSummary = { clicks: number; impressions: number; ctr: number; position: number; queries: Array<{ query: string; clicks: number; impressions: number }> };

const b64url = (value: string | Buffer) => Buffer.from(value).toString("base64url");

async function accessToken(serviceAccount: { client_email: string; private_key: string }) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({ iss: serviceAccount.client_email, scope: "https://www.googleapis.com/auth/webmasters.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  signer.end();
  const assertion = `${header}.${claims}.${signer.sign(serviceAccount.private_key).toString("base64url")}`;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Google authorization failed.");
  const result = await response.json() as { access_token?: string };
  if (!result.access_token) throw new Error("Google did not return an access token.");
  return result.access_token;
}

export async function getSearchConsoleSummary(): Promise<SearchConsoleSummary | undefined> {
  const siteURL = process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL;
  const serviceAccountJson = process.env.GOOGLE_SEARCH_CONSOLE_SERVICE_ACCOUNT_JSON;
  if (!siteURL || !serviceAccountJson) return undefined;
  const serviceAccount = JSON.parse(serviceAccountJson) as { client_email: string; private_key: string };
  if (!serviceAccount.client_email || !serviceAccount.private_key) throw new Error("The Google service account is missing required fields.");
  const token = await accessToken(serviceAccount);
  const end = new Date();
  end.setUTCDate(end.getUTCDate() - 1);
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 27);
  const date = (value: Date) => value.toISOString().slice(0, 10);
  const endpoint = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteURL)}/searchAnalytics/query`;
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const [totalsResponse, queriesResponse] = await Promise.all([
    fetch(endpoint, { method: "POST", headers, body: JSON.stringify({ startDate: date(start), endDate: date(end), type: "web" }), cache: "no-store" }),
    fetch(endpoint, { method: "POST", headers, body: JSON.stringify({ startDate: date(start), endDate: date(end), type: "web", dimensions: ["query"], rowLimit: 10 }), cache: "no-store" }),
  ]);
  if (!totalsResponse.ok || !queriesResponse.ok) throw new Error("Google Search Console did not return search analytics.");
  const totals = await totalsResponse.json() as SearchData;
  const queryData = await queriesResponse.json() as SearchData;
  const total = totals.rows?.[0] ?? {};
  return {
    clicks: total.clicks ?? 0,
    impressions: total.impressions ?? 0,
    ctr: total.ctr ?? 0,
    position: total.position ?? 0,
    queries: (queryData.rows ?? []).map((row) => ({ query: row.keys?.[0] ?? "", clicks: row.clicks ?? 0, impressions: row.impressions ?? 0 })),
  };
}
