// Platform detection
function detectPlatform(url) {
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return 'youtube';
  } else if (url.includes('facebook.com')) {
    return 'facebook';
  } else if (url.includes('instagram.com')) {
    return 'instagram';
  } else if (url.includes('tiktok.com')) {
    return 'tiktok';
  }
  return null;
}

// Extract YouTube video ID
function extractYouTubeId(url) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

// Extract Facebook post ID from URL
function extractFacebookPostId(url) {
  return url.match(/\/posts\/([^\/\?]+)/)?.[1] || url.match(/\/(\d+)/)?.[1];
}

// Extract Instagram media ID from URL
function extractInstagramMediaId(url) {
  return url.match(/\/p\/([^\/\?]+)/)?.[1];
}

module.exports = {
  detectPlatform,
  extractYouTubeId,
  extractFacebookPostId,
  extractInstagramMediaId
};

