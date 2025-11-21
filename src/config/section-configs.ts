import { ProjectItem, WorkExperienceItem, EducationItem, SideProjectItem, VolunteeringItem, CertificationItem, AwardItem, FeatureItem, SpeakingItem, WritingItem, ExhibitionItem } from '@/types/cv';
import { format } from 'date-fns';

/**
 * Utility function to compute year display from date fields
 * @param item - The item containing date information
 * @param showEndDate - Whether to show end date in the display
 * @returns Formatted year string (e.g., "2023", "2023 - 2024", "2023 - Now")
 */
const computeYearDisplay = (item: any, showEndDate: boolean): string => {
  if (item.startDate) {
    const startYear = format(new Date(item.startDate), 'yyyy');
    if (item.endDate && showEndDate) {
      const endYear = format(new Date(item.endDate), 'yyyy');
      return `${startYear} - ${endYear}`;
    } else if (showEndDate) {
      return `${startYear} - Now`;
    } else {
      return startYear;
    }
  }
  return item.year || 'Now';
};

/**
 * Configuration objects for different CV sections used by SectionManager.
 * 
 * Each section config defines:
 * - Field definitions for the edit form
 * - Functions to create new items with default values
 * - Business logic for computing headings and year displays
 * - Section-specific settings (showEndDate, etc.)
 * 
 * This configuration-driven approach eliminates code duplication across
 * different CV sections and provides a consistent interface.
 * 
 * @example
 * ```tsx
 * // Using a section config with SectionManager
 * <SectionManager<ProjectItem>
 *   {...sectionConfigs.projects}
 * />
 * ```
 */
