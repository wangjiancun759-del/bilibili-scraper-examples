// Run Bilibili Scraper and print the videos it returns.
//
// npm install apify-client
// APIFY_TOKEN=... node javascript_example.mjs   (Node.js 22+ for apify-client 2.20+)
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

const input = {
    searchTerms: ['minecraft'], // any language: '原神', 'python教程', ...
    channels: ['https://space.bilibili.com/546195'], // channel (UP主) links or mid numbers
    trending: 'none', // 'popular' (popular feed) or 'ranking' (top 100)
    maxResultsPerInput: 10, // per keyword and per channel, 1-1000
    includeDetails: true, // likes, coins, shares, favorites, description
    onlyNew: false, // true: return only videos not returned by earlier runs (direct API runs share one memory)
    proxyConfiguration: { useApifyProxy: true },
};

// Starts the run and waits for it to finish.
const run = await client.actor('duongtuanvu1111/bilibili-scraper').call(input);
const { items } = await client.dataset(run.defaultDatasetId).listItems();

for (const video of items) {
    if (video.status !== 'ok') {
        console.log(`ERROR ${video.sourceInput}: ${video.error}`);
        continue;
    }
    console.log(`${video.publishedAt.slice(0, 10)}  ${video.viewCount} views  ${video.likeCount ?? 0} likes  ${video.coinCount ?? 0} coins  ${video.authorName}`);
    console.log(`    ${video.title}`);
    console.log(`    ${video.url}  (${video.source}: ${video.sourceInput})`);
}
