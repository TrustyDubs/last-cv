import React, { useState, useCallback } from 'react';
import { useCVData } from '@/components/CVView';
import { useReadOnly } from '@/components/CVView';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ListItem } from '@/components/ui/list-item';
import { Plus, Trash2, MoveLeft } from 'lucide-react';
import { toast } from 'sonner';
import { CVData, BaseItem } from '@/types/cv';
import { uploadAchievementMedia } from '@/services/storageService';

/**
 * Configuration for a form field in the section manager
 * @interface FieldConfig
 */
interface FieldConfig {
  /** The type of input field to render */
  type: 'text' | 'textarea' | 'date' | 'url' | 'select';
  /** Display label for the field */
  label: string;
  /** The property key this field maps to in the data object */
  key: string;
  /** Whether this field is required for form submission */
  required?: boolean;
  /** Placeholder text for the input */
  placeholder?: string;
  /** Grid span for responsive layout (1 or 2 columns) */
  gridSpan?: 1 | 2;
  /** Options for select type fields */
  options?: string[];
}

/**
 * Props for the SectionManager component
 * @template T - The type of items this section manages, must extend BaseItem
 * @interface SectionManagerProps
 */
interface SectionManagerProps<T extends BaseItem> {
  /** Display title for the section */
  title: string;
  /** Key in CVData where this section's data is stored */
  dataKey: keyof CVData;
  /** Type identifier for the items in this section */
  itemType: string;
  /** Whether to show end date fields and functionality */
  showEndDate?: boolean;
  /** Whether to show collaborator management features */
  showCollaborators?: boolean;
  /** Whether to show image upload/management features */
  showImages?: boolean;
  /** Array of field configurations for the edit form */
  fields: FieldConfig[];
  /** Function to create a new item with default values */
  createNewItem: () => T;
  /** Optional function to compute the heading/title from item data */
  computeHeading?: (item: T) => string;
  /** Optional function to compute the year display from item data */
  computeYear?: (item: T, showEndDate?: boolean) => string;
  /** Optional function to render custom fields in the edit form */
  renderCustomFields?: (
    item: T, 
    onChange: (field: keyof T, value: any) => void
  ) => React.ReactNode;
}

/**
 * A unified, generic section manager component for CV sections.
 * 
 * This component provides a complete CRUD interface for managing CV section items
 * with mobile-responsive modals, form validation, and customizable field rendering.
 * It eliminates code duplication across different CV sections by using a 
 * configuration-driven approach.
 * 
 * @template T - The type of items this section manages, must extend BaseItem
 * @param props - The component props
 * @returns A complete section management interface
 * 
 * @example
 * ```tsx
 * // Basic usage with projects
 * <SectionManager<ProjectItem>
 *   title="Projects"
 *   dataKey="projects"
 *   itemType="project"
 *   showEndDate={true}
 *   fields={projectFields}
 *   createNewItem={createNewProject}
 *   computeHeading={computeProjectHeading}
 *   computeYear={computeProjectYear}
 * />
 * ```
 * 
 * @example
 * ```tsx
 * // With custom field rendering
 * <SectionManager<WorkExperienceItem>
 *   title="Work Experience"
 *   dataKey="workExperience"
 *   itemType="work"
 *   fields={workFields}
 *   createNewItem={createNewWork}
 *   renderCustomFields={(item, onChange) => (
 *     <CustomWorkFields item={item} onChange={onChange} />
 *   )}
 * />
 * ```
 */
