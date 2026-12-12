# Integration guide

How to get new Bilibili videos for your keywords and channels delivered to Slack, a spreadsheet or your own system, using the [Bilibili Scraper](https://apify.com/duongtuanvu1111/bilibili-scraper) actor.

All options rely on the same facts:

- Each row is one video (`bvid`, `url`, `title`, `authorName`, `publishedAt`, `viewCount`, `likeCount`, `coinCount`, `shareCount`, `source`, `sourceInput`, ...). An input that fails is one row with `status: "error"` and an `error` text.
- With `"onlyNew": true` (the default), a run returns only videos that earlier runs did not return. When nothing is new the result is an empty array.
- `onlyNew` memory is kept per saved Apify task. Runs started straight from the API without a task share one memory, so use one saved task (or one direct-call input) per list.

Useful API endpoints (send your token as `Authorization: Bearer <APIFY_TOKEN>`):

| What | Endpoint |
|---|---|
| Run and wait for the rows (max 300 s) | `POST https://api.apify.com/v2/acts/duongtuanvu1111~bilibili-scraper/run-sync-get-dataset-items` |
| Start a run without waiting | `POST https://api.apify.com/v2/acts/duongtuanvu1111~bilibili-scraper/runs` |
| Rows of the last successful run | `GET https://api.apify.com/v2/acts/duongtuanvu1111~bilibili-scraper/runs/last/dataset/items?status=SUCCEEDED` |

For large inputs (30 channels x 30 videos took about 3 minutes in a test), start the run without waiting and read the dataset when it finishes.

## Option 0: schedule inside Apify (recommended base)

1. Open the [actor page](https://apify.com/duongtuanvu1111/bilibili-scraper) and click **Try for free**.
2. Enter keywords and/or channels. Leave **Only new videos** on.
3. Click **Start** once. This first run is the baseline.
4. Click **Save as a new task**, for example `bilibili-brand-daily`. The task now has its own memory.
5. Go to **Schedules > Create new**, choose daily, and add the task.

## n8n

Import [`n8n/workflow.json`](n8n/workflow.json), or build it yourself:

1. Create a credential of type **Header Auth**: Name `Authorization`, Value `Bearer <your Apify token>`.
2. **Schedule Trigger**: every day.
3. **HTTP Request**: `POST` to the run-sync endpoint above, Header Auth credential, JSON body such as `{"searchTerms": ["your brand"], "channels": ["546195"], "onlyNew": true, "publishedWithinDays": 2}`, Options > Timeout `310000`. Each returned row becomes one item; no new videos means no items.
4. **IF**: `{{ $json.status }}` is equal to `ok`. The false branch carries error rows.
5. **Slack** (Send Message):

   ```
   New Bilibili video ({{ $json.source }}: {{ $json.sourceInput }}): {{ $json.title }}
   {{ $json.authorName }} · {{ $json.viewCount }} views · {{ $json.likeCount }} likes · {{ $json.coinCount }} coins
   {{ $json.url }}
   ```

6. After importing, select your own credentials (the file has `REPLACE_WITH_YOUR_CREDENTIAL_ID` placeholders), change the keywords, channels and Slack channel, then activate.

## Make

1. Scenario schedule: **Every day**.
2. **HTTP > Make a request**: the run-sync URL, `POST`, header `Authorization: Bearer <token>`, raw JSON body, Parse response: Yes, Timeout 300.
3. **Flow Control > Iterator** over the response data, then a filter `status` = `ok`.
4. **Slack > Create a Message** (or Google Sheets > Add a Row) with `title`, `authorName`, `viewCount`, `likeCount`, `url`.

Or use Make's official Apify app: **Watch Actor Runs** on the task from Option 0, then **Get Dataset Items**. That keeps the task's own memory.

## Webhook or Google Sheets via Apify integrations

1. Open the task from Option 0 and go to **Integrations**.
2. **Google Sheets**: append the rows after each successful run. With `onlyNew` on, the sheet becomes a log of every new video, ready for "likes per channel per week" pivots.
3. **HTTP webhook** on **Run succeeded**: Apify sends `resource.defaultDatasetId`; your endpoint fetches `https://api.apify.com/v2/datasets/<id>/items` and stores the rows keyed on `bvid`.

Do not paste a URL that contains `?token=` into a spreadsheet formula: anyone with the sheet could read your token.

## Plain cron + curl

```bash
#!/usr/bin/env bash
set -euo pipefail
rows=$(curl -sS --fail-with-body -X POST \
  "https://api.apify.com/v2/acts/duongtuanvu1111~bilibili-scraper/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" -H "Content-Type: application/json" \
  -d '{"searchTerms": ["your brand"], "channels": ["546195"], "onlyNew": true, "publishedWithinDays": 2}')
videos=$(echo "$rows" | jq -r '.[] | select(.status == "ok") | "\(.authorName): \(.title) (\(.viewCount) views)\n  \(.url)"')
[ -n "$videos" ] && echo "$videos" | mail -s "New Bilibili videos" you@example.com
```

Crontab: `0 7 * * * APIFY_TOKEN=$(cat ~/.apify_token) /usr/local/bin/new-bilibili-videos.sh` (token file with `chmod 600`).
