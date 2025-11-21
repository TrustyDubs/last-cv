import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { HexColorPicker } from 'react-colorful';
import { uploadProfilePhoto } from '@/services/storageService';
import { toast } from 'sonner';

interface ProfilePhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (photo: string | null, bgColor: string) => void;
  currentPhoto: string | null;
  currentBgColor: string | null;
}

const ProfilePhotoModal = ({ isOpen, onClose, onSave, currentPhoto, currentBgColor }: ProfilePhotoModalProps) => {
  const [photo, setPhoto] = useState(currentPhoto);
  const [bgColor, setBgColor] = useState(currentBgColor || '#E5E7EB'); // Default to a light gray
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    setPhoto(currentPhoto);
    setBgColor(currentBgColor || '#E5E7EB');
    setSelectedFile(null);
  }, [isOpen, currentPhoto, currentBgColor]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      
      // Create preview URL for immediate display
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsUploading(true);
    
    try {
      let photoUrl = photo;
      
      // If a new file was selected, upload it to Supabase Storage
      if (selectedFile) {
        const result = await uploadProfilePhoto(selectedFile);
        
        if (result?.error) {
          toast.error(result.error.message);
          setIsUploading(false);
          return;
        }
        
        photoUrl = result?.url || null;
      }
      
      onSave(photoUrl, bgColor);
      onClose();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Customize Profile Picture</DialogTitle>
          <DialogDescription>
            Upload a new photo or choose a background color for your avatar.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="photo-upload">Upload Photo</Label>
            <div className="flex items-center gap-2">
              <Input
                id="photo-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="flex-1"
                disabled={isUploading}
              />
              {photo && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setPhoto(null);
                    setSelectedFile(null);
                  }}
                  disabled={isUploading}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Background Color</Label>
            <div className="grid grid-cols-2 gap-4 items-center">
              <div className="flex justify-center">
                <div className="w-24 h-24 rounded-full border flex items-center justify-center overflow-hidden" style={{ backgroundColor: bgColor }}>
                  {photo && <img src={photo} alt="Preview" className="w-full h-full object-cover" />}
                </div>
              </div>
              <div className="flex justify-end">
                <HexColorPicker color={bgColor} onChange={setBgColor} />
              </div>
            </div>
            <Input
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="mt-4"
              disabled={isUploading}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isUploading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isUploading}>
            {isUploading ? 'Uploading...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProfilePhotoModal;
