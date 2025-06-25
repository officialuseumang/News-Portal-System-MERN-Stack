import { Client, Storage } from "appwrite"

export const appwriteConfig = {
  projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID,
  storageId: import.meta.env.VITE_APPWRITE_STORAGE_ID,
  url: import.meta.env.VITE_APPWRITE_URL,
}

// Only initialize Appwrite if environment variables are provided
let client = null
let storage = null

if (appwriteConfig.url && appwriteConfig.projectId) {
  client = new Client()
  client.setEndpoint(appwriteConfig.url)
  client.setProject(appwriteConfig.projectId)
  storage = new Storage(client)
} else {
  console.warn("Appwrite environment variables not set. Appwrite features will be disabled.")
}

export { client, storage }
