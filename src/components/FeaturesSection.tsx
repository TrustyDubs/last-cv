import { SectionManager } from "@/components/ui/section-manager";
import { sectionConfigs } from "@/config/section-configs";
import { FeatureItem } from "@/types/cv";

interface FeaturesSectionProps {
  showEndDate?: boolean;
}

const FeaturesSection = ({ showEndDate = false }: FeaturesSectionProps) => {
  const config = sectionConfigs.features;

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

export default FeaturesSection;