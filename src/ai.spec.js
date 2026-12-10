import { describe, it } from "node:test"
import { equal } from "node:assert"

describe("Tests for LLM Integration", () => {
	it("Must generate a valid SQL query for a simple question", async (ctx) => {
		ctx.mock.module("ai", {
			exports: {
				generateText: async ({system, prompt}) => {
					return {
						experimental_output:{
							sql: "SELECT * FROM access_logs",
							explanation: "Esta query faz um select na tabela access_logs"
						}
					}
				},
			Output: {
					object: ({ schema }) => ({ schema })
				}
			}
		})
		
		const { generateSqlObject } = await import("./ai.js")

		const question = "Como vejo toda a tabela access_logs?"
		const {sql, explanation} = await generateSqlObject(question)

		equal(typeof sql, "string")
		equal(sql.trim().length > 0, true)

		equal(sql.trim().toUpperCase().startsWith("SELECT"), true)
	})
})