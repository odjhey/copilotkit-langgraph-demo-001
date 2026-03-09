
import { serve } from "@hono/node-server"
import { Hono } from "hono"
import { logger } from 'hono/logger'


const app = new Hono()
app.use(logger())

app.post("/api/copilotkit", (c) => {
	return c.text("Hello, Hono!")
})

app.get("/", (c) => {
	return c.text("Hello, Hono!")
})

serve(app, (info) => {
	console.log(`Server is running on ${info.address} ${info.port}`)
})


