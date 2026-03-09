import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite"
import Database from "better-sqlite3"

// ======
const db = new Database("langgraph.db")
export const checkpointer = new SqliteSaver(db)
