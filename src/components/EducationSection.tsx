import { SectionManager } from "@/components/ui/section-manager";
import { sectionConfigs } from "@/config/section-configs";
import { EducationItem } from "@/types/cv";

interface EducationSectionProps {
  showEndDate?: boolean;
}

const EducationSection = ({ showEndDate = true }: EducationSectionProps) => {
  const config = sectionConfigs.education;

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

export default EducationSection;