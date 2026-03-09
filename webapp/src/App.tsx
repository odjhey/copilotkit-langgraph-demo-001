import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { CopilotSidebar } from '@copilotkit/react-ui'
import { CopilotKit, useCopilotAction } from '@copilotkit/react-core'
import "@copilotkit/react-ui/styles.css";
import { createRootRoute, createRoute, createRouter, Outlet, useNavigate } from '@tanstack/react-router'
import { Report001 } from './pages/some-report'
import { useInterrupt } from '@copilotkit/react-core/v2'


const rootRoute = createRootRoute({
	component: () => (<Layout><Outlet></Outlet>
			<CopilotSidebar />
	</Layout>)
})
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: function Index() {
    return (<Content></Content>)
  },
})

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: function About() {
    return <div className="p-2">Hello from About!</div>
  },
})

const reportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/report001',
	component: Report001,
	validateSearch: (search: Record<string, unknown>) => ({
		search: (search?.search as string) || ''
	})
})


const routeTree = rootRoute.addChildren([indexRoute, aboutRoute, reportRoute])
export const router = createRouter({ routeTree })
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

function Layout({ children }: { children: React.ReactNode }) {
	return <CopilotKit 
	enableInspector={true}
	runtimeUrl='/api/copilotkit' agent='agent001'
	threadId='105446c4-6dc9-4c9c-9393-75c6cd4976ea'
	>
		{children}
	</CopilotKit>

}

function Content() {
	const [count, setCount] = useState(0)
	const navigate = useNavigate()

	useInterrupt({
		agentId: "agent001",
		render: ({event, resolve}) => {
			return <div>
            <p>{event.value}</p>
            <form onSubmit={(e) => {
                e.preventDefault();
                resolve((e.target as HTMLFormElement).response.value);
            }}>
                <input type="text" name="response" placeholder="Enter your response" />
                <button type="submit">Submit</button>
            </form>
        </div>
		}
	})

	useCopilotAction({
		name: "incrementCounter",
		description: "increment counter",
		parameters: [],
		handler() {
			setCount(p => p+1)
		}
	})

	useCopilotAction({
		name: "goToAbout",
		description: "navigate to about page",
		parameters: [],
		handler() {
         navigate({to: "/about"})
		}
	})

	return (
		<>
			<div>
				<a href="https://vite.dev" target="_blank">
					<img src={viteLogo} className="logo" alt="Vite logo" />
				</a>
				<a href="https://react.dev" target="_blank">
					<img src={reactLogo} className="logo react" alt="React logo" />
				</a>
			</div>
			<h1>Vite + React</h1>
			<div className="card">
				<button onClick={() => setCount((count) => count + 1)}>
					count is {count}
				</button>
				<p>
					Edit <code>src/App.tsx</code> and save to test HMR
				</p>
			</div>
			<p className="read-the-docs">
				Click on the Vite and React logos to learn more
			</p>
		</>
	)
}

