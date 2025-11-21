import { useCVData } from './CVView';
import { useReadOnly } from './CVView';
import { ExternalLink, Plus, Trash2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ContactItem } from '@/types/cv';
import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

const ContactSection = () => {
  const { cvData, updateCVData } = useCVData();
  const isReadOnly = useReadOnly();
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ContactItem> | null>(null);

  if (!cvData) return null;

  const openEditModal = (item: ContactItem) => {
    setEditingItemId(item.id);
    setEditForm({ ...item });
  };

  const closeEditModal = () => {
    setEditingItemId(null);
    setEditForm(null);
  };

  const handleEditFormField = (field: keyof ContactItem, value: string) => {
    setEditForm(prev => {
      if (!prev) return null;
      const updatedForm = { ...prev, [field]: value };
      
      if (field === 'platform' || field === 'handle') {
        const platform = (updatedForm.platform || '').toLowerCase();
        const handle = updatedForm.handle || '';
        if (handle.startsWith('http')) {
          updatedForm.url = handle;
        } else {
          updatedForm.url = `https://${platform}.com/${handle.replace('@', '')}`;
        }
      }
      return updatedForm;
    });
  };

  const handleSaveEdit = () => {
    if (!editingItemId || !editForm) return;
    const items = [...(cvData.contact || [])];
    const index = items.findIndex(p => p.id === editingItemId);
    if (index === -1) return;

    items[index] = { ...items[index], ...editForm };
    updateCVData('contact', items);
    toast.success('Contact item updated');
    closeEditModal();
  };

  const handleAddItem = () => {
    const newId = `contact-${Date.now()}`;
    const newItem: ContactItem = {
      id: newId,
      platform: "Platform",
      handle: "handle",
      url: "",
    };
    const updatedItems = [...(cvData.contact || []), newItem];
    updateCVData('contact', updatedItems);
    setTimeout(() => openEditModal(newItem), 0);
    toast.success('New contact item added');
  };

  const handleRemoveItem = (id: string) => {
    const updatedItems = (cvData.contact || []).filter(item => item.id !== id);
    updateCVData('contact', updatedItems);
    toast.success('Contact item removed');
    closeEditModal();
  };

  return (
    <section className="cv-section animate-fade-in group">
      <div className="flex items-center justify-between mb-4">
        <h2 className="cv-section-title">Contact</h2>
        {!isReadOnly && (
          <Button 
            size="sm" 
            variant="outline" 
            onClick={handleAddItem}
            className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in"
          >
            <Plus size={16} className="mr-2" />
            Add Contact
          </Button>
        )}
      </div>
      
      <div className="space-y-2">
        {(cvData.contact || []).map((item) => (
          <div 
            key={item.id}
            className={`flex cursor-pointer items-center justify-between p-3 rounded-md transition-colors ${
              !isReadOnly ? 'hover:bg-muted/50 cursor-pointer' : 'hover:bg-muted/30'
            }`}
            onClick={() => {
              if (isReadOnly && item.url) {
                window.open(item.url, '_blank', 'noopener,noreferrer');
              } else if (!isReadOnly) {
                openEditModal(item);
              }
            }}
          >
            <div className="flex items-center gap-3">
              <span className="font-medium">{item.platform}</span>
              <span className="text-muted-foreground">{item.handle}</span>
            </div>
            {item.url && (
              <ExternalLink size={16} className="text-muted-foreground" />
            )}
          </div>
        ))}
      </div>

      {!isReadOnly && editingItemId && (
        <Dialog open={!!editingItemId} onOpenChange={() => setEditingItemId(null)}>
          <DialogContent onOpenAutoFocus={(e) => e.preventDefault()} className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Edit Contact Item</DialogTitle>
              <DialogDescription>Edit the details of your contact item below.</DialogDescription>
            </DialogHeader>
            {editForm && (
              <form onSubmit={e => { e.preventDefault(); handleSaveEdit(); }} className="space-y-4 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="font-medium mb-1">Platform</div>
                    <Input value={editForm.platform || ''} onChange={e => handleEditFormField('platform', e.target.value)} required />
                  </div>
                  <div>
                    <div className="font-medium mb-1">Handle / URL</div>
                    <Input value={editForm.handle || ''} onChange={e => handleEditFormField('handle', e.target.value)} required />
                  </div>
                </div>
                <DialogFooter className="pt-2 flex justify-between items-center">
                  <Button variant="destructive" onClick={() => handleRemoveItem(editForm.id!)} type="button"><Trash2 size={16} className="mr-2" />Delete</Button>
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={closeEditModal} type="button">Cancel</Button>
                    <Button type="submit"><Save size={16} className="mr-2" />Save</Button>
                  </div>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      )}
    </section>
  );
};

export default ContactSection;
