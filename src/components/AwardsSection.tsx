import { SectionManager } from "@/components/ui/section-manager"; 
import { sectionConfigs } from "@/config/section-configs";
import { AwardItem } from "@/types/cv";

interface AwardsSectionProps {
  showEndDate?: boolean;
}

const AwardsSection = ({ showEndDate = false }: AwardsSectionProps) => {
  const config = sectionConfigs.awards;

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

export default AwardsSection;