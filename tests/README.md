# Test Suite Documentation

This directory contains comprehensive tests for the Comment Extractor application.

## Test Files

### `utils.test.js`
Tests for utility functions:
- Platform detection (YouTube, Facebook, Instagram, TikTok)
- YouTube video ID extraction
- Facebook post ID extraction
- Instagram media ID extraction

**Coverage:** All utility functions with edge cases

### `api.test.js`
Tests for API endpoints:
- `/api/extract` endpoint
  - URL validation
  - Platform detection
  - YouTube comment extraction (with mocked API)
  - Facebook comment extraction (with mocked API)
  - Instagram comment extraction (with mocked API)
  - TikTok error handling
  - Error responses
- `/api/export/excel` endpoint
  - Validation
  - File generation
- `/api/export/csv` endpoint
  - Validation
  - File generation

**Coverage:** All API endpoints with success and error scenarios

### `export.test.js`
Detailed tests for export functionality:
- Excel export with various data types
- CSV export with special characters
- Large dataset handling
- Data consistency checks
- Empty array handling

**Coverage:** Export functionality edge cases

### `integration.test.js`
End-to-end integration tests:
- Complete workflow tests
- Error handling
- CORS configuration
- Static file serving

**Coverage:** Full application flow

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Coverage

The test suite aims for:
- **70%+ code coverage** across all modules
- **100% coverage** of critical paths (API endpoints, utility functions)
- **Edge case testing** for error scenarios

## Mocking

- **Axios** is mocked for API tests to avoid making real API calls
- External API responses are simulated with realistic data structures
- No actual API keys or tokens are required for testing

## Test Structure

Each test file follows this structure:
1. **Setup** - Mock dependencies and prepare test data
2. **Execution** - Call the function/endpoint being tested
3. **Assertion** - Verify expected behavior and responses

## Adding New Tests

When adding new features:
1. Add unit tests for new utility functions in `utils.test.js`
2. Add API tests for new endpoints in `api.test.js`
3. Add integration tests if the feature affects multiple components
4. Update this documentation

## Continuous Integration

These tests are designed to run in CI/CD pipelines:
- Fast execution (< 2 seconds)
- No external dependencies
- Deterministic results
- Clear error messages

