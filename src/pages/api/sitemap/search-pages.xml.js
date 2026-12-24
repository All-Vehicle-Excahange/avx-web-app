import {
  loadSearchPageEntries,
  renderSearchPagesXml,
} from "@/lib/searchPagesSitemap";

/**
 * Dynamic search-pages sitemap (<urlset>).
 *
 * Multi-filter car landings (model/brand × budget × city/state, fuel/body ×
 * city/state) built from live inventory on each request, plus verified
 * leftovers from search_index.json. Grows and shrinks with stock; edge-cached
 * for an hour.
 */
export default async function handler(req, res) {
  try {
    const entries = await loadSearchPageEntries(req);
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=600"
    );
    res.status(200).send(renderSearchPagesXml(entries));
  } catch (error) {
    console.error("[sitemap/search-pages.xml] Error:", error.message);
    res.status(500).send("Internal Server Error");
  }
}
