import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
	const envs = loadEnv(mode, process.cwd(), "")
	const allowedHosts = JSON.parse(envs.VITE_ALLOWED_HOSTS || "[]")
	return ({
		plugins: [react()],
		server: {
			host: '0.0.0.0',
			allowedHosts: [...allowedHosts]
		}
	})
})
