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

// some backend
app.get("/api/backend/report001", (c) => {
	const search = c.req.query('search') || ''
	
	const allData = [
		{col1: "hello_000", col2: "world_124", col3: "data_A"},
		{col1: "hello_xxx", col2: "world_124", col3: "data_B"},
		{col1: "hello_yyy", col2: "world_X10", col3: "data_C"},
		{col1: "hello_zzz", col2: "world_X10", col3: "data_D"},
		{col1: "test_001", col2: "sample_999", col3: "data_E"},
		{col1: "test_002", col2: "sample_888", col3: "data_F"},
	]
	
	const filteredData = search
		? allData.filter(row => row.col1.toLowerCase().includes(search.toLowerCase()))
		: allData
	
	return c.json(filteredData)
})

app.get("/", (c) => {
	return c.text("Hello, Hono!")
})


serve(app, (info) => {
	console.log(`Server is running on ${info.address} ${info.port}`)
})


