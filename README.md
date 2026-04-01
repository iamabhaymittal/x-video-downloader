# X Video One-Click Downloader

A lightweight Chrome extension that adds a **Download MP4** button directly to video posts on [x.com](https://x.com) (formerly Twitter).

![Chrome Web Store](https://img.shields.io/badge/platform-Chrome-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/manifest-v3-green)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

## Features

- One-click MP4 download on any video tweet
- Automatically selects the highest quality variant available
- Clean pill-shaped button injected right into the tweet action bar
- Works on both `x.com` and `twitter.com`
- Zero configuration — install and go
- No tracking, no analytics, no third-party services

## How It Works

1. A **content script** observes the page and detects tweet articles that contain a `<video>` element.
2. It extracts the tweet ID from the post's permalink.
3. When you click **Download MP4**, the **background service worker** fetches the tweet's public syndication JSON from Twitter's CDN.
4. It picks the highest-bitrate `video/mp4` variant and triggers Chrome's download API.
5. The file is saved as `{author}-{tweetId}.mp4`.

## Installation

### From source (developer mode)

1. Clone this repository:
   ```bash
   git clone https://github.com/iamabhaymittal/x-video-downloader.git
   ```
2. Open **chrome://extensions** in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the cloned folder.
5. Navigate to [x.com](https://x.com) — a blue **Download MP4** button will appear on video tweets.

## Project Structure

```
.
├── manifest.json   # Chrome extension manifest (MV3)
├── background.js   # Service worker — handles syndication API + downloads
├── content.js      # Content script — scans tweets and injects download buttons
├── styles.css      # Styling for the download button
├── LICENSE         # MIT license
└── README.md       # You are here
```

## Permissions

| Permission | Why it's needed |
|---|---|
| `downloads` | To save the video file to your computer |
| Host access to `x.com` / `twitter.com` | To inject the download button into the page |
| Host access to `*.twimg.com` | To fetch tweet metadata and download the video |

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the [MIT License](LICENSE).

## Disclaimer

This extension is provided for personal use. Respect content creators' rights and Twitter/X's Terms of Service when downloading videos. The authors are not responsible for any misuse.
