// Test environment: point the app at the test database before any module reads env.
process.env.NODE_ENV = process.env.NODE_ENV ?? 'test';
process.env.DATABASE_URL =
  process.env.DATABASE_URL_TEST ?? 'postgres://arifget:arifget@localhost:5433/arifget_test';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret-that-is-definitely-long-enough-123';
process.env.CORS_ORIGINS = process.env.CORS_ORIGINS ?? 'http://localhost:5173';
process.env.LOG_LEVEL = 'silent';
