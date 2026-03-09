import "./otel"

import { serve } from "@hono/node-server"
import { Hono } from "hono"
import { logger } from 'hono/logger'

import { CopilotRuntime, copilotRuntimeNextJSAppRouterEndpoint } from "@copilotkit/runtime"
import { LangGraphAgent } from "@copilotkit/runtime/langgraph"

import { startServer } from "@langchain/langgraph-api/server"



const app = new Hono()
app.use(logger())


// build the langgraph api
const langgraphServer = await startServer({
	port: 3001, // dummy
	host: 'localhost', // dummy
	nWorkers: 5,
	cwd: process.cwd(),
	graphs: {
		'agent001': './src/agent001.ts:graph'
	},

})

// @ts-ignore: expect error as i have patched the startServer to return a hono app
app.route("/api/langgraph", langgraphServer)

// create objs needed by bff
const runtime = new CopilotRuntime({
	agents: {
		agent001: new LangGraphAgent({
			deploymentUrl: "http://localhost:3000/api/langgraph",
			graphId: "agent001",
		})
	}
})

const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
	runtime, endpoint: "/api/copilotkit"
})

// bff
app.post("/api/copilotkit", (c) => {
	return handleRequest(c.req.raw)
})

app.get("/", (c) => {
	return c.text("Hello, Hono!")
})

serve(app, (info) => {
	console.log(`Server is running on ${info.address} ${info.port}`)
})