export const sectionConfigs = {
  /**
   * Configuration for the Projects section
   * Manages ProjectItem objects with start/end dates and company information
   */
  projects: {
    title: 'Projects',
    dataKey: 'projects' as const,
    itemType: 'project',
    showEndDate: true,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Project Title', 
        key: 'title', 
        required: true,
        placeholder: 'Enter project title'
      },
      { 
        type: 'text' as const, 
        label: 'Company/Organization', 
        key: 'company',
        placeholder: 'Company (optional)'
      },
      { 
        type: 'text' as const, 
        label: 'Location (optional)', 
        key: 'location',
        placeholder: 'City, State/Country'
      },
      { 
        type: 'url' as const, 
        label: 'Project URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Start Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'End Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Describe the project, your role, and key achievements'
      }
    ],
    /**
     * Creates a new project item with default values
     * @returns A new ProjectItem with generated ID and current year
     */
    createNewItem: (): ProjectItem => {
      const newId = `project-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        title: '',
        company: '',
        type: 'project',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for a project
     * @param item - The project item
     * @returns Formatted heading combining title and company
     */
    computeHeading: (item: ProjectItem) => {
      const companyPart = item.company ? ` at ${item.company}` : '';
      return `${item.title || ''}${companyPart}`.trim();
    },
    /**
     * Computes the year display for a project
     * @param item - The project item
     * @param showEndDate - Whether to include end date in display
     * @returns Formatted year string
     */
    computeYear: (item: ProjectItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  },

  /**
   * Configuration for the Work Experience section
   * Manages WorkExperienceItem objects with job titles and companies
   */
  workExperience: {
    title: 'Work Experience',
    dataKey: 'workExperience' as const,
    itemType: 'work-experience',
    showEndDate: true,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Job Title', 
        key: 'title', 
        required: true,
        placeholder: 'Enter job title'
      },
      { 
        type: 'text' as const, 
        label: 'Company', 
        key: 'company',
        required: true,
        placeholder: 'Company name'
      },
      { 
        type: 'text' as const, 
        label: 'Location', 
        key: 'location',
        placeholder: 'City, State/Country'
      },
      { 
        type: 'url' as const, 
        label: 'Company URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Start Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'End Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Describe your role, responsibilities, and achievements'
      }
    ],
    /**
     * Creates a new work experience item with default values
     * @returns A new WorkExperienceItem with generated ID and current year
     */
    createNewItem: (): WorkExperienceItem => {
      const newId = `work-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        title: '',
        company: '',
        location: '',
        type: 'work-experience',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for work experience
     * @param item - The work experience item
     * @returns Formatted heading combining title and company
     */
    computeHeading: (item: WorkExperienceItem) => {
      return `${item.title || ''} at ${item.company || ''}`.trim();
    },
    /**
     * Computes the year display for work experience
     * @param item - The work experience item
     * @param showEndDate - Whether to include end date in display
     * @returns Formatted year string
     */
    computeYear: (item: WorkExperienceItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  },

  /**
   * Configuration for the Education section
   * Manages EducationItem objects with degrees and schools
   */
  education: {
    title: 'Education',
    dataKey: 'education' as const,
    itemType: 'education',
    showEndDate: false,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Degree', 
        key: 'degree', 
        required: true,
        placeholder: 'Bachelor of Science, Master of Arts, etc.'
      },
      { 
        type: 'text' as const, 
        label: 'School', 
        key: 'school',
        required: true,
        placeholder: 'University or institution name'
      },
      { 
        type: 'text' as const, 
        label: 'Field', 
        key: 'location',
        gridSpan: 2 as const,
        placeholder: 'Field of Study'
      },
      { 
        type: 'date' as const, 
        label: 'Start Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'Graduation Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Notable achievements, coursework, honors, etc.'
      }
    ],
    /**
     * Creates a new education item with default values
     * @returns A new EducationItem with generated ID and current year
     */
    createNewItem: (): EducationItem => {
      const newId = `education-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        degree: '',
        school: '',
        location: '',
        type: 'education',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for education
     * @param item - The education item
     * @returns Formatted heading combining degree and school
     */
    computeHeading: (item: EducationItem) => {
      return `${item.degree || ''} from ${item.school || ''}`.trim();
    },
    /**
     * Computes the year display for education
     * @param item - The education item
     * @returns Formatted year string from graduation date
     */
    computeYear: (item: EducationItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  },


  /**
   * Configuration for the Side Projects section
   * Manages SideProjectItem objects with title, category, location, start date, end date, URL, description
   */
  sideProjects: {
    title: 'Side Projects',
    dataKey: 'sideProjects' as const,
    itemType: 'side-projects',
    showEndDate: true,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Project Title', 
        key: 'title', 
        required: true,
        placeholder: 'Enter project title'
      },
      { 
        type: 'text' as const, 
        label: 'Company/Organization', 
        key: 'company',
        placeholder: 'Company (optional)'
      },
      { 
        type: 'text' as const, 
        label: 'Location (optional)', 
        key: 'location',
        placeholder: 'City, State/Country'
      },
      { 
        type: 'url' as const, 
        label: 'Project URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Start Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'End Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Describe the project, your role, and key achievements'
      }
      // { 
      //   type: 'text' as const, 
      //   label: 'Project Title', 
      //   key: 'title', 
      //   required: true,
      //   placeholder: 'None work related project title'
      // },
      // { 
      //   type: 'text' as const, 
      //   label: 'Category', 
      //   key: 'company',
      //   required: true,
      //   placeholder: 'Category (optional)'
      // },
      // { 
      //   type: 'text' as const, 
      //   label: 'Location', 
      //   key: 'location',
      //   placeholder: 'City, State/Country'
      // },
      // { 
      //   type: 'url' as const, 
      //   label: 'Side Project URL (optional)', 
      //   key: 'url',
      //   placeholder: 'https://example.com'
      // },
      // { 
      //   type: 'date' as const, 
      //   label: 'Start Date', 
      //   key: 'startDate',
      //   required: true
      // },
      // { 
      //   type: 'date' as const, 
      //   label: 'End Date (optional)', 
      //   key: 'endDate'
      // },
      // { 
      //   type: 'textarea' as const, 
      //   label: 'Description', 
      //   key: 'description', 
      //   gridSpan: 2 as const,
      //   placeholder: 'Notable achievements, coursework, honors, etc.'
      // }
    ],
    /**
     * Creates a new side project item with default values
     * @returns A new SideProjectItem with generated ID and current year
     */
    createNewItem: (): SideProjectItem => {
      const newId = `side-projects-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        title: '',
        company: '',
        location: '',
        type: 'side-projects',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for side project
     * @param item - The side project item
     * @returns Formatted heading combining title and company
     */
    computeHeading: (item: SideProjectItem) => {
      return `${item.title || ''} for ${item.company || ''}`.trim();
    },
    /**
     * Computes the year display for side project
     * @param item - The project item
     * @param showEndDate - Whether to include end date in display
     * @returns Formatted year string
     */
    computeYear: (item: SideProjectItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  },

  /**
   * Configuration for the Volunteering section
   * Manages VolunteeringItem objects with roles and organizations
   */
  volunteering: {
    title: 'Volunteering',
    dataKey: 'volunteering' as const,
    itemType: 'volunteering',
    showEndDate: false,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Role', 
        key: 'role', 
        required: true,
        placeholder: 'Role'
      },
      { 
        type: 'text' as const, 
        label: 'Organization', 
        key: 'organization',
        required: true,
        placeholder: 'Organization (optional)'
      },
      { 
        type: 'text' as const, 
        label: 'Category', 
        key: 'location',
        placeholder: 'Category, Association or Industry (optional)'
      },
      { 
        type: 'url' as const, 
        label: 'Organization URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Year', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'Until (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Notable achievements, coursework, honors, etc.'
      }
    ],
    /**
     * Creates a new volunteering item with default values
     * @returns A new VolunteeringItem with generated ID and current year
     */
    createNewItem: (): VolunteeringItem => {
      const newId = `volunteering-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        role: '',
        organization: '',
        location: '',
        type: 'volunteering',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for volunteering
     * @param item - The volunteering item
     * @returns Formatted heading combining title and organization
     */
    computeHeading: (item: VolunteeringItem) => {
      return `${item.role || ''} at ${item.organization || ''}`.trim();
    },
    /**
     * Computes the year display for volunteering
     * @param item - The volunteering item
     * @returns Formatted year string from volunteering date
     */
    computeYear: (item: VolunteeringItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  }, 

  /**
   * Configuration for the Certifications section
   * Manages CertificationItem objects with names and organizations
   */
  certifications: {
    title: 'Certifications',
    dataKey: 'certifications' as const,
    itemType: 'certifications',
    showEndDate: false,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Certification Name', 
        key: 'name', 
        required: true,
        placeholder: 'Name of the Certification'
      },
      { 
        type: 'text' as const, 
        label: 'Organization', 
        key: 'organization',
        required: true,
        placeholder: 'Organization (optional)'
      },
      { 
        type: 'text' as const, 
        label: 'Category', 
        key: 'location',
        placeholder: 'Category, Association or Industry (optional)'
      },
      { 
        type: 'url' as const, 
        label: 'Certification URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Issue Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'Expiry Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Notable achievements, coursework, honors, etc.'
      }
    ],
    /**
     * Creates a new certification item with default values
     * @returns A new CertificationItem with generated ID and current year
     */
    createNewItem: (): CertificationItem => {
      const newId = `certifications-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        name: '',
        organization: '',
        location: '',
        type: 'certifications',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for certification
     * @param item - The certification item
     * @returns Formatted heading combining title and company
     */
    computeHeading: (item: CertificationItem) => {
      return `${item.name || ''} from ${item.organization || ''}`.trim();
    },
    /**
     * Computes the year display for certification
     * @param item - The certification item
     * @returns Formatted year string from graduation date
     */
    computeYear: (item: CertificationItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  }, 

  /**
   * Configuration for the Awards section
   * Manages AwardItem objects with awards and presenters
   */
  awards: {
    title: 'Awards',
    dataKey: 'awards' as const,
    itemType: 'awards',
    showEndDate: false,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Award Name', 
        key: 'title', 
        required: true,
        placeholder: 'Name of the Award'
      },
      { 
        type: 'text' as const, 
        label: 'Presenter', 
        key: 'presenter',
        required: true,
        placeholder: 'Presenter (optional)'
      },
      { 
        type: 'text' as const, 
        label: 'Category', 
        key: 'location',
        placeholder: 'Category, Association or Industry (optional)'
      },
      { 
        type: 'url' as const, 
        label: 'Award URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Issue Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'Expiry Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Details of the award'
      }
    ],
    /**
     * Creates a new award item with default values
     * @returns A new AwardItem with generated ID and current year
     */
    createNewItem: (): AwardItem => {
      const newId = `awards-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        title: '',
        presenter: '',
        location: '',
        type: 'awards',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for award
     * @param item - The award item
     * @returns Formatted heading combining title and presenter
     */
    computeHeading: (item: AwardItem) => {
      return `${item.title || ''} from ${item.presenter || ''}`.trim();
    },
    /**
     * Computes the year display for award
     * @param item - The award item
     * @returns Formatted year string from award date
     */
    computeYear: (item: AwardItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  }, 

  /**
   * Configuration for the Features section
   * Manages FeatureItem objects with features and publishers
   */
  features: {
    title: 'Features',
    dataKey: 'features' as const,
    itemType: 'features',
    showEndDate: false,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Feature Name', 
        key: 'title', 
        required: true,
        placeholder: 'Name of the Feature'
      },
      { 
        type: 'text' as const, 
        label: 'Publisher', 
        key: 'publisher',
        required: true,
        placeholder: 'Publisher (optional)'
      },
      { 
        type: 'text' as const, 
        label: 'Category', 
        key: 'location',
        placeholder: 'Category, Association or Industry (optional)'
      },
      { 
        type: 'url' as const, 
        label: 'Feature URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Issue Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'Expiry Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Details of the feature'
      }
    ],
    /**
     * Creates a new feature item with default values
     * @returns A new FeatureItem with generated ID and current year
     */
    createNewItem: (): FeatureItem => {
      const newId = `features-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        title: '',
        publisher: '',
        location: '',
        type: 'features',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for feature
     * @param item - The feature item
     * @returns Formatted heading combining title and publisher
     */
    computeHeading: (item: FeatureItem) => {
      return `${item.title || ''} from ${item.publisher || ''}`.trim();
    },
    /**
     * Computes the year display for feature
     * @param item - The feature item
     * @returns Formatted year string from feature date
     */
    computeYear: (item: FeatureItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  }, 

  /**
   * Configuration for the Speaking section
   * Manages SpeakingItem objects with speaking and events
   */
  speaking: {
    title: 'Speaking',
    dataKey: 'speaking' as const,
    itemType: 'speaking',
    showEndDate: false,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Speaking Name', 
        key: 'title', 
        required: true,
        placeholder: 'Name of the Speaking'
      },
      { 
        type: 'text' as const, 
        label: 'Event', 
        key: 'event',
        required: true,
        placeholder: 'Event (optional)'
      },
      { 
        type: 'text' as const, 
        label: 'Location', 
        key: 'location',
        placeholder: 'City, State/Country'
      },
      { 
        type: 'url' as const, 
        label: 'Speaking URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Details of the speaking'
      }
    ],
    /**
     * Creates a new speaking item with default values
     * @returns A new SpeakingItem with generated ID and current year
     */
    createNewItem: (): SpeakingItem => {
      const newId = `speaking-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        title: '',
        event: '',
        location: '',
        type: 'speaking',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for speaking
     * @param item - The speaking item
     * @returns Formatted heading combining title and event
     */
    computeHeading: (item: SpeakingItem) => {
      return `${item.title || ''} at ${item.event || ''}`.trim();
    },
    /**
     * Computes the year display for speaking
     * @param item - The speaking item
     * @returns Formatted year string from speaking date
     */
    computeYear: (item: SpeakingItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  }, 

  /**
   * Configuration for the Speaking section
   * Manages SpeakingItem objects with speaking and events
   */
  exhibitions: {
    title: 'Exhibitions',
    dataKey: 'exhibitions' as const,
    itemType: 'exhibitions',
    showEndDate: false,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Exhibition Name', 
        key: 'title', 
        required: true,
        placeholder: 'Name of the Exhibition'
      },
      { 
        type: 'text' as const, 
        label: 'Venue', 
        key: 'venue',
        required: true,
        placeholder: 'Venue (optional)'
      },
      { 
        type: 'text' as const, 
        label: 'Location', 
        key: 'location',
        placeholder: 'City, State/Country'
      },
      { 
        type: 'url' as const, 
        label: 'Exhibition URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Start Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'End Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Details of the exhibition'
      }
    ],
    /**
     * Creates a new exhibition item with default values
     * @returns A new ExhibitionItem with generated ID and current year
     */
    createNewItem: (): ExhibitionItem => {
      const newId = `exhibitions-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        title: '',
        venue: '',
        location: '',
        type: 'exhibitions',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for exhibitions
     * @param item - The exhibitions item
     * @returns Formatted heading combining title and event
     */
    computeHeading: (item: ExhibitionItem) => {
      return `${item.title || ''} at ${item.venue || ''}`.trim();
    },
    /**
     * Computes the year display for exhibitions
     * @param item - The exhibitions item
     * @returns Formatted year string from exhibitions date
     */
    computeYear: (item: ExhibitionItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  }, 

  /**
   * Configuration for the Writing section
   * Manages WritingItem objects with writing and publishers
   */
  writing: {
    title: 'Writing',
    dataKey: 'writing' as const,
    itemType: 'writing',
    showEndDate: false,
    fields: [
      { 
        type: 'text' as const, 
        label: 'Writing Name', 
        key: 'title', 
        required: true,
        placeholder: 'Name of the Writing'
      },
      { 
        type: 'text' as const, 
        label: 'Publisher', 
        key: 'publisher',
        required: true,
        placeholder: 'Publisher (optional)'
      },
      { 
        type: 'text' as const, 
        label: 'Category', 
        key: 'location',
        placeholder: 'Category, Association or Industry (optional)'
      },
      { 
        type: 'url' as const, 
        label: 'Writing URL (optional)', 
        key: 'url',
        placeholder: 'https://example.com'
      },
      { 
        type: 'date' as const, 
        label: 'Publication Date', 
        key: 'startDate',
        required: true
      },
      { 
        type: 'date' as const, 
        label: 'Revision Date (optional)', 
        key: 'endDate'
      },
      { 
        type: 'textarea' as const, 
        label: 'Description', 
        key: 'description', 
        gridSpan: 2 as const,
        placeholder: 'Details of the publication'
      }
    ],
    /**
     * Creates a new writing item with default values
     * @returns A new WritingItem with generated ID and current year
     */
    createNewItem: (): WritingItem => {
      const newId = `writing-${Date.now()}`;
      return {
        id: newId,
        year: '',
        heading: '',
        url: null,
        description: '',
        title: '',
        publisher: '',
        location: '',
        type: 'writing',
        collaborators: [],
        attachments: []
      };
    },
    /**
     * Computes the display heading for writing
     * @param item - The writing item
     * @returns Formatted heading combining title and publisher
     */
    computeHeading: (item: WritingItem) => {
      return `${item.title || ''} from ${item.publisher || ''}`.trim();
    },
    /**
     * Computes the year display for writing
     * @param item - The writing item
     * @returns Formatted year string from writing date
     */
    computeYear: (item: WritingItem, showEndDate?: boolean) => computeYearDisplay(item, showEndDate || false)
  }                                                                                        
};

/**
 * Type representing any section configuration from the sectionConfigs object
 * @typedef {Object} SectionConfig
 */
export type SectionConfig = typeof sectionConfigs[keyof typeof sectionConfigs];
