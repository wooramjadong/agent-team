/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    webpack: (config) => {
        // PDF.js worker 설정
        config.resolve.alias.canvas = false;
        config.resolve.alias.encoding = false;
        return config;
    },
    api: {
        bodyParser: {
            sizeLimit: '50mb',
        },
    },
};

module.exports = nextConfig;
