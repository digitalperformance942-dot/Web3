/** @type {import('next').NextConfig} */
const nextConfig = {
  // wagmi + RainbowKit + WalletConnect/MetaMask SDK pull in optional deps that
  // are only used in React Native / dev mode. Webpack tries to resolve them at
  // build time -> "Module not found" on Vercel production.
  webpack: (config) => {
    // 1. Mark @coinbase/cdp-sdk optional ESM peers as external (server side)
    config.externals = config.externals || [];
    if (Array.isArray(config.externals)) {
      config.externals.push(({ request }, callback) => {
        if (request && (request.startsWith("@x402/") || request === "@coinbase/cdp-sdk/x402")) {
          return callback(null, `commonjs ${request}`);
        }
        callback();
      });
    }
    // 2. Stub optional React Native / dev-only modules so webpack doesn't crash
    config.resolve.fallback = {
      ...config.resolve.fallback,
      "@react-native-async-storage/async-storage": false,
      "pino-pretty": false,
    };
    return config;
  },
};

module.exports = nextConfig;

