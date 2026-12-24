// Boots a throwaway MongoDB on port 27021 with data on the D: drive,
// keeps running until killed, and prints READY once it accepts connections.
import { MongoMemoryServer } from 'mongodb-memory-server'

const dbPath = 'D:/kiro-temp/mongodata'
const server = await MongoMemoryServer.create({
  instance: {
    port: 27021,
    dbPath,
    ip: '127.0.0.1',
    storageEngine: 'wiredtiger',
  },
})

console.log('READY', server.getUri())

const shutdown = async () => {
  try { await server.stop() } catch {}
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
process.on('SIGHUP', shutdown)

setInterval(() => {}, 1 << 30) // keep the process alive
