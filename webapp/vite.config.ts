import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
	const envs = loadEnv(mode, process.cwd(), "")
	const allowedHosts = JSON.parse(envs.VITE_ALLOWED_HOSTS || "[]")
	console.log('envs', envs.VITE_AGENT_HOST)
	return ({
		plugins: [react()],
		server: {
			host: '0.0.0.0',
			allowedHosts: [...allowedHosts],

			proxy: {
				'/api': {
					target: envs.VITE_AGENT_HOST,
					changeOrigin: true,
				},
			},
		}
	})
})
