const SYNDICATION_ENDPOINT = "https://cdn.syndication.twimg.com/tweet-result";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "DOWNLOAD_TWEET_VIDEO") {
    handleDownload(message)
      .then((result) => sendResponse({ ok: true, ...result }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));

    return true;
  }

  return false;
});

async function handleDownload({ tweetId, tweetUrl }) {
  if (!tweetId) {
    throw new Error("Missing tweet id.");
  }

  const apiUrl = new URL(SYNDICATION_ENDPOINT);
  apiUrl.searchParams.set("id", tweetId);
  apiUrl.searchParams.set("token", "0");
  apiUrl.searchParams.set("lang", "en");

  const response = await fetch(apiUrl.toString(), {
    credentials: "omit"
  });

  if (!response.ok) {
    throw new Error(`Could not resolve video (${response.status}).`);
  }

  const payload = await response.json();
  const variant = pickBestVariant(payload);

  if (!variant) {
    throw new Error("No MP4 variant was found for this post.");
  }

  const filename = buildFilename({ tweetId, tweetUrl, variantUrl: variant.url });

  await chrome.downloads.download({
    url: variant.url,
    filename,
    saveAs: false
  });

  return {
    filename,
    variantUrl: variant.url
  };
}

function pickBestVariant(payload) {
  const candidates = [];
  const mediaDetails = Array.isArray(payload?.mediaDetails) ? payload.mediaDetails : [];

  for (const media of mediaDetails) {
    const variants = Array.isArray(media?.video_info?.variants) ? media.video_info.variants : [];
    for (const variant of variants) {
      if (variant?.content_type === "video/mp4" && variant.url) {
        candidates.push(variant);
      }
    }
  }

  const videoVariants = Array.isArray(payload?.video?.variants) ? payload.video.variants : [];
  for (const variant of videoVariants) {
    if (variant?.type === "video/mp4" && variant.src) {
      candidates.push({
        bitrate: inferBitrateFromUrl(variant.src),
        url: variant.src
      });
    }
  }

  return candidates
    .sort((left, right) => (right.bitrate || 0) - (left.bitrate || 0))[0];
}

function inferBitrateFromUrl(url) {
  const match = url.match(/\/(\d{3,4}x\d{3,4})\//);
  if (!match) {
    return 0;
  }

  const [width, height] = match[1].split("x").map(Number);
  return width * height;
}

function buildFilename({ tweetId, tweetUrl, variantUrl }) {
  const url = new URL(tweetUrl);
  const pathParts = url.pathname.split("/").filter(Boolean);
  const author = sanitizeFilename(pathParts[0] || "x");
  const extension = getExtensionFromUrl(variantUrl);

  return `${author}-${tweetId}${extension}`;
}

function getExtensionFromUrl(url) {
  try {
    const pathname = new URL(url).pathname;
    const match = pathname.match(/\.[a-z0-9]+$/i);
    return match ? match[0] : ".mp4";
  } catch {
    return ".mp4";
  }
}

function sanitizeFilename(value) {
  return value.replace(/[<>:"/\\|?*\x00-\x1F]/g, "-");
}
