import { SectionManager } from "@/components/ui/section-manager";
import { sectionConfigs } from "@/config/section-configs";
import { WritingItem } from "@/types/cv";

interface WritingSectionProps {
  showEndDate?: boolean;
}

const WritingSection = ({ showEndDate = true }: WritingSectionProps) => {
  const config = sectionConfigs.writing;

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

export default WritingSection;