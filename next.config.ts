import type { NextConfig } from 'next';

const config: NextConfig = {
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    cpus: process.platform === 'win32' ? 2 : undefined,
  },
  devIndicators: false,
  logging: false,
  poweredByHeader: false,
};

export default config;
