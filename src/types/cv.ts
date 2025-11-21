export interface ProfilePhoto {
  url: string;
}

export interface GeneralInfo {
  profilePhoto: string | null;
  profilePhotoBg: string | null;
  username: string;
  displayName: string;
  profession: string;
  location: string;
  pronouns: string | null;
  byline: string;
  website: string;
  websiteURL: string;
  about: string | null;
  email?: string;
  phone?: string;
  status: {
    text: string | null;
    emoji: string | null;
    timestamp: string | null;
  };
  sectionOrder: string[];
}

export interface Collaborator {
  displayName: string;
  profilePhoto: string | null;
  profileURL: string;
}

export interface BaseItem {
  id: string;
  year?: string;
  heading: string;
  url?: string | null;
  location?: string;
  collaborators: Collaborator[];
  description: string;
  attachments: any[];
  images?: Array<{ url: string; caption: string }>;
  type: string;
}

export interface WorkExperienceItem extends BaseItem {
  title: string;
  company: string;
  location: string;
  imageUrl?: string | null;
  startDate: string; // ISO date string
  endDate?: string;   // ISO date string
}

export interface ProjectItem extends BaseItem {
  title: string;
  company: string;
  location?: string;
  imageUrl?: string | null;
  startDate?: string; // ISO date string
  endDate?: string;   // ISO date string
}

export interface SideProjectItem extends BaseItem {
  title: string;
  company: string;
  location?: string;
  imageUrl?: string | null;
  startDate?: string; // ISO date string
  endDate?: string;   // ISO date string
}

export interface VolunteeringItem extends BaseItem {
  role: string;
  organization: string;
  location: string;
}

export interface EducationItem extends BaseItem {
  degree: string;
  school: string;
  location: string;
  imageUrl?: string | null;
  startDate?: string; // ISO date string
  endDate?: string;   // ISO date string
}

export interface ExhibitionItem extends BaseItem {
  title: string;
  venue: string;
  location: string;
  startDate?: string; // ISO date string
  endDate?: string;   // ISO date string
  imageUrl?: string | null;
}

export interface ContactItem {
  id: string;
  platform: string;
  handle: string;
  url: string;
}

export interface AwardItem extends BaseItem {
  title: string;
  presenter: string;
  imageUrl?: string | null;
}

export interface FeatureItem extends BaseItem {
  title: string;
  publisher: string;
  imageUrl?: string | null;
}

export interface CertificationItem extends BaseItem {
  name: string;
  organization: string;
  url?: string;
  imageUrl?: string | null;
}

export interface SpeakingItem extends BaseItem {
  title: string;
  event: string;
  location: string;
  url?: string;
  imageUrl?: string | null;
}

export interface WritingItem extends BaseItem {
  title: string;
  publisher: string;
  url?: string;
  imageUrl?: string | null;
  startDate?: string; // ISO date string
  endDate?: string;   // ISO date string
}

export interface CollectionData {
  name: string;
  items: any[];
}

export interface SkillItem extends BaseItem {
  name: string;
}

export interface CVData {
  general: GeneralInfo;
  projects: ProjectItem[];
  sideProjects: ProjectItem[];
  exhibitions: ExhibitionItem[];
  speaking: SpeakingItem[];
  writing: WritingItem[];
  awards: AwardItem[];
  features: FeatureItem[];
  workExperience: WorkExperienceItem[];
  volunteering: VolunteeringItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  contact: ContactItem[];
  skills: SkillItem[];
  allCollections: CollectionData[];
}

// This is the structure the AI will be asked to generate.
// It's important to keep this in sync with the frontend types.
export const CV_DATA_TYPE_DEFINITION = `
export interface GeneralInfo {
  displayName: string;
  profession: string;
  location: string;
  byline: string;
  about: string | null;
}

export interface BaseItem {
  id: string;
  year: string;
  heading: string;
  description: string;
}

export interface WorkExperienceItem extends BaseItem {
  title: string;
  company: string;
  location: string;
}

export interface EducationItem extends BaseItem {
  degree: string;
  school: string;
  location: string;
}

export interface SkillItem {
  name: string;
}

export interface CVData {
  general: GeneralInfo;
  workExperience: WorkExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
}
`;

// Default CV data structure to ensure all keys are present in the final API response
export const defaultCVData: CVData = {
  general: {
    profilePhoto: null,
    profilePhotoBg: null,
    username: "",
    displayName: "",
    profession: "",
    location: "",
    pronouns: null,
    byline: "",
    website: "",
    websiteURL: "",
    about: null,
    status: {
      text: null,
      emoji: null,
      timestamp: null,
    },
    sectionOrder: [],
  },
  workExperience: [],
  education: [],
  projects: [],
  sideProjects: [],
  exhibitions: [],
  speaking: [],
  writing: [],
  awards: [],
  features: [],
  volunteering: [],
  certifications: [],
  contact: [],
  skills: [],
  allCollections: [],
};
