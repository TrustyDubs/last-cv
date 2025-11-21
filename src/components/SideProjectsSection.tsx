import { SectionManager } from "@/components/ui/section-manager";
import { sectionConfigs } from "@/config/section-configs";
import { SideProjectItem } from "@/types/cv";

interface SideProjectsSectionProps {
  showEndDate?: boolean;
}

const SideProjectsSection = ({ showEndDate = true }: SideProjectsSectionProps) => {
  const config = sectionConfigs.sideProjects;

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

export default SideProjectsSection;