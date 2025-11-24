const {
  detectPlatform,
  extractYouTubeId,
  extractFacebookPostId,
  extractInstagramMediaId
} = require('../utils');

describe('Utility Functions', () => {
  describe('detectPlatform', () => {
    test('should detect YouTube platform from youtube.com URL', () => {
      expect(detectPlatform('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('youtube');
    });

    test('should detect YouTube platform from youtu.be URL', () => {
      expect(detectPlatform('https://youtu.be/dQw4w9WgXcQ')).toBe('youtube');
    });

    test('should detect Facebook platform', () => {
      expect(detectPlatform('https://www.facebook.com/user/posts/123456')).toBe('facebook');
      expect(detectPlatform('https://facebook.com/123456')).toBe('facebook');
    });

    test('should detect Instagram platform', () => {
      expect(detectPlatform('https://www.instagram.com/p/ABC123/')).toBe('instagram');
      expect(detectPlatform('https://instagram.com/p/XYZ789/')).toBe('instagram');
    });

    test('should detect TikTok platform', () => {
      expect(detectPlatform('https://www.tiktok.com/@user/video/123456')).toBe('tiktok');
      expect(detectPlatform('https://tiktok.com/@user/video/789012')).toBe('tiktok');
    });

    test('should return null for unsupported platform', () => {
      expect(detectPlatform('https://twitter.com/user/status/123')).toBeNull();
      expect(detectPlatform('https://example.com')).toBeNull();
      expect(detectPlatform('')).toBeNull();
    });
  });

  describe('extractYouTubeId', () => {
    test('should extract video ID from standard YouTube URL', () => {
      expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    });

    test('should extract video ID from youtu.be URL', () => {
      expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    });

    test('should extract video ID from embed URL', () => {
      expect(extractYouTubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    });

    test('should extract video ID from URL with additional parameters', () => {
      expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s')).toBe('dQw4w9WgXcQ');
    });

    test('should return null for invalid YouTube URL', () => {
      expect(extractYouTubeId('https://www.youtube.com/channel/UC123')).toBeNull();
      expect(extractYouTubeId('https://example.com')).toBeNull();
      expect(extractYouTubeId('not a url')).toBeNull();
    });
  });

  describe('extractFacebookPostId', () => {
    test('should extract post ID from posts URL', () => {
      expect(extractFacebookPostId('https://www.facebook.com/user/posts/123456789')).toBe('123456789');
    });

    test('should extract post ID from numeric URL', () => {
      expect(extractFacebookPostId('https://www.facebook.com/123456789')).toBe('123456789');
    });

    test('should return undefined for invalid URL', () => {
      expect(extractFacebookPostId('https://www.facebook.com/user')).toBeUndefined();
      expect(extractFacebookPostId('https://example.com')).toBeUndefined();
    });
  });

  describe('extractInstagramMediaId', () => {
    test('should extract media ID from Instagram URL', () => {
      expect(extractInstagramMediaId('https://www.instagram.com/p/ABC123xyz/')).toBe('ABC123xyz');
    });

    test('should extract media ID from URL with query parameters', () => {
      expect(extractInstagramMediaId('https://www.instagram.com/p/ABC123xyz/?utm_source=ig_web')).toBe('ABC123xyz');
    });

    test('should return undefined for invalid URL', () => {
      expect(extractInstagramMediaId('https://www.instagram.com/user/')).toBeUndefined();
      expect(extractInstagramMediaId('https://example.com')).toBeUndefined();
    });
  });
});

