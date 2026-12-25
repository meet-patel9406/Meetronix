/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,

  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      'three',
      '@react-three/fiber',
      '@react-three/drei',
      'lenis',
    ],
  },

  // Disable Next.js built-in static image imports so that
  // `import img from './foo.png'` returns a URL string (like Vite),
  // keeping all existing <img src={img}> patterns working unchanged.
  images: {
    disableStaticImages: true,
  },

  webpack: (config) => {
    // Handle image imports as asset/resource (returns URL strings)
    config.module.rules.push({
      test: /\.(png|jpe?g|gif|webp|avif|ico)$/i,
      type: 'asset/resource',
    });

    // Handle video/audio imports
    config.module.rules.push({
      test: /\.(mp4|webm|ogg|mp3|wav)$/i,
      type: 'asset/resource',
    });

    // Handle SVG imports as asset/resource (returns URL strings)
    config.module.rules.push({
      test: /\.svg$/i,
      type: 'asset/resource',
    });

    return config;
  },

  // Migrate vercel.json rewrites to Next.js config
  async rewrites() {
    return [
      {
        source: '/meetpatel-private-work/xmas',
        destination: '/meetpatel-private-work/xmas/index.html',
      },
      {
        source: '/meetpatel-private-work/xmas/',
        destination: '/meetpatel-private-work/xmas/index.html',
      },
      {
        source: '/meetpatel-private-work/xmas/:name((?!portal$|track$)[^./]+)',
        destination: '/meetpatel-private-work/xmas/index.html',
      },
      {
        source: '/meetpatel-private-work/xmas/:name((?!portal$|track$)[^./]+)/',
        destination: '/meetpatel-private-work/xmas/index.html',
      },
      {
        source: '/api/:path*',
        destination: 'http://3.110.19.162:4000/api/:path*',
      },
      {
        source: '/health',
        destination: 'http://3.110.19.162:4000/health',
      },
      {
        source: '/assets/:path*',
        destination: 'http://3.110.19.162:4000/assets/:path*',
      },
    ];
  },
};

export default nextConfig;
