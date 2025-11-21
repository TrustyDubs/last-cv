import { useCVData } from './CVView';
import { useReadOnly } from './CVView';
import { Textarea } from '@/components/ui/textarea';

const SummarySection = () => {
  const { cvData, updateCVData } = useCVData();
  const isReadOnly = useReadOnly();

  const handleSummaryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newSummary = e.target.value;
    const updatedGeneralInfo = { ...cvData.general, about: newSummary };
    updateCVData('general', updatedGeneralInfo);
  };

  return (
    <section className="cv-section animate-fade-in group">
      <h2 className="cv-section-title mb-4">Summary</h2>
      <Textarea
        placeholder="Write a brief summary about yourself..."
        value={cvData.general.about || ''}
        onChange={handleSummaryChange}
        className="min-h-[150px]"
        readOnly={isReadOnly}
      />
    </section>
  );
};

export default SummarySection;
