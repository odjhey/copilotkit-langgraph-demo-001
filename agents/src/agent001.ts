import {HumanMessage, AIMessage} from "@langchain/core/messages"
import { ReducedValue, StateGraph, StateSchema } from "@langchain/langgraph";
import { z } from "zod"
import {CopilotKitStateAnnotation} from "@copilotkit/sdk-js/langgraph"
import {Annotation} from "@langchain/langgraph"

export const graph = new StateGraph(Annotation.Root({
	...CopilotKitStateAnnotation.spec
}))
	.addNode("step1", () => {
		console.log("step1")
		return {
			messages: [new AIMessage("halaka")]
		}
	})
	.addNode("step2", () => {
		console.log("step2")
		return {
			messages: [new HumanMessage("hello the quick brown fox jupes over the lazy dog")]
		}
	})
	.addNode("step3", () => {
		console.log("step3")
		return {}
	})
	.addEdge("__start__", "step1")
	.addEdge("step1", "step2")
	.addEdge("step2", "step3")
	.addEdge("step3", "__end__")
	.compile()

