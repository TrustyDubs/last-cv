import { WorkExperienceItem } from '@/types/cv';
import { SectionManager } from '@/components/ui/section-manager';
import { sectionConfigs } from '@/config/section-configs';

interface WorkExperienceSectionProps {
  showEndDate?: boolean;
}

const WorkExperienceSection = ({ showEndDate = true }: WorkExperienceSectionProps) => {
  const config = sectionConfigs.workExperience;
  return (
    <SectionManager
      title={config.title}
      dataKey={config.dataKey}
      itemType={config.itemType}
      fields={config.fields}
      createNewItem={config.createNewItem}
      computeHeading={config.computeHeading}
      computeYear={config.computeYear}
      showEndDate={showEndDate}
    />
  );
};

export default WorkExperienceSection;