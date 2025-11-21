import { SectionManager } from "@/components/ui/section-manager";
import { sectionConfigs } from "@/config/section-configs";
import { SpeakingItem } from "@/types/cv";

interface SpeakingSectionProps {
  showEndDate?: boolean;
}

const SpeakingSection = ({ showEndDate = false }: SpeakingSectionProps) => {
  const config = sectionConfigs.speaking;
  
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

export default SpeakingSection;