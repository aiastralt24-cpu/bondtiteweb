import type { AdminViewServerProps } from "payload";
import { Gutter } from "@payloadcms/ui";
import { getSearchConsoleSummary } from "@/lib/server/google-search-console";

export async function SEOTools({ initPageResult }: AdminViewServerProps) {
  if (!initPageResult.req.user) return <Gutter><h1>Sign in required</h1></Gutter>;
  const siteURL = process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL;
  let report;
  let error = false;
  try { report = await getSearchConsoleSummary(); } catch { error = true; }
  return <Gutter>
    <div className="bondtite-cms-seo-tools">
      <p className="bondtite-cms-eyebrow">BONDTITE / SEARCH VISIBILITY</p>
      <h1>SEO tools</h1>
      <p>Review the generated sitemap and robots rules, and check Google Search Console performance when the integration is configured.</p>
      <div className="bondtite-cms-seo-tools__links"><a href="/sitemap.xml" target="_blank" rel="noreferrer">Open sitemap.xml</a><a href="/robots.txt" target="_blank" rel="noreferrer">Open robots.txt</a>{siteURL && <a href={`https://search.google.com/search-console?resource_id=${encodeURIComponent(siteURL)}`} target="_blank" rel="noreferrer">Open Search Console</a>}</div>
      <section><h2>Google Search Console · last 28 complete days</h2>
        {!siteURL || !process.env.GOOGLE_SEARCH_CONSOLE_SERVICE_ACCOUNT_JSON ? <p>Search Console is not configured. Add the site property and read-only service account JSON to the server environment.</p>
          : error || !report ? <p role="status">Could not load Search Console data. Check the service account, Search Console property permissions, and enabled API.</p>
            : <><div className="bondtite-cms-seo-tools__stats"><div><span>Clicks</span><strong>{report.clicks.toLocaleString()}</strong></div><div><span>Impressions</span><strong>{report.impressions.toLocaleString()}</strong></div><div><span>Click-through rate</span><strong>{(report.ctr * 100).toFixed(1)}%</strong></div><div><span>Average position</span><strong>{report.position.toFixed(1)}</strong></div></div><h3>Top queries</h3>{report.queries.length ? <table><thead><tr><th>Query</th><th>Clicks</th><th>Impressions</th></tr></thead><tbody>{report.queries.map((row) => <tr key={row.query}><td>{row.query}</td><td>{row.clicks.toLocaleString()}</td><td>{row.impressions.toLocaleString()}</td></tr>)}</tbody></table> : <p>No query data was returned for this period.</p>}</>}
      </section>
    </div>
  </Gutter>;
}
