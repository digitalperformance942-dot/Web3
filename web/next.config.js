/** @type {import('next').NextConfig} */
const nextConfig = {
  // @coinbase/cdp-sdk (pulled in transitively via RainbowKit -> @wagmi/connectors
  // -> @base-org/account) is ESM-only and its optional `@x402/*` imports break
  // Next.js 14 webpack resolution. Mark them as external so webpack doesn't try
  // to bundle the missing optional ESM deps.
  webpack: (config) => {
    config.externals = config.externals || [];
    if (Array.isArray(config.externals)) {
      config.externals.push(({ request }, callback) => {
        if (request && (request.startsWith("@x402/") || request === "@coinbase/cdp-sdk/x402")) {
          return callback(null, `commonjs ${request}`);
        }
        callback();
      });
    }
    return config;
  },
};

module.exports = nextConfig;

