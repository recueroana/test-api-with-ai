module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jest-allure2-reporter/environment-node',
  testMatch: ['**/tests/**/*.test.ts'],
  setupFiles: ['<rootDir>/tests/setup.ts'],
  globalSetup: '<rootDir>/tests/globalSetup.ts',
  globalTeardown: '<rootDir>/tests/globalTeardown.ts',
  reporters: [
    "default",
    ["jest-allure2-reporter", { resultsDir: "allure-results" }]
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  maxWorkers: 1,
  testTimeout: 30000,
  forceExit: true,
};