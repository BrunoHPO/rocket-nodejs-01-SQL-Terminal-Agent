import { createInterface } from "node:readline"
import { styleText } from "node:util"
import { generateSqlObject, generateTextAnswer } from "./ai.js"
import { createDb } from "./db.js"
import { DB_NAME } from "./vars.js"

const db = createDb(DB_NAME)
const rl = createInterface({
	input: process.stdin,
	output: process.stdout,
	terminal: true,
})

function prompt(text) {
	return new Promise(resolve => rl.question(text, resolve))
}

rl.on("close", () => {
	db.close()
	console.log(styleText("gray", "\nFinishing interaction with AIgent, see ya !!!"))
	process.exit(0)
})

console.log("\nWelcome to the SQL Terminal AIgent !!! CTRL+C to leave the application, thks")
while (true){
	const question = await prompt(styleText(["bold", "cyan"], "Ask:"))
	if (!question.trim()) continue

	try {
		const sqlObject = await generateSqlObject(question)
		const {sql, explanation} = sqlObject

		console.log(styleText("cyan", "\nSQL query asked:"))
		console.log(styleText("red", sql))
		console.log(styleText("cyan", "\nExplanation:"))
		console.log(styleText("yellow", explanation))

		const confirm = await prompt(styleText(["bold", "green"], "\nWould you like to execute the suggested query shown ? (Y/N)   "))
		if (confirm.toLowerCase() === "y"){
			const result = await db.prepare(sql).all().map(row => ({...row}))
			const answer = await generateTextAnswer({question, sql, rows: result})

			console.log(styleText("green", "\nAnswer:"))
			console.log(answer)
		} else {
			console.log(styleText("yellow", "Query not executed!!!"))
		}
	} catch (error) {
		console.log(styleText("red", "Error:"), error.message)
	}
}