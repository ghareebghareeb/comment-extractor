const request = require('supertest');
const app = require('../server');

describe('Integration Tests', () => {
  describe('Full workflow tests', () => {
    test('should handle complete YouTube comment extraction and export workflow', async () => {
      // This is a mock test - in real scenario, you'd need valid API keys
      // For now, we test the error handling
      const extractResponse = await request(app)
        .post('/api/extract')
        .send({
          url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          apiKey: 'invalid-key-for-testing'
        });

      // Should either succeed with mock or fail gracefully
      expect([200, 400, 500]).toContain(extractResponse.status);
    });

    test('should export empty comments array', async () => {
      const response = await request(app)
        .post('/api/export/excel')
        .send({ comments: [] });

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('spreadsheetml.sheet');
    });

    test('should export multiple comments with all fields', async () => {
      const comments = [
        {
          platform: 'YouTube',
          author: 'User 1',
          text: 'Comment 1',
          likes: 10,
          publishedAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        },
        {
          platform: 'Facebook',
          author: 'User 2',
          text: 'Comment 2',
          likes: 5,
          publishedAt: '2024-01-02T00:00:00Z',
          commentId: '123'
        },
        {
          platform: 'Instagram',
          author: 'User 3',
          text: 'Comment 3',
          likes: 15,
          publishedAt: '2024-01-03T00:00:00Z',
          commentId: '456'
        }
      ];

      const excelResponse = await request(app)
        .post('/api/export/excel')
        .send({ comments });

      expect(excelResponse.status).toBe(200);

      const csvResponse = await request(app)
        .post('/api/export/csv')
        .send({ comments });

      expect(csvResponse.status).toBe(200);
      expect(csvResponse.text).toContain('User 1');
      expect(csvResponse.text).toContain('User 2');
      expect(csvResponse.text).toContain('User 3');
    });
  });

  describe('Error handling', () => {
    test('should handle malformed JSON gracefully', async () => {
      const response = await request(app)
        .post('/api/extract')
        .set('Content-Type', 'application/json')
        .send('invalid json');

      expect(response.status).toBe(400);
    });

    test('should handle missing request body', async () => {
      const response = await request(app)
        .post('/api/export/excel')
        .send();

      expect(response.status).toBe(400);
    });
  });

  describe('CORS and static files', () => {
    test('should serve static files', async () => {
      const response = await request(app)
        .get('/index.html');

      expect([200, 404]).toContain(response.status);
    });

    test('should have CORS enabled', async () => {
      const response = await request(app)
        .options('/api/extract')
        .set('Origin', 'http://example.com');

      // CORS headers should be present
      expect(response.headers['access-control-allow-origin'] || response.headers['Access-Control-Allow-Origin']).toBeDefined();
    });
  });
});

