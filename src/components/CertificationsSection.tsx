import { SectionManager } from "@/components/ui/section-manager"; 
import { sectionConfigs } from "@/config/section-configs";
import { CertificationItem } from "@/types/cv";

interface CertificationsSectionProps {
  showEndDate?: boolean;
}

const CertificationsSection = ({ showEndDate = false }: CertificationsSectionProps) => {
  const config = sectionConfigs.certifications;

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

export default CertificationsSection;