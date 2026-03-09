import {HumanMessage, AIMessage,} from "@langchain/core/messages"
import {  StateGraph, } from "@langchain/langgraph";
import {CopilotKitStateAnnotation} from "@copilotkit/sdk-js/langgraph"
import {Annotation} from "@langchain/langgraph"

export const graph = new StateGraph(Annotation.Root({
	...CopilotKitStateAnnotation.spec
}))
	.addNode("step1", (state) => {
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
	.addNode("step3", (state) => {
		console.log("step3")

		const matchedToolCall123 = state.messages.find(m => m.tool_call_id === "123")
		if (matchedToolCall123) {
			return {}
		}

		return {
			messages: [new AIMessage({
				tool_calls: [
					{
						id: "123",
						// args: {},
						// name: "incrementCounter",
						//name: "goToAbout",

						name: "updateSearch",
						args: {search: "zzz"},

						type: "tool_call"
					}
				]
			})]
		}
	})
	.addEdge("__start__", "step1")
	.addEdge("step1", "step2")
	.addEdge("step2", "step3")
	.addEdge("step3", "__end__")
	.compile()

