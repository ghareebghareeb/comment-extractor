const request = require('supertest');
const axios = require('axios');

// Mock axios before importing server
jest.mock('axios');

// Import app after mocking axios
const app = require('../server');

describe('API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/extract', () => {
    test('should return 400 if URL is missing', async () => {
      const response = await request(app)
        .post('/api/extract')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('URL is required');
    });

    test('should return 400 for unsupported platform', async () => {
      const response = await request(app)
        .post('/api/extract')
        .send({ url: 'https://twitter.com/user/status/123' });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Unsupported platform');
    });

    describe('YouTube extraction', () => {
      test('should return 400 if API key is missing', async () => {
        const response = await request(app)
          .post('/api/extract')
          .send({ url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' });

        expect(response.status).toBe(400);
        expect(response.body.error).toContain('YouTube API key is required');
      });

      test('should return 400 for invalid YouTube URL', async () => {
        const response = await request(app)
          .post('/api/extract')
          .send({
            url: 'https://www.youtube.com/channel/UC123',
            apiKey: 'test-api-key'
          });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('Invalid YouTube URL');
      });

      test('should successfully extract YouTube comments', async () => {
        const mockComments = {
          items: [
            {
              snippet: {
                topLevelComment: {
                  snippet: {
                    authorDisplayName: 'Test User',
                    textDisplay: 'Great video!',
                    likeCount: 10,
                    publishedAt: '2024-01-01T00:00:00Z',
                    updatedAt: '2024-01-01T00:00:00Z'
                  }
                },
                totalReplyCount: 0
              }
            }
          ]
        };

        axios.get.mockResolvedValueOnce({ data: mockComments });

        const response = await request(app)
          .post('/api/extract')
          .send({
            url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            apiKey: 'test-api-key'
          });

        expect(response.status).toBe(200);
        expect(response.body.platform).toBe('youtube');
        expect(response.body.comments).toHaveLength(1);
        expect(response.body.comments[0].author).toBe('Test User');
        expect(response.body.comments[0].text).toBe('Great video!');
        expect(response.body.count).toBe(1);
      });

      test('should handle YouTube API errors', async () => {
        axios.get.mockRejectedValueOnce({
          response: {
            data: {
              error: {
                message: 'API key not valid'
              }
            }
          }
        });

        const response = await request(app)
          .post('/api/extract')
          .send({
            url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            apiKey: 'invalid-key'
          });

        expect(response.status).toBe(500);
        expect(response.body.error).toContain('YouTube API Error');
      });
    });

    describe('Facebook extraction', () => {
      test('should return 400 if access token is missing', async () => {
        const response = await request(app)
          .post('/api/extract')
          .send({ url: 'https://www.facebook.com/user/posts/123456' });

        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Facebook access token is required');
      });

      test('should return 400 if post ID cannot be extracted', async () => {
        const response = await request(app)
          .post('/api/extract')
          .send({
            url: 'https://www.facebook.com/user',
            accessToken: 'test-token'
          });

        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Could not extract Facebook post ID');
      });

      test('should successfully extract Facebook comments', async () => {
        const mockComments = {
          data: [
            {
              id: '123',
              message: 'Nice post!',
              from: { name: 'John Doe' },
              like_count: 5,
              created_time: '2024-01-01T00:00:00Z'
            }
          ]
        };

        axios.get.mockResolvedValueOnce({ data: mockComments });

        const response = await request(app)
          .post('/api/extract')
          .send({
            url: 'https://www.facebook.com/user/posts/123456',
            accessToken: 'test-token'
          });

        expect(response.status).toBe(200);
        expect(response.body.platform).toBe('facebook');
        expect(response.body.comments).toHaveLength(1);
        expect(response.body.comments[0].author).toBe('John Doe');
        expect(response.body.comments[0].text).toBe('Nice post!');
      });
    });

    describe('Instagram extraction', () => {
      test('should return 400 if access token is missing', async () => {
        const response = await request(app)
          .post('/api/extract')
          .send({ url: 'https://www.instagram.com/p/ABC123/' });

        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Instagram access token is required');
      });

      test('should return 400 if media ID cannot be extracted', async () => {
        const response = await request(app)
          .post('/api/extract')
          .send({
            url: 'https://www.instagram.com/user/',
            accessToken: 'test-token'
          });

        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Could not extract Instagram media ID');
      });

      test('should successfully extract Instagram comments', async () => {
        const mockComments = {
          data: [
            {
              id: '456',
              text: 'Amazing photo!',
              username: 'jane_doe',
              like_count: 3,
              timestamp: '2024-01-01T00:00:00Z'
            }
          ]
        };

        axios.get.mockResolvedValueOnce({ data: mockComments });

        const response = await request(app)
          .post('/api/extract')
          .send({
            url: 'https://www.instagram.com/p/ABC123/',
            accessToken: 'test-token'
          });

        expect(response.status).toBe(200);
        expect(response.body.platform).toBe('instagram');
        expect(response.body.comments).toHaveLength(1);
        expect(response.body.comments[0].author).toBe('jane_doe');
        expect(response.body.comments[0].text).toBe('Amazing photo!');
      });
    });

    describe('TikTok extraction', () => {
      test('should return error for TikTok (not implemented)', async () => {
        const response = await request(app)
          .post('/api/extract')
          .send({ url: 'https://www.tiktok.com/@user/video/123456' });

        expect(response.status).toBe(500);
        expect(response.body.error).toContain('TikTok comment extraction');
      });
    });
  });

  describe('POST /api/export/excel', () => {
    test('should return 400 if comments array is missing', async () => {
      const response = await request(app)
        .post('/api/export/excel')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Comments array is required');
    });

    test('should return 400 if comments is not an array', async () => {
      const response = await request(app)
        .post('/api/export/excel')
        .send({ comments: 'not an array' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Comments array is required');
    });

    test('should successfully export comments to Excel', async () => {
      const comments = [
        {
          platform: 'YouTube',
          author: 'Test User',
          text: 'Great video!',
          likes: 10,
          publishedAt: '2024-01-01T00:00:00Z'
        }
      ];

      const response = await request(app)
        .post('/api/export/excel')
        .send({ comments });

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('spreadsheetml.sheet');
      expect(response.headers['content-disposition']).toContain('comments.xlsx');
      // In supertest, response.body for binary data needs special handling
      // Just verify the response was successful and headers are correct
      expect(response.body).toBeDefined();
    });
  });

  describe('POST /api/export/csv', () => {
    test('should return 400 if comments array is missing', async () => {
      const response = await request(app)
        .post('/api/export/csv')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Comments array is required');
    });

    test('should return 400 if comments is not an array', async () => {
      const response = await request(app)
        .post('/api/export/csv')
        .send({ comments: 'not an array' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Comments array is required');
    });

    test('should successfully export comments to CSV', async () => {
      const comments = [
        {
          platform: 'YouTube',
          author: 'Test User',
          text: 'Great video!',
          likes: 10,
          publishedAt: '2024-01-01T00:00:00Z'
        }
      ];

      const response = await request(app)
        .post('/api/export/csv')
        .send({ comments });

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('text/csv');
      expect(response.headers['content-disposition']).toContain('comments.csv');
      expect(typeof response.text).toBe('string');
      expect(response.text).toContain('Test User');
    });
  });
});

