import { useCVData } from './CVView';
import { useReadOnly } from './CVView';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2 } from 'lucide-react';
import { SkillItem } from '@/types/cv';
import { toast } from 'sonner';

const SkillsSection = () => {
  const { cvData, updateCVData } = useCVData();
  const isReadOnly = useReadOnly();
  console.log('🔍 DEBUG SkillsSection: cvData:', cvData);
  console.log('🔍 DEBUG SkillsSection: cvData.skills:', cvData?.skills);
  console.log('🔍 DEBUG SkillsSection: cvData.skills (correct case):', cvData?.skills);
  
  const skills = cvData?.skills || []; // Fixed: changed from Skills to skills
  
  console.log('🔍 DEBUG SkillsSection: skills array:', skills);
  console.log('🔍 DEBUG SkillsSection: skills length:', skills.length);

  const handleUpdateField = (index: number, field: keyof SkillItem, value: any) => {
    const updatedItems = [...skills];
    (updatedItems[index] as any)[field] = value;
    updateCVData('skills', updatedItems);
  };

  const handleAddItem = () => {
    const newItem: SkillItem = {
      id: `skill-${Date.now()}`,
      name: 'New Skill',
      year: '',
      heading: 'New Skill',
      url: null,
      collaborators: [],
      description: '',
      attachments: [],
      type: 'skill',
    };
    const updatedItems = [...skills, newItem];
    updateCVData('skills', updatedItems);
    toast.success('New skill added.');
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = skills.filter((_, i) => i !== index);
    updateCVData('skills', updatedItems);
    toast.success('Skill removed');
  };

  return (
    <section className="cv-section animate-fade-in group">
      <div className="flex items-center justify-between mb-4">
        <h2 className="cv-section-title">Skills</h2>
        {!isReadOnly && (
          <Button variant="outline" size="sm" onClick={handleAddItem} className="opacity-0 group-hover:opacity-100 transition-opacity">
            <Plus size={16} className="mr-2" /> Add Skill
          </Button>
        )}
      </div>
      <div className="space-y-2">
        {skills.map((item, index) => (
          <div key={item.id} className="flex items-center gap-2">
            <Input
              value={item.name}
              onChange={(e) => handleUpdateField(index, 'name', e.target.value)}
              placeholder="Skill name"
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

export default SkillsSection;
