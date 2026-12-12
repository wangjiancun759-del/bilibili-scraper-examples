# bilibili-scraper-examples

Examples for calling the [Bilibili Scraper](https://apify.com/duongtuanvu1111/bilibili-scraper) Apify actor (videos by keyword, channel and trending) from your own code and automation tools.

The actor returns one row per Bilibili (哔哩哔哩, B站) video:

- **keyword search** (any language, newest uploads first, up to 1,000 videos per keyword),
- **channels (UP主)** by `mid` or `space.bilibili.com` link: their newest uploads,
- **trending**: the popular feed (综合热门) or the top 100 ranking (排行榜) with `rank`,
- **single videos** by link or BV ID,
- full stats with `includeDetails` (on by default): `viewCount`, `likeCount`, `coinCount`, `shareCount`, `favoriteCount`, `danmakuCount`, `commentCount`,
- with `onlyNew: true` it returns only videos that earlier runs did not return, so a daily schedule becomes a feed of new videos.

No login, no API key, no browser. This repo contains only examples; the actor runs on Apify.

## Quick start

1. Create a free Apify account and copy your API token from **Console > Settings > API & Integrations**.
2. Export it. Never commit it.

   ```bash
   export APIFY_TOKEN=your_token_here
   ```

3. Run one of the examples:

   ```bash
   ./examples/curl.sh                                   # curl (+ jq if installed)

   pip install "apify-client>=3"
   python examples/python_example.py                    # Python

   npm install apify-client
   node examples/javascript_example.mjs                 # Node.js 22+
   ```

Example input (the one used by all three examples):

```json
{
    "searchTerms": ["minecraft"],
    "channels": ["https://space.bilibili.com/546195"],
    "maxResultsPerInput": 10,
    "includeDetails": true,
    "onlyNew": false,
    "proxyConfiguration": { "useApifyProxy": true }
}
```

On 2026-12-12 this input returned 20 videos in about 26 seconds on Apify (256 MB, platform cost $0.0003). The 10 `minecraft` rows were all uploaded that day and had 1 to 213 views. The 10 channel rows are the newest uploads of 老番茄, for example "我逃离了全世界最恐怖的监狱": 764,722 views, 60,733 likes and 13,228 coins on its upload day. Output of `curl.sh`:

```
2026-12-12	213 views	4 likes	0 coins	Tao-LW	天机终于不再低人一等了！	https://www.bilibili.com/video/BV1CSyNzJEoJ
2026-12-12	764722 views	60733 likes	13228 coins	老番茄	我逃离了全世界最恐怖的监狱	https://www.bilibili.com/video/BV1oMCozLEPz
2026-12-05	2644498 views	232127 likes	37921 coins	老番茄	上线就送十连抽	https://www.bilibili.com/video/BV1gLkWzzETx
```

## What is in here

| Path | What it does |
|---|---|
| [`examples/curl.sh`](examples/curl.sh) | Runs the actor synchronously and prints one line per video |
| [`examples/python_example.py`](examples/python_example.py) | Same with the `apify-client` Python package |
| [`examples/javascript_example.mjs`](examples/javascript_example.mjs) | Same with the `apify-client` npm package |
| [`n8n/workflow.json`](n8n/workflow.json) | n8n workflow: daily schedule, run the actor for new videos of your keywords and channels, drop error rows, post each video to Slack |
| [`INTEGRATION.md`](INTEGRATION.md) | Step-by-step setup for n8n, Make, webhooks, Google Sheets and plain cron |

## Good to know

- `onlyNew` memory (the last 20,000 BV IDs) is kept per saved Apify task, and is shared across keywords, channels and trending: a video found twice is one row. Runs started directly through the API without a task (including these examples) share one memory.
- `maxResultsPerInput` (1-1,000, default 20) is how many videos are read per keyword and per channel. Trending is not limited by it (ranking = 100 rows).
- `publishedWithinDays` skips older videos and stops paging early; `minViews` skips small videos.
- Keyword rows have `tags`; `category` is filled on keyword, popular and ranking rows only (Bilibili's detail endpoint returns an empty category name).
- An input that fails (a channel that does not exist, a wrong BV ID) becomes one row with `status: "error"`; the other inputs still run and the run still ends as SUCCEEDED. Check the rows, not the run status.
- Bilibili answers HTTP 412 when one IP searches too fast. The actor uses Apify Proxy datacenter (included in every plan) and retries with backoff.
- Price: $1.00 per 1,000 videos with full stats (Gold $0.70), no start fee. Error rows are billed too.

## Links

- Actor page: https://apify.com/duongtuanvu1111/bilibili-scraper
- Actor ID for the API: `duongtuanvu1111~bilibili-scraper`
- Same keyword monitor for YouTube: https://apify.com/duongtuanvu1111/youtube-keyword-monitor
- Track YouTube channels: https://apify.com/duongtuanvu1111/youtube-channel-tracker
- Apify API docs: https://docs.apify.com/api/v2
