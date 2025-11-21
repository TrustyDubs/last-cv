import React from 'react';
import { SectionManager } from '@/components/ui/section-manager';
import { sectionConfigs } from '@/config/section-configs';
import { ProjectItem } from '@/types/cv';

/**
 * Props for the ProjectsSection component
 * @interface ProjectsSectionProps
 */
interface ProjectsSectionProps {
  /** Whether to show end date fields and functionality in the project forms */
  showEndDate?: boolean;
}

/**
 * A specialized section component for managing CV projects.
 * 
 * This component uses the unified SectionManager with the projects configuration
 * to provide a complete CRUD interface for project items. It demonstrates the
 * configuration-driven approach that eliminates code duplication across CV sections.
 * 
 * The component automatically handles:
 * - Project creation with title, company, dates, and description
 * - Mobile-responsive edit modals
 * - Form validation for required fields
 * - Auto-computed headings and year displays
 * - CRUD operations (create, read, update, delete)
 * 
 * @param props - The component props
 * @returns A complete projects section with list view and edit functionality
 * 
 * @example
 * ```tsx
 * // Basic usage with end dates
 * <ProjectsSection showEndDate={true} />
 * ```
 * 
 * @example
 * ```tsx
 * // Without end date functionality
 * <ProjectsSection showEndDate={false} />
 * ```
 * 
 * @see {@link SectionManager} for the underlying generic section component
 * @see {@link sectionConfigs.projects} for the configuration used by this section
 */
const ProjectsSection = ({ showEndDate = true }: ProjectsSectionProps) => {
  const config = sectionConfigs.projects;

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

export default ProjectsSection;
