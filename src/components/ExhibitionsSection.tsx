import { SectionManager } from "@/components/ui/section-manager";
import { sectionConfigs } from "@/config/section-configs";
import { ExhibitionItem } from "@/types/cv";

interface ExhibitionsSectionProps {
  showEndDate?: boolean;
}  

const ExhibitionsSection = ({ showEndDate = true }: ExhibitionsSectionProps) => {
  const config = sectionConfigs.exhibitions;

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

export default ExhibitionsSection;  