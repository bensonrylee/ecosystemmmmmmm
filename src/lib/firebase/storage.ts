import { storage } from './config'
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'

export interface UploadResult {
  url: string
  path: string
}

export async function uploadServiceImage(
  file: File,
  userId: string,
  serviceId?: string
): Promise<UploadResult> {
  try {
    const timestamp = Date.now()
    const fileName = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`
    const path = serviceId 
      ? `services/${userId}/${serviceId}/${fileName}`
      : `services/${userId}/temp/${fileName}`
    
    const storageRef = ref(storage, path)
    
    const metadata = {
      contentType: file.type,
      customMetadata: {
        uploadedBy: userId,
        uploadedAt: new Date().toISOString()
      }
    }
    
    const snapshot = await uploadBytes(storageRef, file, metadata)
    const url = await getDownloadURL(snapshot.ref)
    
    return { url, path }
  } catch (error) {
    console.error('Error uploading image:', error)
    throw new Error('Failed to upload image')
  }
}

export async function uploadProfileImage(
  file: File,
  userId: string
): Promise<UploadResult> {
  try {
    const timestamp = Date.now()
    const fileName = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`
    const path = `profiles/${userId}/${fileName}`
    
    const storageRef = ref(storage, path)
    
    const metadata = {
      contentType: file.type,
      customMetadata: {
        uploadedBy: userId,
        uploadedAt: new Date().toISOString()
      }
    }
    
    const snapshot = await uploadBytes(storageRef, file, metadata)
    const url = await getDownloadURL(snapshot.ref)
    
    return { url, path }
  } catch (error) {
    console.error('Error uploading profile image:', error)
    throw new Error('Failed to upload profile image')
  }
}

export async function deleteImage(path: string): Promise<void> {
  try {
    const storageRef = ref(storage, path)
    await deleteObject(storageRef)
  } catch (error) {
    console.error('Error deleting image:', error)
    throw new Error('Failed to delete image')
  }
}

export async function uploadMultipleImages(
  files: File[],
  userId: string,
  folder: string
): Promise<UploadResult[]> {
  try {
    const uploadPromises = files.map(async (file) => {
      const timestamp = Date.now()
      const fileName = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`
      const path = `${folder}/${userId}/${fileName}`
      
      const storageRef = ref(storage, path)
      
      const metadata = {
        contentType: file.type,
        customMetadata: {
          uploadedBy: userId,
          uploadedAt: new Date().toISOString()
        }
      }
      
      const snapshot = await uploadBytes(storageRef, file, metadata)
      const url = await getDownloadURL(snapshot.ref)
      
      return { url, path }
    })
    
    return await Promise.all(uploadPromises)
  } catch (error) {
    console.error('Error uploading multiple images:', error)
    throw new Error('Failed to upload images')
  }
}

export function getImageUrl(path: string): Promise<string> {
  const storageRef = ref(storage, path)
  return getDownloadURL(storageRef)
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const MAX_SIZE = 5 * 1024 * 1024 // 5MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
  
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { 
      valid: false, 
      error: 'Invalid file type. Please upload a JPEG, PNG, WebP, or GIF image.' 
    }
  }
  
  if (file.size > MAX_SIZE) {
    return { 
      valid: false, 
      error: 'File size too large. Please upload an image smaller than 5MB.' 
    }
  }
  
  return { valid: true }
}