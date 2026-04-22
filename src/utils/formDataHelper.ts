// utils/formDataHelper.ts
// Helper functions for debugging and working with FormData

/**
 * Logs all FormData entries to console (for debugging)
 */
export const logFormData = (formData: FormData, label: string = 'FormData') => {
  console.group(`📋 ${label}`);
  for (let pair of formData.entries()) {
    const key = pair[0];
    const value = pair[1];
    
    if (value instanceof File) {
      console.log(`${key}:`, {
        name: value.name,
        type: value.type,
        size: `${(value.size / 1024).toFixed(2)} KB`
      });
    } else {
      console.log(`${key}:`, value);
    }
  }
  console.groupEnd();
};

/**
 * Validates that all required files are present in FormData
 */
export const validateRequiredFiles = (
  formData: FormData,
  requiredFiles: string[]
): { valid: boolean; missing: string[] } => {
  const missing: string[] = [];
  
  for (const fileName of requiredFiles) {
    const file = formData.get(fileName);
    if (!file || !(file instanceof File)) {
      missing.push(fileName);
    }
  }
  
  return {
    valid: missing.length === 0,
    missing
  };
};

/**
 * Converts File to Base64 string
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Validates file type
 */
export const validateFileType = (
  file: File,
  allowedTypes: string[]
): boolean => {
  return allowedTypes.includes(file.type);
};

/**
 * Validates file size (in bytes)
 */
export const validateFileSize = (
  file: File,
  maxSizeInMB: number
): boolean => {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return file.size <= maxSizeInBytes;
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * File upload constants
 */
export const FILE_UPLOAD_CONFIG = {
  MAX_FILE_SIZE_MB: 10,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  ALLOWED_PDF_TYPES: ['application/pdf'],
  ALLOWED_SIGNATURE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'],
};

/**
 * Validation error messages
 */
export const FILE_ERROR_MESSAGES = {
  FILE_TOO_LARGE: (maxSize: number) => `File size must be less than ${maxSize}MB`,
  INVALID_FILE_TYPE: (allowedTypes: string) => `Invalid file type. Allowed types: ${allowedTypes}`,
  FILE_REQUIRED: 'This file is required',
  UPLOAD_FAILED: 'File upload failed. Please try again.',
};