import { MongoClient, type Db } from 'mongodb'

declare global {
  var _mongoClient: MongoClient | undefined
}

/** Singleton client; cached on globalThis so dev HMR does not leak connections. */
export function getClient(): MongoClient {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is not set')
  }
  if (!globalThis._mongoClient) {
    globalThis._mongoClient = new MongoClient(uri)
  }
  return globalThis._mongoClient
}

export function getDb(): Db {
  return getClient().db('fieldsync')
}
