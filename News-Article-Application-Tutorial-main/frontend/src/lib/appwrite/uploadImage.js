import { ID, ImageGravity } from "appwrite"
import { appwriteConfig, storage } from "./config"

// Upload File
export async function uploadFile(file) {
  if (!storage) {
    console.warn("Appwrite storage not initialized. Upload functionality disabled.")
    return null
  }

  try {
    const uploadedFile = await storage.createFile(
      appwriteConfig.storageId,
      ID.unique(),
      file
    )

    return uploadedFile
  } catch (error) {
    console.log("Upload error:", error)
    return null
  }
}

// Get File Url
export function getFilePreview(fileId) {
  if (!storage) {
    console.warn("Appwrite storage not initialized. File preview functionality disabled.")
    return null
  }

  try {
    const fileUrl = storage.getFilePreview(
      appwriteConfig.storageId,
      fileId,
      2000,
      2000,
      ImageGravity.Top,
      100
    )

    if (!fileUrl) throw Error

    return fileUrl
  } catch (error) {
    console.log("File preview error:", error)
    return null
  }
}
