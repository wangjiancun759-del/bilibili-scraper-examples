"""Run Bilibili Scraper and print the videos it returns.

pip install "apify-client>=3"
APIFY_TOKEN=... python python_example.py
"""
import os

from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])

run_input = {
    "searchTerms": ["minecraft"],  # any language: "原神", "python教程", ...
    "channels": ["https://space.bilibili.com/546195"],  # channel (UP主) links or mid numbers
    "trending": "none",  # "popular" (popular feed) or "ranking" (top 100)
    "maxResultsPerInput": 10,  # per keyword and per channel, 1-1000
    "includeDetails": True,  # likes, coins, shares, favorites, description
    # True: return only videos not returned by earlier runs. Direct API runs share one memory.
    "onlyNew": False,
    "proxyConfiguration": {"useApifyProxy": True},
}

# Starts the run and waits for it to finish.
run = client.actor("duongtuanvu1111/bilibili-scraper").call(run_input=run_input)

for video in client.dataset(run.default_dataset_id).iterate_items():
    if video["status"] != "ok":
        print(f"ERROR {video['sourceInput']}: {video['error']}")
        continue
    print(f"{video['publishedAt'][:10]}  {video['viewCount']:>9,} views  {video['likeCount'] or 0:>7,} likes  "
          f"{video['coinCount'] or 0:>6,} coins  {video['authorName']}")
    print(f"    {video['title']}")
    print(f"    {video['url']}  ({video['source']}: {video['sourceInput']})")
