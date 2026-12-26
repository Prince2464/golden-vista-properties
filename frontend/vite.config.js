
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
            '/api': process.env.API_URL || 'http://localhost:8080'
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
        ]
    }
};
