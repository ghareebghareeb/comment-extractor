const express = require('express');
const cors = require('cors');
const axios = require('axios');
const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');
const { detectPlatform, extractYouTubeId, extractFacebookPostId, extractInstagramMediaId } = require('./utils');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Redirect root to landing page
app.get('/', (req, res) => {
  res.redirect('/landing.html');
});

// Extract comments from YouTube
async function extractYouTubeComments(videoId, apiKey) {
  try {
    const comments = [];
    let nextPageToken = null;

    do {
      const url = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${videoId}&maxResults=100&key=${apiKey}${nextPageToken ? `&pageToken=${nextPageToken}` : ''}`;
      
      const response = await axios.get(url);
      const items = response.data.items || [];

      for (const item of items) {
        const comment = item.snippet.topLevelComment.snippet;
        comments.push({
          platform: 'YouTube',
          author: comment.authorDisplayName,
          text: comment.textDisplay,
          likes: comment.likeCount,
          publishedAt: comment.publishedAt,
          updatedAt: comment.updatedAt
        });

        // Get replies
        if (item.snippet.totalReplyCount > 0 && item.replies) {
          for (const reply of item.replies.comments) {
            comments.push({
              platform: 'YouTube',
              author: reply.snippet.authorDisplayName,
              text: reply.snippet.textDisplay,
              likes: reply.snippet.likeCount,
              publishedAt: reply.snippet.publishedAt,
              updatedAt: reply.snippet.updatedAt,
              isReply: true,
              parentAuthor: comment.authorDisplayName
            });
          }
        }
      }

      nextPageToken = response.data.nextPageToken;
    } while (nextPageToken && comments.length < 1000); // Limit to 1000 comments

    return comments;
  } catch (error) {
    throw new Error(`YouTube API Error: ${error.response?.data?.error?.message || error.message}`);
  }
}

// Extract comments from Facebook (requires access token)
async function extractFacebookComments(postId, accessToken) {
  try {
    const url = `https://graph.facebook.com/v18.0/${postId}/comments?access_token=${accessToken}&limit=100`;
    const response = await axios.get(url);
    const comments = [];

    for (const comment of response.data.data || []) {
      comments.push({
        platform: 'Facebook',
        author: comment.from?.name || 'Unknown',
        text: comment.message,
        likes: comment.like_count || 0,
        publishedAt: comment.created_time,
        commentId: comment.id
      });
    }

    return comments;
  } catch (error) {
    throw new Error(`Facebook API Error: ${error.response?.data?.error?.message || error.message}`);
  }
}

// Extract Instagram comments (requires access token)
async function extractInstagramComments(mediaId, accessToken) {
  try {
    const url = `https://graph.instagram.com/v18.0/${mediaId}/comments?access_token=${accessToken}&limit=100`;
    const response = await axios.get(url);
    const comments = [];

    for (const comment of response.data.data || []) {
      comments.push({
        platform: 'Instagram',
        author: comment.username || 'Unknown',
        text: comment.text,
        likes: comment.like_count || 0,
        publishedAt: comment.timestamp,
        commentId: comment.id
      });
    }

    return comments;
  } catch (error) {
    throw new Error(`Instagram API Error: ${error.response?.data?.error?.message || error.message}`);
  }
}

// TikTok comment extraction (Note: TikTok doesn't have a public API, this is a placeholder)
async function extractTikTokComments(url) {
  // TikTok requires web scraping or unofficial APIs
  // This is a placeholder - in production, you'd need to use a scraping service
  // or TikTok's official API if available
  throw new Error('TikTok comment extraction requires additional setup. Please use YouTube, Facebook, or Instagram.');
}

// Main extraction endpoint
app.post('/api/extract', async (req, res) => {
  try {
    const { url, apiKey, accessToken } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const platform = detectPlatform(url);
    if (!platform) {
      return res.status(400).json({ error: 'Unsupported platform. Please use YouTube, Facebook, Instagram, or TikTok.' });
    }

    let comments = [];

    switch (platform) {
      case 'youtube':
        if (!apiKey) {
          return res.status(400).json({ error: 'YouTube API key is required. Get one from https://console.cloud.google.com/' });
        }
        const videoId = extractYouTubeId(url);
        if (!videoId) {
          return res.status(400).json({ error: 'Invalid YouTube URL' });
        }
        comments = await extractYouTubeComments(videoId, apiKey);
        break;

      case 'facebook':
        if (!accessToken) {
          return res.status(400).json({ error: 'Facebook access token is required' });
        }
        // Extract post ID from URL
        const fbPostId = extractFacebookPostId(url);
        if (!fbPostId) {
          return res.status(400).json({ error: 'Could not extract Facebook post ID from URL' });
        }
        comments = await extractFacebookComments(fbPostId, accessToken);
        break;

      case 'instagram':
        if (!accessToken) {
          return res.status(400).json({ error: 'Instagram access token is required' });
        }
        // Extract media ID from URL
        const igMediaId = extractInstagramMediaId(url);
        if (!igMediaId) {
          return res.status(400).json({ error: 'Could not extract Instagram media ID from URL' });
        }
        comments = await extractInstagramComments(igMediaId, accessToken);
        break;

      case 'tiktok':
        comments = await extractTikTokComments(url);
        break;

      default:
        return res.status(400).json({ error: 'Unsupported platform' });
    }

    res.json({ comments, platform, count: comments.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export to Excel
app.post('/api/export/excel', (req, res) => {
  try {
    const { comments } = req.body;

    if (!comments || !Array.isArray(comments)) {
      return res.status(400).json({ error: 'Comments array is required' });
    }

    // Create workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(comments);
    XLSX.utils.book_append_sheet(wb, ws, 'Comments');

    // Generate buffer
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=comments.xlsx');
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export to CSV
app.post('/api/export/csv', (req, res) => {
  try {
    const { comments } = req.body;

    if (!comments || !Array.isArray(comments)) {
      return res.status(400).json({ error: 'Comments array is required' });
    }

    // Create workbook and convert to CSV
    const ws = XLSX.utils.json_to_sheet(comments);
    const csv = XLSX.utils.sheet_to_csv(ws);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=comments.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Only start server if this file is run directly (not when imported for testing)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;

