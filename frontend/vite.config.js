export default { esbuild: { jsx: 'automatic' }, server: { proxy: { '/api': process.env.API_URL || 'http://localhost:8080' } } }
