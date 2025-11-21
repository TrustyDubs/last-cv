import { SectionManager } from "@/components/ui/section-manager";
import { sectionConfigs } from "@/config/section-configs";
import { VolunteeringItem } from "@/types/cv";

interface VolunteeringSectionProps {
  showEndDate?: boolean;
}

const VolunteeringSection = ({ showEndDate = true }: VolunteeringSectionProps) => {
  const config = sectionConfigs.volunteering;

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

export default VolunteeringSection;