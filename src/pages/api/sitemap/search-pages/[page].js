import {
  loadSearchPageEntries,
  renderSearchPagesXml,
  URLS_PER_SITEMAP,
} from "@/lib/searchPagesSitemap";

/**
 * Paged view of search-pages.xml.
 *
 * URL: /api/sitemap/search-pages/[page]
 * Also handles /api/sitemap/search-pages/[page].xml (same pattern as vehicles/storefronts).
 */
export default async function handler(req, res) {
  try {
    const page = parseInt(String(req.query.page).replace(".xml", ""), 10);
    if (isNaN(page) || page < 1) {
      res.status(400).send("Invalid page number");
      return;
    }

    const entries = await loadSearchPageEntries(req);
    const start = (page - 1) * URLS_PER_SITEMAP;
    const slice = entries.slice(start, start + URLS_PER_SITEMAP);

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=600"
    );
    res.status(200).send(renderSearchPagesXml(slice));
  } catch (error) {
    console.error(
      `[sitemap/search-pages/${req.query.page}] Error:`,
      error.message
    );
    res.status(500).send("Internal Server Error");
  }
}
