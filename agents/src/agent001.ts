import "dotenv/config"

import {HumanMessage, AIMessage, SystemMessage,} from "@langchain/core/messages"
import {  interrupt, StateGraph, } from "@langchain/langgraph";
import {convertActionsToDynamicStructuredTools, CopilotKitStateAnnotation} from "@copilotkit/sdk-js/langgraph"
import {Annotation} from "@langchain/langgraph"
import { checkpointer } from "./checkpointer";

import {ChatOpenAI} from "@langchain/openai"



export const graph = new StateGraph(Annotation.Root({
	...CopilotKitStateAnnotation.spec,
	name: Annotation<string>()
}))
	.addNode("step1", (state) => {
		console.log("step1")
		return {
			// messages: [new AIMessage("halaka")]
		}
	})

	.addNode("llm", async (state, config) => {
     const model = new ChatOpenAI({
			model: "gpt-5-nano"
		 }).bindTools([
			...convertActionsToDynamicStructuredTools( state.copilotkit.actions)
		 ]
		)

		const system = new SystemMessage("You are a helpful assistant in helping the user accomplish tasks for the website.")
		const response = await model.invoke([
			system,
			...state.messages], config)

		 return {
			messages: response
		 }
	})

	.addNode("checkName", (state)=>{
		const name = 	interrupt("what name?")
		return {}
	})

//	.addNode("step2", () => {
//		console.log("step2")
//		return {
//			messages: [new HumanMessage("hello the quick brown fox jupes over the lazy dog")]
//		}
//	})


//	.addNode("step3", (state) => {
//		console.log("step3")
//
//		// const matchedToolCall123 = state.messages.find(m => m.tool_call_id === "123")
//		// if (matchedToolCall123) {
//		// 	return {}
//		// }
//
//		return {
//			messages: [new AIMessage({
//				tool_calls: [
//					{
//						id: "123",
//						args: {},
//						name: "incrementCounter",
//						//name: "goToAbout",
//
//						// name: "updateSearch",
//						// args: {search: "zzz"},
//
//						type: "tool_call"
//					}
//				]
//			})]
//		}
//	})

	.addEdge("__start__", "step1")
	.addConditionalEdges("step1", (state) => {
		if(state.name) {
			return "llm"
		}
		return "checkName"
	})
	.addEdge("checkName", "llm")
	//.addEdge("step2", "step3")
	//.addEdge("step3", "__end__")
	.addConditionalEdges("llm", ({messages, copilotkit}) => {

		const lastMessage = messages[messages.length - 1] as AIMessage
		if (lastMessage.tool_calls?.length) {
			const actions = copilotkit.actions
			const toolCallName = lastMessage.tool_calls[0].name
			// Only route to the tool node if the tool call is not a CopilotKit action
			if (!actions || actions.every(action => action.name !== toolCallName)) {
				// TODO: tool call node
				return "__end__"
			}
		}

		return "__end__"
	})
	.compile({checkpointer})

