# GSC baseline export (manual)

Google Search Console cannot be exported from this environment without your login.

**Do this once:**

1. Open GSC → Performance → last **28 days**
2. Export → Download CSV
3. Save as `docs/seo/gsc-baseline-YYYY-MM-DD.csv`
4. Optional second export: Queries filter `reecomm` → `gsc-branded-YYYY-MM-DD.csv`

Then use [`GSC_INDEXING_BATCH.md`](./GSC_INDEXING_BATCH.md) for URL Inspection.
