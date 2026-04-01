const PROCESSED_FLAG = "data-x-video-download-ready";
const BUTTON_CLASS = "x-video-download-button";
const BUTTON_LABEL = "Download MP4";
const SCAN_INTERVAL_MS = 1200;

start();

function start() {
  scanTweets();

  const observer = new MutationObserver(() => {
    scanTweets();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  window.setInterval(scanTweets, SCAN_INTERVAL_MS);
}

function scanTweets() {
  const tweets = document.querySelectorAll(`article:not([${PROCESSED_FLAG}])`);

  for (const tweet of tweets) {
    if (!tweetHasVideo(tweet)) {
      continue;
    }

    const metadata = getTweetMetadata(tweet);
    if (!metadata) {
      continue;
    }

    if (mountButton(tweet, metadata)) {
      tweet.setAttribute(PROCESSED_FLAG, "true");
    }
  }
}

function tweetHasVideo(tweet) {
  if (tweet.querySelector('video')) {
    return true;
  }

  return Boolean(tweet.querySelector('[data-testid="videoComponent"]'));
}

function getTweetMetadata(tweet) {
  const links = [...tweet.querySelectorAll('a[href*="/status/"]')];

  for (const link of links) {
    const url = normalizeTweetUrl(link.href);
    if (!url) {
      continue;
    }

    const match = url.pathname.match(/^\/([^/]+)\/status\/(\d+)/);
    if (!match) {
      continue;
    }

    return {
      tweetUrl: url.toString(),
      tweetId: match[2]
    };
  }

  return null;
}

function normalizeTweetUrl(href) {
  try {
    const url = new URL(href, window.location.origin);
    url.search = "";
    url.hash = "";
    return url;
  } catch {
    return null;
  }
}

function mountButton(tweet, metadata) {
  if (tweet.querySelector(`.${BUTTON_CLASS}`)) {
    return true;
  }

  const actionBar = tweet.querySelector('[role="group"]');
  if (!actionBar) {
    return false;
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = BUTTON_CLASS;
  button.textContent = BUTTON_LABEL;
  button.setAttribute("aria-label", BUTTON_LABEL);

  button.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (button.disabled) {
      return;
    }

    setButtonState(button, "Downloading...", true);
    button.title = "";

    try {
      const response = await chrome.runtime.sendMessage({
        type: "DOWNLOAD_TWEET_VIDEO",
        ...metadata
      });

      if (!response?.ok) {
        throw new Error(response?.error || "Download failed.");
      }

      setButtonState(button, "Saved", false);
      window.setTimeout(() => setButtonState(button, BUTTON_LABEL, false), 1800);
    } catch (error) {
      setButtonState(button, "Failed", false);
      button.title = error.message;
      window.setTimeout(() => setButtonState(button, BUTTON_LABEL, false), 2200);
    }
  });

  actionBar.appendChild(button);
  return true;
}

function setButtonState(button, label, disabled) {
  button.textContent = label;
  button.disabled = disabled;
}
