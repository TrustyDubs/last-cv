-- Remove SVG Support from Achievement Media Bucket
-- Prevents XSS attacks via malicious SVG files with embedded JavaScript
-- Security: Addresses OWASP A04:2021 - Insecure Design (SVG XSS)

-- Update achievement-media bucket to remove SVG from allowed MIME types
UPDATE storage.buckets
SET allowed_mime_types = array[
  -- Images (SVG removed for security)
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/gif',
  'image/webp',
  -- Documents
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv'
]
WHERE id = 'achievement-media';

-- Note: Existing SVG files will remain in storage but new uploads will be blocked
-- To remove existing SVGs, run a cleanup script separately if needed
