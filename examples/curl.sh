#!/usr/bin/env bash
# Run Bilibili Scraper and print one line per video.
# Usage: APIFY_TOKEN=... ./curl.sh
# Needs: curl. jq is optional (used only to format the output).
set -euo pipefail
: "${APIFY_TOKEN:?Set APIFY_TOKEN (Apify Console > Settings > API & Integrations)}"

ACTOR="duongtuanvu1111~bilibili-scraper"

# Starts a run, waits for it to finish (up to 300 s) and returns the dataset items as JSON.
# onlyNew: true would return only videos not returned before (direct API runs share one memory).
curl -sS --fail-with-body -X POST \
  "https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
        "searchTerms": ["minecraft"],
        "channels": ["https://space.bilibili.com/546195"],
        "maxResultsPerInput": 10,
        "includeDetails": true,
        "onlyNew": false,
        "proxyConfiguration": { "useApifyProxy": true }
      }' \
  | if command -v jq >/dev/null; then
      jq -r '.[] | if .status == "ok"
        then "\(.publishedAt[0:10])\t\(.viewCount // "-") views\t\(.likeCount // "-") likes\t\(.coinCount // "-") coins\t\(.authorName)\t\(.title[0:50])\t\(.url)"
        else "ERROR\t\(.sourceInput)\t\(.error)" end'
    else
      cat
    fi
