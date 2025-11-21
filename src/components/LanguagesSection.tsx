import { useCVData } from './CVView';
import { useReadOnly } from './CVView';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2 } from 'lucide-react';
import { LanguageItem } from '@/types/cv';
import { toast } from 'sonner';

const LanguagesSection = () => {
  const { cvData, updateCVData } = useCVData();
  const isReadOnly = useReadOnly();
  const languages = cvData?.Languages || [];

  const handleUpdateField = (index: number, field: keyof LanguageItem, value: any) => {
    const updatedItems = [...languages];
    (updatedItems[index] as any)[field] = value;
    updateCVData('Languages', updatedItems);
  };

  const handleAddItem = () => {
    const newItem: LanguageItem = {
      id: `language-${Date.now()}`,
      language: 'New Language',
      proficiency: 'Proficiency Level',
      year: '',
      heading: 'New Language',
      url: null,
      collaborators: [],
      description: '',
      attachments: [],
      type: 'language',
    };
    const updatedItems = [...languages, newItem];
    updateCVData('Languages', updatedItems);
    toast.success('New language added.');
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = languages.filter((_, i) => i !== index);
    updateCVData('Languages', updatedItems);
    toast.success('Language removed');
  };

  return (
    <section className="cv-section animate-fade-in group">
      <div className="flex items-center justify-between mb-4">
        <h2 className="cv-section-title">Languages</h2>
        {!isReadOnly && (
          <Button variant="outline" size="sm" onClick={handleAddItem} className="opacity-0 group-hover:opacity-100 transition-opacity">
            <Plus size={16} className="mr-2" /> Add Language
          </Button>
        )}
      </div>
      <div className="space-y-2">
        {languages.map((language, index) => (
          <div key={language.id} className="flex items-center gap-2">
            <Input
              value={language.language}
              onChange={(e) => handleUpdateField(index, 'language', e.target.value)}
              placeholder="Language"
              className="flex-1"
              readOnly={isReadOnly}
            />
            <Input
              value={language.proficiency || ''}
              onChange={(e) => handleUpdateField(index, 'proficiency', e.target.value)}
              placeholder="Proficiency"
              className="flex-1"
              readOnly={isReadOnly}
            />
            {!isReadOnly && (
              <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(index)}>
                <Trash2 size={16} />
              </Button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default LanguagesSection;
