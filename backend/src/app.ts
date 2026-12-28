import { createApi } from './http/api.ts'
import { connectMongo } from './storage/mongo.ts'
import { createDemoStore } from './storage/demo.ts'

export async function createApp(port: number, demo: boolean) {
  const store = demo ? createDemoStore() : await connectMongo()
  return createApi(store, port)
}
