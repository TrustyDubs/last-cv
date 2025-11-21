import { supabase } from '@/lib/supabase';

// File type validation with magic bytes
const FILE_SIGNATURES: Record<string, number[][]> = {
  'image/jpeg': [[0xFF, 0xD8, 0xFF]],
  'image/png': [[0x89, 0x50, 0x4E, 0x47]],
  'image/gif': [[0x47, 0x49, 0x46, 0x38]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], // RIFF header
  'application/pdf': [[0x25, 0x50, 0x44, 0x46]], // %PDF
};

/**
 * Validate file content matches declared MIME type using magic bytes
 */
async function validateFileContent(file: File): Promise<boolean> {
  const signatures = FILE_SIGNATURES[file.type];
  if (!signatures) {
    // If we don't have signature validation for this type, allow it
    // (for document types like .docx, .xlsx which are ZIP-based)
    return true;
  }

  try {
    const buffer = await file.slice(0, 12).arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Check if file starts with any of the valid signatures for this type
    return signatures.some(signature => 
      signature.every((byte, index) => bytes[index] === byte)
    );
  } catch {
    return false;
  }
}

export interface UploadResult {
  url: string;
  path: string;
  error?: Error;
}

/**
 * Upload profile photo (avatar) to Supabase Storage
 * Replaces base64 encoding with proper file storage
 */
export async function uploadProfilePhoto(file: File): Promise<UploadResult | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Not authenticated');
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return {
        url: '',
        path: '',
        error: new Error('Invalid file type. Please upload a JPEG, PNG, GIF, or WebP image.')
      };
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return {
        url: '',
        path: '',
        error: new Error('File too large. Maximum size is 5MB.')
      };
    }

    // Validate file content (magic bytes)
    const isValidContent = await validateFileContent(file);
    if (!isValidContent) {
      return {
        url: '',
        path: '',
        error: new Error('File content does not match declared type')
      };
    }

    // Upload to user's folder with fixed filename (overwrites previous)
    const filePath = `${user.id}/avatar.jpg`;

    const { error } = await supabase.storage
      .from('profile-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true // Replace existing avatar
      });

    if (error) {
      console.error('Upload error:', error);
      return { url: '', path: '', error };
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath);

    return {
      url: publicUrl,
      path: filePath
    };
  } catch (error) {
    console.error('Upload failed:', error);
    return {
      url: '',
      path: '',
      error: error as Error
    };
  }
}

/**
 * Upload achievement media (work samples, project images, documents)
 * Supports images and documents (videos can be added later)
 */
export async function uploadAchievementMedia(file: File): Promise<UploadResult | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Not authenticated');
    }

    // Validate file type
    const validTypes = [
      // Images (SVG removed for security)
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      // Documents
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'text/csv'
    ];
    
    if (!validTypes.includes(file.type)) {
      return {
        url: '',
        path: '',
        error: new Error('Invalid file type. SVG files are not allowed for security reasons.')
      };
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return {
        url: '',
        path: '',
        error: new Error('File too large. Maximum size is 10MB.')
      };
    }

    // Validate file content (magic bytes) for image types
    if (file.type.startsWith('image/')) {
      const isValidContent = await validateFileContent(file);
      if (!isValidContent) {
        return {
          url: '',
          path: '',
          error: new Error('File content does not match declared type')
        };
      }
    }

    // Upload to user's folder with unique filename
    const fileExt = file.name.split('.').pop();
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 8);
    const filePath = `${user.id}/${timestamp}-${randomString}.${fileExt}`;

    const { error } = await supabase.storage
      .from('achievement-media')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Upload error:', error);
      return { url: '', path: '', error };
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('achievement-media')
      .getPublicUrl(filePath);

    return {
      url: publicUrl,
      path: filePath
    };
  } catch (error) {
    console.error('Upload failed:', error);
    return {
      url: '',
      path: '',
      error: error as Error
    };
  }
}

/**
 * Delete a file from storage
 */
export async function deleteFile(
  filePath: string,
  bucket: 'profile-images' | 'achievement-media' = 'profile-images'
): Promise<{ error?: Error }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Not authenticated');
    }

    // Verify the file belongs to the current user
    if (!filePath.startsWith(user.id)) {
      throw new Error('Unauthorized: Cannot delete files from other users');
    }

    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath]);

    if (error) {
      console.error('Delete error:', error);
      return { error };
    }

    return {};
  } catch (error) {
    console.error('Delete failed:', error);
    return { error: error as Error };
  }
}