export const SectionManager = <T extends BaseItem>({
  title,
  dataKey,
  itemType,
  showEndDate = false,
  showCollaborators = false,
  showImages = false,
  fields,
  createNewItem,
  computeHeading,
  computeYear,
  renderCustomFields,
}: SectionManagerProps<T>) => {
  const { cvData, updateCVData } = useCVData();
  const isReadOnly = useReadOnly();
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<T> | null>(null);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState<boolean>(false);

  const items = ((cvData?.[dataKey] as unknown) as T[]) || [];

  const openEditModal = useCallback((item: T) => {
    setEditingItemId(item.id);
    setEditForm({ ...item });
  }, []);

  const closeEditModal = useCallback(() => {
    setEditingItemId(null);
    setEditForm(null);
    setIsAddingNew(false);
  }, []);

  const handleEditFormField = useCallback((field: keyof T, value: any) => {
    setEditForm(prev => {
      if (!prev) return null;
      const updatedForm = { ...prev, [field]: value };
      
      // Auto-compute heading if function provided
      if (computeHeading && (field === 'title' || field === 'company' || field === 'organization' || field === 'publisher')) {
        updatedForm.heading = computeHeading(updatedForm as T);
      }
      
      // Auto-compute year if function provided and date fields change
      if (computeYear && (field === 'startDate' || field === 'endDate')) {
        updatedForm.year = computeYear(updatedForm as T, showEndDate);
      }
      
      return updatedForm;
    });
  }, [computeHeading, computeYear, showEndDate]);

  const handleSaveEdit = useCallback(() => {
    if (!editForm) return;
    
    if (isAddingNew) {
      // Adding a new item - append to array
      const newItem = { ...editForm } as T;
      updateCVData(dataKey, [...items, newItem] as unknown as any);
      toast.success(`${title.slice(0, -1)} added successfully`);
    } else {
      // Editing existing item - update in place
      if (!editingItemId) return;
      const updatedItems = items.map(item => 
        item.id === editingItemId 
          ? { ...item, ...editForm }
          : item
      );
      updateCVData(dataKey, updatedItems as unknown as any);
      toast.success(`${title.slice(0, -1)} updated successfully`);
    }
    
    closeEditModal();
  }, [editForm, editingItemId, items, updateCVData, dataKey, title, closeEditModal, isAddingNew]);

  const handleAddItem = useCallback(() => {
    const newItem = createNewItem();
    setIsAddingNew(true);
    setEditingItemId(newItem.id);
    setEditForm({ ...newItem });
  }, [createNewItem]);

  const handleRemoveItem = useCallback((itemId: string) => {
    const updatedItems = items.filter(item => item.id !== itemId);
    updateCVData(dataKey, updatedItems as unknown as any);
    toast.success(`${title.slice(0, -1)} deleted`);
  }, [items, updateCVData, dataKey, title]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeEditModal();
    } else if (e.key === 'Enter' && !e.shiftKey && e.target instanceof HTMLInputElement) {
      e.preventDefault();
      handleSaveEdit();
    }
  }, [closeEditModal, handleSaveEdit]);

  const handleTextareaKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSaveEdit();
    }
  }, [handleSaveEdit]);

  const renderField = (field: FieldConfig) => {
    const value = editForm?.[field.key as keyof T] || '';
    
    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            value={value as string}
            onChange={(e) => handleEditFormField(field.key as keyof T, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        );
      case 'textarea':
        return (
          <textarea
            value={value as string}
            onChange={(e) => handleEditFormField(field.key as keyof T, e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            placeholder={field.placeholder}
            rows={4}
            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        );
      case 'url':
        return (
          <input
            type="url"
            value={value as string}
            onChange={(e) => handleEditFormField(field.key as keyof T, e.target.value)}
            placeholder={field.placeholder}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        );
      case 'date':
        return (
          <DatePicker
            value={value ? new Date(value as string) : undefined}
            onChange={(date) => handleEditFormField(field.key as keyof T, date ? date.toISOString() : null)}
            placeholder={field.placeholder}
            allowManualInput={true}
          />
        );
      default:
        return null;
    }
  };

  if (!cvData) return null;

  return (
    <section className="cv-section animate-fade-in group">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-medium">{title}</h2>
        {!isReadOnly && (
          <Button 
            onClick={handleAddItem} 
            variant="outline" 
            size="sm" 
            className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in"
          >
            <Plus className="mr-2 h-4 w-4" /> Add {title}
          </Button>
        )}
      </div>
      
      <div className="space-y-2">
        {items.length === 0 ? (
          <ListItem 
            emptyState={`No ${title.toLowerCase()} added yet. Click 'Add ${title.slice(0, -1)}' to get started.`}
            heading=""
            readOnly={isReadOnly}
          />
        ) : (
          items.map((item) => (
            <ListItem
              key={item.id}
              year={computeYear ? computeYear(item, showEndDate) : item.year}
              heading={computeHeading ? computeHeading(item) : item.heading || `Untitled ${title.slice(0, -1)}`}
              location={item.location}
              description={item.description}
              images={item.images || []}
              isHovered={hoveredItemId === item.id}
              onMouseEnter={() => setHoveredItemId(item.id)}
              onMouseLeave={() => setHoveredItemId(null)}
              onClick={!isReadOnly ? () => openEditModal(item) : undefined}
              readOnly={isReadOnly}
              onImageUpload={!isReadOnly ? async (e) => {
                const files = Array.from(e.target.files || []);
                
                // Upload all files to Supabase Storage
                const uploadPromises = files.map(file => uploadAchievementMedia(file));
                const results = await Promise.all(uploadPromises);
                
                // Filter successful uploads and create image objects
                const newImages = results
                  .filter(result => result && !result.error)
                  .map(result => ({
                    url: result!.url,
                    caption: '',
                  }));
                
                // Update the item with new images
                const updatedItems = items.map(existingItem => 
                  existingItem.id === item.id 
                    ? { ...existingItem, images: [...(existingItem.images || []), ...newImages] }
                    : existingItem
                );
                updateCVData(dataKey, updatedItems as unknown as any);
              } : undefined}
              onRemoveImage={!isReadOnly ? (index) => {
                const updatedImages = (item.images || []).filter((_, i) => i !== index)
                const updatedItems = items.map(existingItem => 
                  existingItem.id === item.id 
                    ? { ...existingItem, images: updatedImages }
                    : existingItem
                )
                updateCVData(dataKey, updatedItems as unknown as any);
              } : undefined}
              onReorderImages={!isReadOnly ? (newOrder) => {
                const reorderedImages = newOrder.map(index => (item.images || [])[index])
                const updatedItems = items.map(existingItem => 
                  existingItem.id === item.id 
                    ? { ...existingItem, images: reorderedImages }
                    : existingItem
                )
                updateCVData(dataKey, updatedItems as unknown as any);
              } : undefined}
            />
          ))
        )}
      </div>

      {!isReadOnly && editingItemId && (
        <Dialog open={!!editingItemId} onOpenChange={(open) => !open && closeEditModal()}>
          <DialogContent 
            className="max-w-2xl sm:overflow-y-auto
                       max-sm:fixed max-sm:inset-0 max-sm:max-w-none max-sm:h-[101vh] max-sm:w-full 
                       max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:border-0
                       max-sm:flex max-sm:flex-col
                       max-sm:animate-in max-sm:slide-in-from-bottom max-sm:duration-300
                       max-sm:[&>button]:hidden" 
            onKeyDown={handleKeyDown}
          >
            {/* Mobile header with back button */}
            <div className="sm:hidden flex flex-col border-b bg-background sticky top-0 z-10">
              <div className="flex items-center justify-between pb-4">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={closeEditModal}
                  className="flex items-center gap-2"
                >
                  <MoveLeft className="h-4 w-4" />
                  Back to CV
                </Button>
                <div className="w-[72px]" /> {/* Spacer for centering */}
              </div>
              <div className="px-4 pb-3">
                <h2 className="text-lg font-semibold">
                  {editingItemId ? `Edit ${title}` : `Add ${title.slice(0, 0)}`}
                </h2>
              </div>
            </div>

            {/* Desktop header */}
            <DialogHeader className="hidden sm:flex p-2">
              <DialogTitle>
                {editingItemId ? `Edit ${title}` : `Add ${title.slice(0, -1)}`}
              </DialogTitle>
            </DialogHeader>
            
            {/* Scrollable content area */}
            <div className="flex-1 overflow-y-auto max-sm:px-2 max-sm:pb-4">
              {editForm && (
                <div className="space-y-4 p-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {fields
                      .filter((field) => {
                        // Hide endDate field when showEndDate is false
                        if (!showEndDate && field.key === 'endDate') {
                          return false;
                        }
                        return true;
                      })
                      .map((field) => {
                        // Modify startDate label when showEndDate is false
                        const modifiedField = { ...field };
                        if (!showEndDate && field.key === 'startDate') {
                          modifiedField.label = field.label.replace('Start Date', 'Date');
                        }
                        
                        return (
                          <div 
                            key={field.key} 
                            className={`space-y-2 ${field.gridSpan === 2 ? 'md:col-span-2' : ''}`}
                          >
                            <label className="text-sm font-medium">
                              {modifiedField.label}
                              {field.required && <span className="text-red-500 ml-1">*</span>}
                            </label>
                            {renderField(field)}
                          </div>
                        );
                      })}
                  </div>
                  
                  {/* Custom fields rendered by parent component */}
                  {renderCustomFields && renderCustomFields(editForm as T, handleEditFormField)}
                </div>
              )}
            </div>
            
            {/* Footer - sticky on mobile */}
            <DialogFooter className="sm:justify-between max-sm:sticky max-sm:bottom-0 max-sm:bg-background max-sm:border-t max-sm:p-4 max-sm:mt-auto max-sm:flex-col max-sm:gap-3">
              <div className="flex space-x-2 sm:w-full p-2">
                {editingItemId && !isAddingNew && (
                  <Button 
                    variant="outlineDestructive" 
                    size="icon"
                    onClick={() => {
                      handleRemoveItem(editingItemId);
                      closeEditModal();
                    }}
                    type="button"
                    className="max-sm:flex-shrink-0"
                  >
                    <Trash2 strokeWidth={2}/>
                  </Button>
                )}
                <div className="flex space-x-2 flex-1 justify-end">
                  <Button variant="outline" onClick={closeEditModal} type="button">
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSaveEdit} 
                    type="button"
                    disabled={!editForm || fields.some(field => field.required && !editForm[field.key as keyof T])}
                  > 
                    Save
                  </Button>
                </div>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </section>
  );
}
