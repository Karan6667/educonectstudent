/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    serverComponentsExternalPackages: ['mongodb', 'kerberos', 'snappy', '@mongodb-js/zstd'],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        util: false,
        url: false,
        assert: false,
        http: false,
        https: false,
        os: false,
        buffer: false,
      };
    }
    
    // Exclude problematic native modules from client bundle
    config.externals = config.externals || [];
    if (!isServer) {
      config.externals.push({
        'kerberos': 'commonjs kerberos',
        'snappy': 'commonjs snappy',
        '@mongodb-js/zstd': 'commonjs @mongodb-js/zstd',
        'mongodb': 'commonjs mongodb',
      });
    }
    
    return config;
  },
}

export default nextConfig
