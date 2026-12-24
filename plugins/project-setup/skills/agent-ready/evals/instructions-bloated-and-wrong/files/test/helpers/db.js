// Tests use the local test database unless TEST_DB says otherwise.
export const dbUrl = process.env.TEST_DB || 'postgres://localhost/shopfront_test';
