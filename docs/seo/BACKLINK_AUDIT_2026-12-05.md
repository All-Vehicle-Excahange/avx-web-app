# Backlink spam audit — reecomm.com

**Date:** 2026-12-05  
**Source:** DataForSEO live referring domains + one-per-domain backlinks  
**Live referring domains:** 47  
**Profile spam score (prior summary):** 54 / 100  

## Finding

Most live links are **PBN / paid-link spam** with anchors such as:

> High Quality Dofollow Backlinks DA 50 PA 40 Premium PBN Network Service…

These inflate Moz “referring domains” noise and drive the DFS spam score. They do **not** help rankings and should be disavowed.

## Keep (do not disavow)

| Domain | Spam | Note |
|---|---|---|
| startuptimes.net | 0 | Editorial founder story — KEEP |
| itechguides.com | 0 | Product listing / nofollow — KEEP |
| whatsaifor.com | 0 | App directory developer link — KEEP |

## Disavow (44 domains)

Upload [`disavow.txt`](./disavow.txt) in Google Search Console:

1. Open [Google Search Console](https://search.google.com/search-console) property for `reecomm.com` / `www.reecomm.com`
2. Go to **Removals** (or Disavow tool URL for the property)
3. Upload `docs/seo/disavow.txt`
4. Wait 2–6 weeks; re-check DataForSEO `backlinks/summary` spam score — target **&lt;30**, then **&lt;20**

## Classification summary

| Bucket | Count | Action |
|---|---|---|
| Toxic / PBN / casino / SEO-shop (spam ≥50) | ~41 | Disavow |
| Spam directories (pages.dev rankers, shorteners) | ~3–6 | Disavow |
| Keep editorial / app | 3 | Protect |

## After upload checklist

- [ ] Disavow uploaded for correct property (domain or URL-prefix)
- [ ] No further PBN / “buy DA” purchases
- [ ] Re-measure DFS spam in 30 days
- [ ] Only then start editorial outreach wave
