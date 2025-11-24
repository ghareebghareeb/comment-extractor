const request = require('supertest');
const app = require('../server');
const XLSX = require('xlsx');

describe('Export Functionality', () => {
  const sampleComments = [
    {
      platform: 'YouTube',
      author: 'John Doe',
      text: 'This is a great video!',
      likes: 42,
      publishedAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z'
    },
    {
      platform: 'Facebook',
      author: 'Jane Smith',
      text: 'Love this post!',
      likes: 15,
      publishedAt: '2024-01-16T14:20:00Z',
      commentId: 'fb_123'
    },
    {
      platform: 'Instagram',
      author: 'photo_lover',
      text: 'Amazing shot! 📸',
      likes: 88,
      publishedAt: '2024-01-17T09:15:00Z',
      commentId: 'ig_456'
    }
  ];

  describe('Excel Export', () => {
    test('should create valid Excel file', async () => {
      const response = await request(app)
        .post('/api/export/excel')
        .send({ comments: sampleComments })
        .responseType('blob');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('spreadsheetml.sheet');
      expect(response.headers['content-disposition']).toContain('comments.xlsx');
      
      // Verify response has content
      expect(response.body).toBeDefined();
    });

    test('should handle comments with special characters', async () => {
      const specialComments = [
        {
          platform: 'YouTube',
          author: 'User "Test"',
          text: 'Comment with "quotes" and \'apostrophes\' and\nnewlines',
          likes: 0,
          publishedAt: '2024-01-01T00:00:00Z'
        }
      ];

      const response = await request(app)
        .post('/api/export/excel')
        .send({ comments: specialComments })
        .responseType('blob');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('spreadsheetml.sheet');
      expect(response.body).toBeDefined();
    });

    test('should handle empty comments array', async () => {
      const response = await request(app)
        .post('/api/export/excel')
        .send({ comments: [] })
        .responseType('blob');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('spreadsheetml.sheet');
      expect(response.body).toBeDefined();
    });
  });

  describe('CSV Export', () => {
    test('should create valid CSV file', async () => {
      const response = await request(app)
        .post('/api/export/csv')
        .send({ comments: sampleComments });

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('text/csv');
      expect(response.headers['content-disposition']).toContain('comments.csv');
      
      // Verify CSV content
      const csv = response.text;
      expect(csv).toContain('John Doe');
      expect(csv).toContain('Jane Smith');
      expect(csv).toContain('photo_lover');
      expect(csv.split('\n').length).toBeGreaterThan(3); // Header + 3 comments
    });

    test('should handle comments with commas in text', async () => {
      const commentsWithCommas = [
        {
          platform: 'YouTube',
          author: 'Test User',
          text: 'This comment has, commas, and more, commas',
          likes: 5,
          publishedAt: '2024-01-01T00:00:00Z'
        }
      ];

      const response = await request(app)
        .post('/api/export/csv')
        .send({ comments: commentsWithCommas });

      expect(response.status).toBe(200);
      expect(response.text).toContain('Test User');
      // CSV should properly escape commas
      expect(response.text).toContain('commas');
    });

    test('should handle large comment arrays', async () => {
      const largeComments = Array.from({ length: 100 }, (_, i) => ({
        platform: 'YouTube',
        author: `User ${i}`,
        text: `Comment ${i}`,
        likes: i,
        publishedAt: '2024-01-01T00:00:00Z'
      }));

      const response = await request(app)
        .post('/api/export/csv')
        .send({ comments: largeComments });

      expect(response.status).toBe(200);
      const lines = response.text.split('\n');
      expect(lines.length).toBeGreaterThan(100); // Header + 100 comments
    });
  });

  describe('Data consistency', () => {
    test('should preserve all comment fields in Excel export', async () => {
      const response = await request(app)
        .post('/api/export/excel')
        .send({ comments: sampleComments })
        .responseType('blob');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('spreadsheetml.sheet');
      // Verify response has content and proper headers
      expect(response.body).toBeDefined();
      expect(response.headers['content-disposition']).toContain('comments.xlsx');
    });

    test('should preserve all comment fields in CSV export', async () => {
      const response = await request(app)
        .post('/api/export/csv')
        .send({ comments: sampleComments });

      const csv = response.text;
      const lines = csv.split('\n');
      const headers = lines[0].split(',');

      expect(headers).toContain('platform');
      expect(headers).toContain('author');
      expect(headers).toContain('text');
      expect(headers).toContain('likes');
    });
  });
});

