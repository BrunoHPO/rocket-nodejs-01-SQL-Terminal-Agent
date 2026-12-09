import { createWriteStream, statSync } from "node:fs"
import { faker } from "@faker-js/faker"

const LOG_FILE = "access.log"
const LOG_INTERVAL = 1 * 1000
const maxRecords = Number(process.argv[2] || Infinity)

if (
    (!Number.isInteger(maxRecords) && Number.isFinite(maxRecords)) ||
    Number.isNaN(maxRecords) ||
    maxRecords <= 0
) {
  console.log("Usage: npm run seed <quantity>")
  console.log("quantity must be bigger than ZERO and POSITIVE")
  process.exit(1)
}

const stream = createWriteStream(LOG_FILE)

function generateUser() {
  return {
    ip: faker.internet.ipv4(),
    username: faker.internet.userName(),
    first_name: faker.person.firstName(),
    last_name: faker.person.lastName(),
    email: faker.internet.email(),
    location: faker.location.city(),
    job_area: faker.person.jobArea(),
    company: faker.company.name(),
    job_title: faker.person.jobTitle(),
    id: faker.string.uuid(),
  }
}

function generateLogEntry(user){
  return {
    ...user,
    timestamp: faker.date.recent().toISOString(),
  }
}

//Backpressure Implementation
async function writeRecord(line) {
  return new Promise((resolve) => {
    if (!stream.write(line)){
      stream.once("drain", resolve)
    } else {
      resolve()
    }
  })
}

function converFromBytesToGb(bytes) {
  return (bytes / 1024 / 1024 / 1024).toFixed(4)
}

console.log(`Generating fake file ${LOG_FILE}...`)
console.log(`Max number of Registers: ${maxRecords.toLocaleString()}`)

const users = Array.from({length: 5}, generateUser)

process.on("SIGINT", () => {
  stream.end(() => {
    const {size} = statSync(LOG_FILE)
    console.log(`Generation has been Interrupted. Total of Register: ${count.toLocaleString()}, FINAL File size = ${converFromBytesToGb(size)} GB`)
    process.exit(0)
  })
})

let count = 0

while(count < maxRecords){
  const user = faker.helpers.arrayElement(users)
  const record = generateLogEntry(user)

  await writeRecord(JSON.stringify(record) + "\n")
  count++

  if (count % LOG_INTERVAL == 0) {
    const {size} = statSync(LOG_FILE)
    console.log(`Registers created: ${count.toLocaleString()}, File size = ${converFromBytesToGb(size)} GB`)
  }
}

stream.end(() => {
  const {size} = statSync(LOG_FILE)
  console.log(`Generation has finished. Total of Register: ${count.toLocaleString()}, FINAL File size = ${converFromBytesToGb(size)} GB`)
})
