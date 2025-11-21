import { getContrastingTextColor, getInitials } from '@/lib/utils';
import { useCV } from '@/context/CVContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ExternalLink, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import InlineEdit from './InlineEdit';
import { useState, useEffect } from 'react';
import { Upload } from '@solar-icons/react';
import ProfilePhotoModal from './ProfilePhotoModal';
import { useReadOnly, useCVData } from './CVView';

// Define the ProfileChip component
const ProfileChip = ({ 
  label, 
  onClick, 
  visible = true 
}: { 
  label: string; 
  onClick: () => void; 
  visible?: boolean;
}) => {
  if (!visible) return null;
  
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 hover:bg-primary/20 text-white text-xs transition-all"
    >
      <Plus size={12} />
      <span>{label}</span>
    </button>
  );
};

const ProfileHeader = () => {
  const { cvData, updateCVData } = useCVData();
  const isReadOnly = useReadOnly();
  const [editingField, setEditingField] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  // If there's no CV data at all, don't render anything.
  if (!cvData?.general) return null;
  const { general } = cvData;

  // Create safe variables with fallbacks to prevent crashes.
  const displayName = general.displayName || "";
  const profession = general.profession || "";
  const location = general.location || "";
  const pronouns = general.pronouns || "";
  const website = general.website || "";
  const websiteURL = general.websiteURL || general.website || "";
  const about = general.about || "";
  const profilePhoto = general.profilePhoto || null;
  const profilePhotoBg = general.profilePhotoBg || '#cccccc'; // Default grey background

  useEffect(() => {
    // Reset image error state whenever profilePhoto changes
    // This ensures initials show when photo is removed
    setImageError(false);
  }, [profilePhoto]);

  const handleSavePhotoAndColor = (photo: string | null, bgColor: string) => {
    const updatedGeneral = { 
      ...general, 
      profilePhoto: photo,
      profilePhotoBg: bgColor 
    };
    updateCVData('general', updatedGeneral);
    toast.success('Profile updated successfully!');
    // Reset error state when photo changes
    setImageError(false);
  };

  const saveField = (field: string, value: string) => {
    const updatedGeneral = { ...general };
    if (field === 'name') {
      updatedGeneral.displayName = value;
      toast.success('Name updated');
    } else if (field === 'profession') {
      updatedGeneral.profession = value;
      toast.success('Profession updated');
    } else if (field === 'location') {
      updatedGeneral.location = value;
      toast.success('Location updated');
    } else if (field === 'pronouns') {
      updatedGeneral.pronouns = value;
      toast.success('Pronouns updated');
    } else if (field === 'website') {
      updatedGeneral.website = value;
      updatedGeneral.websiteURL = value;
      toast.success('Website updated');
    } else if (field === 'about') {
      updatedGeneral.about = value;
      toast.success('About section updated');
    }
    updateCVData('general', updatedGeneral);
  };

  // Function to handle chip clicks
  const handleChipClick = (field: string) => {
    setEditingField(field);
  };

  // Check which fields are empty
  const emptyFields = {
    profession: !profession,
    location: !location,
    pronouns: !pronouns,
    website: !website,
    about: !about
  };

  // Count how many fields are filled
  const filledFieldsCount = Object.values(emptyFields).filter(isEmpty => !isEmpty).length;

  return (
    <div 
      className="animate-fade-in relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
        <div 
          className={`relative group${isReadOnly ? '' : ' cursor-pointer'}`}
          onClick={() => !isReadOnly && setIsModalOpen(true)}
        >
          <Avatar 
            className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-muted"
            style={{ backgroundColor: profilePhotoBg }}
          >
            <AvatarImage 
              src={profilePhoto || ''} 
              alt={displayName} 
              className="object-cover"
              onError={() => setImageError(true)}
            />
            <AvatarFallback 
              className="text-6xl font-light flex items-center justify-center"
              style={{ 
                color: getContrastingTextColor(profilePhotoBg),
                backgroundColor: (!profilePhoto || imageError) ? profilePhotoBg : 'transparent'
              }}>
              {getInitials(displayName)}
            </AvatarFallback>
          </Avatar>
          {!isReadOnly && (
            <div 
              className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Upload size={18} className="text-white" />
            </div>
          )}
        </div>
        
        <div className="flex-1 flex flex-col justify-center">
          {/* Name is always visible */}
          <h1 className="text-3xl font-bold mb-2">
            <InlineEdit
              value={displayName}
              onSave={(val) => { saveField('name', val); setEditingField(null); }}
              placeholder="Your Name"
              inputClassName="text-xl font-semibold"
              textClassName=""
              autoFocus={true}
              editing={editingField === 'name'}
              onRequestEdit={() => !isReadOnly && setEditingField('name')}
              onCancelEdit={() => setEditingField(null)}
                disabled={isReadOnly}
            />
          </h1>

          {/* Only show filled fields */}
          <div className="space-y-1">
            {profession && (
              <div className="text-lg text-muted-foreground">
                <InlineEdit
                  value={profession}
                  onSave={(val) => { saveField('profession', val); setEditingField(null); }}
                  placeholder="Add profession"
                  inputClassName="text-lg"
                  textClassName="text-lg text-muted-foreground"
                  editing={editingField === 'profession'}
                  onRequestEdit={() => !isReadOnly && setEditingField('profession')}
                  onCancelEdit={() => setEditingField(null)}
                  disabled={isReadOnly}
            />
              </div>
            )}
            
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {location && (
                <div>
                  <InlineEdit
                    value={location}
                    onSave={(val) => { saveField('location', val); setEditingField(null); }}
                    placeholder="Add location"
                    inputClassName="text-sm w-auto"
                    textClassName="text-sm"
                    editing={editingField === 'location'}
                    onRequestEdit={() => !isReadOnly && setEditingField('location')}
                    onCancelEdit={() => setEditingField(null)}
                    disabled={isReadOnly}
              />
                </div>
              )}
              
              {pronouns && (
                <div>
                  <InlineEdit
                    value={pronouns}
                    onSave={(val) => { saveField('pronouns', val); setEditingField(null); }}
                    placeholder="Add pronouns"
                    inputClassName="text-sm w-auto"
                    textClassName="text-sm"
                    editing={editingField === 'pronouns'}
                    onRequestEdit={() => !isReadOnly && setEditingField('pronouns')}
                    onCancelEdit={() => setEditingField(null)}
                    disabled={isReadOnly}
              />
                </div>
              )}
              
              {website && (
                <div>
                  <InlineEdit
                    value={website}
                    onSave={(val) => { saveField('website', val); setEditingField(null); }}
                    placeholder="https://yourwebsite.com"
                    inputClassName="text-sm w-auto"
                    textClassName="text-sm flex items-center gap-1"
                    renderDisplay={(val) => val ? (
                      <span className="flex items-center gap-1">
                        <a
                          href={websiteURL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-foreground transition-colors"
                          onClick={e => e.stopPropagation()}
                        >
                          {val}
                        </a>
                        <ExternalLink size={14} />
                      </span>
                    ) : null}
                    editing={editingField === 'website'}
                    onRequestEdit={() => !isReadOnly && setEditingField('website')}
                    onCancelEdit={() => setEditingField(null)}
                    disabled={isReadOnly}
              />
                </div>
              )}
            </div>
          </div>
          
          {/* Reserved space for chips that doesn't affect layout */}
          <div className="h-8 relative">
            {/* Show chips in a single row when hovering */}
            {isHovering && !isReadOnly && (
              <div className="absolute top-0 left-0 flex flex-wrap gap-2">
                {emptyFields.profession && (
                  <ProfileChip 
                    label="Add profession" 
                    onClick={() => handleChipClick('profession')} 
                  />
                )}
                {emptyFields.location && (
                  <ProfileChip 
                    label="Add location" 
                    onClick={() => handleChipClick('location')} 
                  />
                )}
                {emptyFields.pronouns && (
                  <ProfileChip 
                    label="Add pronouns" 
                    onClick={() => handleChipClick('pronouns')} 
                  />
                )}
                {emptyFields.website && (
                  <ProfileChip 
                    label="Add website" 
                    onClick={() => handleChipClick('website')} 
                  />
                )}
                {emptyFields.about && (
                  <ProfileChip 
                    label="Add about section" 
                    onClick={() => handleChipClick('about')} 
                  />
                )}
              </div>
            )}
          </div>
          
          {/* Input fields that appear when chips are clicked */}
          {editingField === 'profession' && !profession && (
            <div className="absolute z-10 bg-background/95 p-2 rounded shadow-md">
              <InlineEdit
                value=""
                onSave={(val) => { saveField('profession', val); setEditingField(null); }}
                placeholder="Add profession"
                inputClassName="text-lg"
                textClassName="text-lg text-muted-foreground"
                editing={true}
                onRequestEdit={() => {}}
                onCancelEdit={() => setEditingField(null)}
              />
            </div>
          )}
          {editingField === 'location' && !location && (
            <div className="absolute z-10 bg-background/95 p-2 rounded shadow-md">
              <InlineEdit
                value=""
                onSave={(val) => { saveField('location', val); setEditingField(null); }}
                placeholder="Add location"
                inputClassName="text-sm w-auto"
                textClassName="text-sm"
                editing={true}
                onRequestEdit={() => {}}
                onCancelEdit={() => setEditingField(null)}
              />
            </div>
          )}
          {editingField === 'pronouns' && !pronouns && (
            <div className="absolute z-10 bg-background/95 p-2 rounded shadow-md">
              <InlineEdit
                value=""
                onSave={(val) => { saveField('pronouns', val); setEditingField(null); }}
                placeholder="Add pronouns (e.g., she/her)"
                inputClassName="text-sm w-auto"
                textClassName="text-sm"
                editing={true}
                onRequestEdit={() => {}}
                onCancelEdit={() => setEditingField(null)}
              />
            </div>
          )}
          {editingField === 'website' && !website && (
            <div className="absolute z-10 bg-background/95 p-2 rounded shadow-md">
              <InlineEdit
                value=""
                onSave={(val) => { saveField('website', val); setEditingField(null); }}
                placeholder="https://yourwebsite.com"
                inputClassName="text-sm w-auto"
                textClassName="text-sm"
                editing={true}
                onRequestEdit={() => {}}
                onCancelEdit={() => setEditingField(null)}
              />
            </div>
          )}
        </div>
      </div>
      
      {/* About section */}
      <div className="mt-4 relative">
        {about ? (
          <div>
            <InlineEdit
              value={about}
              onSave={(val) => { saveField('about', val); setEditingField(null); }}
              placeholder="Tell about yourself"
              inputClassName="w-full"
              textClassName="text-base"
              inputType="textarea"
              multiline={true}
              editing={editingField === 'about'}
              onRequestEdit={() => !isReadOnly && setEditingField('about')}
              onCancelEdit={() => setEditingField(null)}
              autoGrow={true}
              disabled={isReadOnly}
        />
          </div>
        ) : (
          <div className="">
            {/* About chip is now in the main chips container */}
          </div>
        )}
        {editingField === 'about' && !about && (
          <div className="absolute z-10 w-full bg-background/95 p-2 rounded shadow-md">
            <InlineEdit
              value=""
              onSave={(val) => { saveField('about', val); setEditingField(null); }}
              placeholder="Tell about yourself"
              inputClassName="w-full"
              textClassName="text-base"
              inputType="textarea"
              multiline={true}
              editing={true}
              onRequestEdit={() => {}}
              onCancelEdit={() => setEditingField(null)}
              autoGrow={true}
            />
          </div>
        )}
      </div>

      {!isReadOnly && (
        <ProfilePhotoModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSavePhotoAndColor}
          currentPhoto={profilePhoto}
          currentBgColor={profilePhotoBg}
        />
      )}
    </div>
  );
};

export default ProfileHeader;
