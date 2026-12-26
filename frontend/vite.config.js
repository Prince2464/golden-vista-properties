
const backendUrl =
    process.env.VITE_API_URL ||
    process.env.API_URL ||
    'http://localhost:8080';

export default {
    esbuild: {
        jsx: 'automatic'
    },

    server: {
        host: '0.0.0.0',

        allowedHosts: [
            'golden-vista-properties.com',
            'www.golden-vista-properties.com',
            'golden-vista-properties.up.railway.app'
        ],

        proxy: {
            '/api': {
                target: backendUrl,
                changeOrigin: true
            }
        }
    },

    preview: {
        host: '0.0.0.0',
        port: Number(process.env.PORT) || 8080,
        strictPort: true,

        allowedHosts: [
            'golden-vista-properties.com',
            'www.golden-vista-properties.com',
            'golden-vista-properties.up.railway.app'
        ],

        // Forward sitemap requests to Spring Boot
        proxy: {
            '/sitemap.xml': {
                target: backendUrl,
                changeOrigin: true,
                secure: true
            }
        }
    }
};
