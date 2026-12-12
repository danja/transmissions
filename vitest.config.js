import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        globals: true,
        include: ['tests/**/*.spec.*'],
        exclude: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/tests_pending/**'],
        // Enabled via --coverage (npm run cov); replaces former nyc setup
        coverage: {
            provider: 'v8',
            include: ['src/**/*.js'],
            exclude: ['src/**/data/**'],
            reporter: ['text-summary', 'lcov'],
            reportsDirectory: 'spec/coverage',
            // Integration tests often fail without local services; still report
            reportOnFailure: true,
        },
    },
});
