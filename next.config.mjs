import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { assertAppEnvironment } from './src/lib/environmentIsolation.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.discordapp.com',
      },
    ],
  },
};

export default function config(phase) {
  assertAppEnvironment(process.env, { development: phase === PHASE_DEVELOPMENT_SERVER });
  return nextConfig;
}
