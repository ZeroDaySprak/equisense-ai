import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["financialmodelingprep.com", "logo.clearbit.com"],
  },
  env: {
    FMP_API_KEY: process.env.FMP_API_KEY,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    ALPHA_VANTAGE_KEY: process.env.ALPHA_VANTAGE_KEY,
  },
};

export default nextConfig;
