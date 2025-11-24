# Comment Extractor

A web application that extracts comments from social media platforms (Facebook, YouTube, Instagram, TikTok) and exports them to Excel (.xlsx) or CSV format.

## Features

- ✅ Multi-platform support (YouTube, Facebook, Instagram, TikTok)
- ✅ Automatic platform detection from URL
- ✅ Comment extraction with metadata (author, text, likes, dates)
- ✅ Export to Excel (.xlsx) format
- ✅ Export to CSV format
- ✅ Beautiful, modern UI
- ✅ Real-time platform detection

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

## Running the Application

Start the server:

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode (for development)
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

The test suite includes:
- ✅ Unit tests for utility functions
- ✅ API endpoint tests with mocked external APIs
- ✅ Export functionality tests
- ✅ Integration tests for full workflows

All tests use mocked API calls, so no actual API keys are required for testing.

## API Keys Setup

### YouTube

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the YouTube Data API v3
4. Create credentials (API Key)
5. Copy the API key and paste it in the app when extracting YouTube comments

### Facebook

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create an app
3. Get an access token with `pages_read_engagement` permission
4. Use the access token in the app

### Instagram

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create an app and connect it to an Instagram Business account
3. Get an access token with appropriate permissions
4. Use the access token in the app

### TikTok

TikTok doesn't have a public API. Comment extraction for TikTok requires additional setup or third-party services.

## Usage

1. Open the web application in your browser
2. Paste a URL from YouTube, Facebook, Instagram, or TikTok
3. The platform will be automatically detected
4. Enter the required API key or access token (if needed)
5. Click "Extract Comments"
6. Review the extracted comments
7. Click "Download Excel" or "Download CSV" to export

## Supported URL Formats

- **YouTube**: `https://www.youtube.com/watch?v=VIDEO_ID` or `https://youtu.be/VIDEO_ID`
- **Facebook**: `https://www.facebook.com/PAGE/posts/POST_ID` or `https://www.facebook.com/POST_ID`
- **Instagram**: `https://www.instagram.com/p/MEDIA_ID/`
- **TikTok**: `https://www.tiktok.com/@username/video/VIDEO_ID`

## Project Structure

```
comment-extractor/
├── server.js          # Express server and API endpoints
├── package.json       # Dependencies and scripts
├── public/
│   ├── index.html     # Main HTML file
│   ├── styles.css     # Styling
│   └── app.js         # Frontend JavaScript
└── README.md          # This file
```

## Technologies Used

- **Backend**: Node.js, Express
- **Frontend**: HTML, CSS, JavaScript
- **Export**: xlsx library for Excel/CSV generation
- **APIs**: YouTube Data API v3, Facebook Graph API, Instagram Graph API

## Limitations

- YouTube: Requires API key, rate limits apply
- Facebook: Requires access token, may need page permissions
- Instagram: Requires access token and Instagram Business account
- TikTok: No official API available (placeholder implementation)

## License

MIT

## Contributing

Feel free to submit issues and enhancement requests!

