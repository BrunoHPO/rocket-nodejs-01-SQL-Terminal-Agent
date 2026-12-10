import { createReadStream } from "node:fs"
import { createInterface } from "node:readline"
import { LOG_FILE, LOG_INTERVAL, DB_NAME } from "./vars.js"
import { createDb } from "./db.js"

const db = createDb(DB_NAME)
const fileStream = createReadStream(LOG_FILE)
const rl = createInterface({
	input: fileStream,
	crlfDelay: Infinity,
})

console.log(`Reading ${LOG_FILE} and inserting to the DTB...`)

let count = 0

for await (const line of rl) {
	if (!line.trim()) continue

	let record
	try {
		record = JSON.parse(line)
	} catch (_) {
		continue
	}

	db.prepare(`
		INSERT INTO access_logs (
			ip,
			username,
			first_name,
			last_name,
			email,
			location,
			job_area,
			company,
			job_title,
			id,
			timestamp
		) VALUES (
			?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
		)
	`).run(
		record.ip,
		record.username,
		record.first_name,
		record.last_name,
		record.email,
		record.location,
		record.job_area,
		record.company,
		record.job_title,
		record.id,
		record.timestamp
	)
	count++

	 if (count % LOG_INTERVAL == 0) {
		console.log(`${count} Registers created at DTB...`)
	}
}

console.log(`DTB Fullfilled FINISHED with total ${count} registers`)
db. close()