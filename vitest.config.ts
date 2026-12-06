import { readFileSync } from 'node:fs'
import { parse } from 'dotenv'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // same environment the tap run used (.env.test)
    env: {
      ...parse(readFileSync('.env.test')),
      // allow pointing the run at another MongoDB, e.g. a throwaway container
      ...(process.env.DATABASE_URL ? { DATABASE_URL: process.env.DATABASE_URL } : {}),
    },
    testTimeout: 60_000,
    hookTimeout: 60_000,
    // integrated tests share one MongoDB, run files one after another
    fileParallelism: false,
  },
})
