import { useCV } from '@/context/CVContext';
import { CVData } from '@/types/cv';
import ProfileHeader from '@/components/ProfileHeader';
import WorkExperienceSection from '@/components/WorkExperienceSection';
import ProjectsSection from '@/components/ProjectsSection';
import SideProjectsSection from '@/components/SideProjectsSection';
import ExhibitionsSection from '@/components/ExhibitionsSection';
import SpeakingSection from '@/components/SpeakingSection';
import WritingSection from '@/components/WritingSection';
import AwardsSection from '@/components/AwardsSection';
import FeaturesSection from '@/components/FeaturesSection';
import CertificationsSection from '@/components/CertificationsSection';
import EducationSection from '@/components/EducationSection';
import VolunteeringSection from '@/components/VolunteeringSection';
import ContactSection from '@/components/ContactSection';
import SummarySection from '@/components/SummarySection';
import SkillsSection from '@/components/SkillsSection';
import LanguagesSection from '@/components/LanguagesSection';
import { useState, createContext, useContext } from 'react';
import { GripVertical, Plus, Trash2, ListCollapse, Heading } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragStartEvent, DragEndEvent, DragOverlay } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@/components/ui/context-menu';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

// Create a context to track read-only mode
const ReadOnlyContext = createContext<boolean>(false);

export const useReadOnly = () => useContext(ReadOnlyContext);

// Create a context to override CV data for public view
const CVDataOverrideContext = createContext<CVData | null>(null);

export const useCVDataOverride = () => useContext(CVDataOverrideContext);

// Helper hook that components should use instead of useCV directly
// This automatically handles override data for public profiles
export const useCVData = () => {
  const context = useCV();
  const overrideData = useCVDataOverride();
  
  return {
    cvData: overrideData || context?.cvData || null,
    updateCVData: context?.updateCVData || (() => {}),
    loading: context?.loading || false,
    saveProfile: context?.saveProfile || (async () => {}),
    isSaving: context?.isSaving || false,
    hasUnsavedChanges: context?.hasUnsavedChanges || false,
    lastSavedAt: context?.lastSavedAt || null,
    isDemoMode: context?.isDemoMode || false,
  };
};

const SortableSection = ({
  id,
  children,
  activeId,
  hasContent,
  onDelete,
  isDragging,
  sectionTitle
}: {
  id: string;
  children: React.ReactNode;
  activeId: string | null;
  hasContent: boolean;
  onDelete?: () => void;
  isDragging: boolean;
  sectionTitle: string;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSectionDragging
  } = useSortable({
    id
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSectionDragging ? 0.4 : 1,
    position: 'relative' as const,
    zIndex: isSectionDragging ? 1 : 0
  };
  return <ContextMenu>
      <ContextMenuTrigger>
        <div ref={setNodeRef} style={style} className={`group ${isDragging ? 'mb-2' : 'mb-12'} transition-spacing duration-300`}>
          <div {...attributes} {...listeners} className="absolute left-[-40px] top-4 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in">
            <GripVertical className="h-6 w-6 text-muted-foreground hover:text-foreground mt-5" />
          </div>
          
          {!hasContent && onDelete && <div className="absolute right-[-40px] top-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={onDelete} className="h-8 w-8 text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left">
                  <p>Delete empty section</p>
                </TooltipContent>
              </Tooltip>
            </div>}
          
          {isDragging ? <div className="border border-primary/30 bg-muted/50 rounded-md p-3 shadow-sm transition-all duration-200">
              <div className="flex items-center gap-2">
                <Heading className="h-5 w-5 text-primary" />
                <h3 className="font-medium text-lg">{sectionTitle}</h3>
              </div>
            </div> : children}
        </div>
      </ContextMenuTrigger>
      {!hasContent && onDelete && <ContextMenuContent>
          <ContextMenuItem className="text-destructive hover:text-destructive focus:text-destructive" onClick={onDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Section
          </ContextMenuItem>
        </ContextMenuContent>}
    </ContextMenu>;
};

const SectionAdder = ({
  onAddSection,
  existingSections,
  insertIndex
}: {
  onAddSection: (sectionName: string, insertAt?: number) => void;
  existingSections: string[];
  insertIndex?: number;
}) => {
  const allAvailableSections = ["Work Experience", "Projects", "Side Projects", "Exhibitions", "Speaking", "Writing", "Awards", "Features", "Volunteering", "Education", "Certifications", "Contact", "Teams", "Skills", "Languages"];
  const availableSections = allAvailableSections.filter(section => !existingSections.includes(section));

  if (availableSections.length === 0) {
    return <div className="flex justify-center my-2 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity duration-300 ease-in">
        <Tooltip>
          <TooltipTrigger asChild>
            <button className="h-8 w-8 rounded-full bg-muted flex items-center justify-center opacity-50">
              <Plus className="h-4 w-4 text-muted-foreground" />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p>All available sections have been added</p>
          </TooltipContent>
        </Tooltip>
      </div>;
  }

  return <div className="flex justify-center my-2 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity duration-300 ease-in">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="h-8 w-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted-foreground/20 transition-colors">
            <Plus className="h-4 w-4 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="w-56">
          {availableSections.map(section => <DropdownMenuItem 
              key={section} 
              onClick={() => onAddSection(section, insertIndex)} 
              className="cursor-pointer"
            >
              {section}
            </DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>;
};

const EmptySection = ({
  title,
  onAdd
}: {
  title: string;
  onAdd: () => void;
}) => {
  return <div className="py-6 border border-dashed border-muted-foreground/50 rounded-md flex flex-col items-center justify-center text-muted-foreground space-y-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-center max-w-md">
        This section doesn't have any entries yet. Add your first {title.toLowerCase()} item to get started.
      </p>
      <Button 
        size="sm" 
        variant="outline" 
        onClick={onAdd}
      >
        <Plus size={16} className="mr-2" />
        Add {title} Item
      </Button>
    </div>;
};

const CVView = ({ readOnly = false, cvData: externalCvData }: { readOnly?: boolean; cvData?: CVData | null } = {}) => {
  const context = useCVData();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, {
    activationConstraint: {
      distance: 5
    }
  }), useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates
  }));

  // Use external cvData if provided (for public view), otherwise use context
  // Context might be null when viewing public profiles
  const cvData = externalCvData || context.cvData || null;
  const loading = context.loading || false;
  const updateCVData = context.updateCVData || (() => {});

  if (loading && !externalCvData) {
    return <div className="cv-container flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading...</div>
      </div>;
  }

  if (!cvData) {
    console.log('🔍 DEBUG CVView: cvData is null/undefined');
    return null;
  }

  console.log('🔍 DEBUG CVView: cvData:', cvData);
  console.log('🔍 DEBUG CVView: workExperience length:', cvData.workExperience?.length);
  console.log('🔍 DEBUG CVView: education length:', cvData.education?.length);
  console.log('🔍 DEBUG CVView: projects length:', cvData.projects?.length);

  // Mapping between display names and CVData keys
  const sectionKeyMap: Record<string, keyof CVData> = {
    "Work Experience": "workExperience",
    "Projects": "projects",
    "Side Projects": "sideProjects",
    "Exhibitions": "exhibitions",
    "Awards": "awards",
    "Volunteering": "volunteering",
    "Features": "features",
    "Education": "education",
    "Certifications": "certifications",
    "Speaking": "speaking",
    "Writing": "writing",
    "Contact": "contact"
  };

  const sectionOrder = cvData.general.sectionOrder || ["Projects", "Side Projects", "Exhibitions", "Work Experience", "Volunteering", "Education", "Awards", "Features", "Certifications", "Contact", "Teams", "Skills", "Languages"];
  
  const handleAddFirstItem = (sectionType: string) => {
    const sectionKey = sectionKeyMap[sectionType];
    if (!sectionKey) {
      toast.error(`Unknown section type: ${sectionType}`);
      return;
    }

    switch (sectionType) {
      case "Work Experience":
        if (!cvData.workExperience) {
          updateCVData('workExperience', []);
        }
        const newWorkExperience = {
          id: `work-${Date.now()}`,
          year: "Present",
          heading: "New Position at Company",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "workExperience",
          title: "New Position",
          company: "Company",
          location: "",
          imageUrl: null
        };
        updateCVData('workExperience', [...(cvData.workExperience || []), newWorkExperience]);
        toast.success('New work experience added');
        break;
      case "Projects":
        if (!cvData.projects) {
          updateCVData('projects', []);
        }
        const newProject = {
          id: `proj-${Date.now()}`,
          year: "Present",
          heading: "New Project",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "project",
          title: "New Project",
          company: ""
        };
        updateCVData('projects', [...(cvData.projects || []), newProject]);
        toast.success('New project added');
        break;
      case "Side Projects":
        if (!cvData.sideProjects) {
          updateCVData('sideProjects', []);
        }
        const newSideProject = {
          id: `sideproj-${Date.now()}`,
          year: "Present",
          heading: "New Side Project",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "sideProject",
          title: "New Side Project",
          company: ""
        };
        updateCVData('sideProjects', [...(cvData.sideProjects || []), newSideProject]);
        toast.success('New side project added');
        break;
      case "Exhibitions":
        if (!cvData.exhibitions) {
          updateCVData('exhibitions', []);
        }
        const newExhibition = {
          id: `exhibit-${Date.now()}`,
          year: "Present",
          heading: "New Exhibition at Venue",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "exhibition",
          title: "New Exhibition",
          venue: "Venue",
          location: "",
          imageUrl: null
        };
        updateCVData('exhibitions', [...(cvData.exhibitions || []), newExhibition]);
        toast.success('New exhibition added');
        break;
      case "Awards":
        if (!cvData.awards) {
          updateCVData('awards', []);
        }
        const newAward = {
          id: `award-${Date.now()}`,
          year: "Present",
          heading: "New Award from Organization",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "award",
          title: "New Award",
          presenter: "Organization",
          imageUrl: null
        };
        updateCVData('awards', [...(cvData.awards || []), newAward]);
        toast.success('New award added');
        break;
      case "Volunteering":
        if (!cvData.volunteering) {
          updateCVData('volunteering', []);
        }
        const newVolunteering = {
          id: `vol-${Date.now()}`,
          year: "Present",
          heading: "Volunteer at Organization",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "volunteering",
          role: "Volunteer",
          organization: "Organization",
          location: ""
        };
        updateCVData('volunteering', [...(cvData.volunteering || []), newVolunteering]);
        toast.success('New volunteering item added');
        break;
      case "Features":
        if (!cvData.features) {
          updateCVData('features', []);
        }
        const newFeature = {
          id: `feature-${Date.now()}`,
          year: "Present",
          heading: "New Feature on Publisher",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "feature",
          title: "New Feature",
          publisher: "Publisher",
          imageUrl: null
        };
        updateCVData('features', [...(cvData.features || []), newFeature]);
        toast.success('New feature added');
        break;
      case "Education":
        if (!cvData.education) {
          updateCVData('education', []);
        }
        const newEducation = {
          id: `edu-${Date.now()}`,
          year: "Present",
          heading: "Degree at Institution",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "education",
          degree: "Degree",
          school: "Institution",
          location: "",
          imageUrl: null
        };
        updateCVData('education', [...(cvData.education || []), newEducation]);
        toast.success('New education item added');
        break;
      case "Certifications":
        if (!cvData.certifications) {
          updateCVData('certifications', []);
        }
        const newCertification = {
          id: `cert-${Date.now()}`,
          year: "Present",
          heading: "New Certification from Organization",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "certification",
          name: "New Certification",
          organization: "Organization",
          imageUrl: null
        };
        updateCVData('certifications', [...(cvData.certifications || []), newCertification]);
        toast.success('New certification added');
        break;
      case "Speaking":
        if (!cvData.speaking) {
          updateCVData('speaking', []);
        }
        const newTalk = {
          id: `speak-${Date.now()}`,
          year: "Present",
          heading: "New Talk Title",
          title: "New Talk Title",
          event: "Event Name",
          location: "City, Country",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "speaking",
          imageUrl: null
        };
        updateCVData('speaking', [...(cvData.speaking || []), newTalk]);
        toast.success('New talk added');
        break;
      case "Writing":
        if (!cvData.writing) {
          updateCVData('writing', []);
        }
        const newArticle = {
          id: `write-${Date.now()}`,
          year: "Present",
          heading: "New Article Title",
          title: "New Article Title",
          publisher: "Publication Name",
          url: null,
          collaborators: [],
          description: "",
          attachments: [],
          type: "writing",
          imageUrl: null
        };
        updateCVData('writing', [...(cvData.writing || []), newArticle]);
        toast.success('New article added');
        break;
      case "Contact":
        if (!cvData.contact) {
          updateCVData('contact', []);
        }
        const newContactItem = {
          id: `contact-${Date.now()}`,
          platform: "Platform",
          handle: "handle",
          url: "",
        };
        updateCVData('contact', [...(cvData.contact || []), newContactItem]);
        toast.success('New contact item added');
        break;
      default:
        toast.info(`Adding items to ${sectionType} isn't implemented yet.`);
        return;
    }
  };

  const sectionHasContent = (sectionName: string): boolean => {
    switch (sectionName) {
      case "Projects":
        return !!cvData.projects && cvData.projects.length > 0;
      case "Side Projects":
        return !!cvData.sideProjects && cvData.sideProjects.length > 0;
      case "Exhibitions":
        return !!cvData.exhibitions && cvData.exhibitions.length > 0;
      case "Work Experience":
        return !!cvData.workExperience && cvData.workExperience.length > 0;
      case "Volunteering":
        return !!cvData.volunteering && cvData.volunteering.length > 0;
      case "Education":
        return !!cvData.education && cvData.education.length > 0;
      case "Awards":
        return !!cvData.awards && cvData.awards.length > 0;
      case "Features":
        return !!cvData.features && cvData.features.length > 0;
      case "Certifications":
        return !!cvData.certifications && cvData.certifications.length > 0;
      case "Contact":
        return !!cvData.contact && cvData.contact.length > 0;
      case "Speaking":
        return !!cvData.speaking && cvData.speaking.length > 0;
      case "Writing":
        return !!cvData.writing && cvData.writing.length > 0;
      case "Summary":
        return !!cvData.general?.about;
      case "Teams":
        return false;
      default:
        return false;
    }
  };

  const handleDeleteSection = (sectionName: string) => {
    if (sectionHasContent(sectionName)) {
      toast.error(`Cannot delete ${sectionName} section as it contains items`);
      return;
    }
    const updatedOrder = sectionOrder.filter(section => section !== sectionName);
    const updatedGeneral = {
      ...cvData.general,
      sectionOrder: updatedOrder
    };
    updateCVData('general', updatedGeneral);
    toast.success(`${sectionName} section removed`);
  };

  const sectionComponentMap: Record<string, React.ComponentType> = {
    'Work Experience': WorkExperienceSection,
    'Projects': ProjectsSection,
    'Side Projects': SideProjectsSection,
    'Exhibitions': ExhibitionsSection,
    'Awards': AwardsSection,
    'Features': FeaturesSection,
    'Education': EducationSection,
    'Certifications': CertificationsSection,
    'Volunteering': VolunteeringSection,
    'Contact': ContactSection,
  };

  const renderSectionContent = (sectionName: string) => {
    console.log(`🔍 DEBUG renderSectionContent: Rendering section "${sectionName}"`);
  
    switch (sectionName) {
      case "Projects":
        const hasProjects = cvData.projects && cvData.projects.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Projects - hasProjects: ${hasProjects}, length: ${cvData.projects?.length}`);
        return hasProjects ? <ProjectsSection /> : (readOnly ? null : <EmptySection title="Projects" onAdd={() => handleAddFirstItem("Projects")} />);
      case "Side Projects":
        const hasSideProjects = cvData.sideProjects && cvData.sideProjects.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Side Projects - hasSideProjects: ${hasSideProjects}, length: ${cvData.sideProjects?.length}`);
        return hasSideProjects ? <SideProjectsSection /> : (readOnly ? null : <EmptySection title="Side Projects" onAdd={() => handleAddFirstItem("Side Projects")} />);
      case "Exhibitions":
        const hasExhibitions = cvData.exhibitions && cvData.exhibitions.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Exhibitions - hasExhibitions: ${hasExhibitions}, length: ${cvData.exhibitions?.length}`);
        return hasExhibitions ? <ExhibitionsSection /> : (readOnly ? null : <EmptySection title="Exhibitions" onAdd={() => handleAddFirstItem("Exhibitions")} />);
      case "Work Experience":
        const hasWorkExperience = cvData.workExperience && cvData.workExperience.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Work Experience - hasWorkExperience: ${hasWorkExperience}, length: ${cvData.workExperience?.length}`);
        return hasWorkExperience ? <WorkExperienceSection /> : (readOnly ? null : <EmptySection title="Work Experience" onAdd={() => handleAddFirstItem("Work Experience")} />);
      case "Volunteering":
        const hasVolunteering = cvData.volunteering && cvData.volunteering.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Volunteering - hasVolunteering: ${hasVolunteering}, length: ${cvData.volunteering?.length}`);
        return hasVolunteering ? <VolunteeringSection /> : (readOnly ? null : <EmptySection title="Volunteering" onAdd={() => handleAddFirstItem("Volunteering")} />);
      case "Education":
        const hasEducation = cvData.education && cvData.education.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Education - hasEducation: ${hasEducation}, length: ${cvData.education?.length}`);
        return hasEducation ? <EducationSection /> : (readOnly ? null : <EmptySection title="Education" onAdd={() => handleAddFirstItem("Education")} />);
      case "Awards":
        const hasAwards = cvData.awards && cvData.awards.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Awards - hasAwards: ${hasAwards}, length: ${cvData.awards?.length}`);
        return hasAwards ? <AwardsSection /> : (readOnly ? null : <EmptySection title="Awards" onAdd={() => handleAddFirstItem("Awards")} />);
      case "Features":
        const hasFeatures = cvData.features && cvData.features.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Features - hasFeatures: ${hasFeatures}, length: ${cvData.features?.length}`);
        return hasFeatures ? <FeaturesSection /> : (readOnly ? null : <EmptySection title="Features" onAdd={() => handleAddFirstItem("Features")} />);
      case "Certifications":
        const hasCertifications = cvData.certifications && cvData.certifications.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Certifications - hasCertifications: ${hasCertifications}, length: ${cvData.certifications?.length}`);
        return hasCertifications ? <CertificationsSection /> : (readOnly ? null : <EmptySection title="Certifications" onAdd={() => handleAddFirstItem("Certifications")} />);
      case "Contact":
        const hasContact = cvData.contact && cvData.contact.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Contact - hasContact: ${hasContact}, length: ${cvData.contact?.length}`);
        return hasContact ? <ContactSection /> : (readOnly ? null : <EmptySection title="Contact" onAdd={() => handleAddFirstItem("Contact")} />);
      case "Speaking":
        const hasSpeaking = cvData.speaking && cvData.speaking.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Speaking - hasSpeaking: ${hasSpeaking}, length: ${cvData.speaking?.length}`);
        return hasSpeaking ? <SpeakingSection /> : (readOnly ? null : <EmptySection title="Speaking" onAdd={() => handleAddFirstItem("Speaking")} />);
      case "Writing":
        const hasWriting = cvData.writing && cvData.writing.length > 0;
        console.log(`🔍 DEBUG renderSectionContent: Writing - hasWriting: ${hasWriting}, length: ${cvData.writing?.length}`);
        return hasWriting ? <WritingSection /> : (readOnly ? null : <EmptySection title="Writing" onAdd={() => handleAddFirstItem("Writing")} />);
      // case "Teams":
      //   console.log(`🔍 DEBUG renderSectionContent: Teams - always empty section`);
      //   return <EmptySection title="Teams" onAdd={() => handleAddFirstItem("Teams")} />;
      default:
        console.log(`🔍 DEBUG renderSectionContent: Default case for section "${sectionName}"`);
        return readOnly ? null : <div className="py-6 border border-dashed border-muted-foreground/50 rounded-md flex flex-col items-center justify-center text-muted-foreground">
            <p className="text-center font-medium">{sectionName}</p>
            <p className="text-sm text-center">This section is not yet implemented.</p>
          </div>;
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    setIsDragging(true);
    toast.info("Sections are collapsed for easier reordering", {
      duration: 2000,
      icon: <ListCollapse className="h-5 w-5" />
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const {
      active,
      over
    } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sectionOrder.indexOf(active.id as string);
      const newIndex = sectionOrder.indexOf(over.id as string);
      const updatedOrder = arrayMove(sectionOrder, oldIndex, newIndex);
      const updatedGeneral = {
        ...cvData.general,
        sectionOrder: updatedOrder
      };
      updateCVData('general', updatedGeneral);
      toast.success("Section order updated");
    }
    setActiveId(null);
    setIsDragging(false);
  };

  const handleAddSection = (sectionName: string, insertAt?: number) => {
    if (sectionOrder.includes(sectionName)) {
      toast.info(`${sectionName} section already exists`);
      return;
    }

    let updatedOrder;
    
    if (insertAt !== undefined) {
      updatedOrder = [...sectionOrder];
      updatedOrder.splice(insertAt, 0, sectionName);
    } else {
      updatedOrder = [...sectionOrder, sectionName];
    }

    const updatedGeneral = {
      ...cvData.general,
      sectionOrder: updatedOrder
    };
    
    updateCVData('general', updatedGeneral);
    toast.success(`${sectionName} section added`);
  };

  return (
    <ReadOnlyContext.Provider value={readOnly}>
      <CVDataOverrideContext.Provider value={externalCvData}>
        <div className="cv-container">
          <ProfileHeader />
          
          {!readOnly && (
            <div className="transition-all duration-300 ease-in-out">
              {isDragging && <div className="flex items-center justify-between bg-muted p-3 rounded-md mb-6 shadow-sm animate-fade-in">
                  <div className="flex items-center gap-2">
                    <ListCollapse className="h-5 w-5 text-primary" />
                    <p className="text-sm font-medium">Reordering Mode: Sections collapsed for easier drag and drop</p>
                  </div>
                  
                  <Button variant="outline" size="sm" onClick={() => setIsDragging(false)} className="text-xs">
                    Cancel
                  </Button>
                </div>}
            </div>
          )}
          
          <TooltipProvider>
            {readOnly ? (
              // Read-only view - no drag and drop, no section adders
              <div className="space-y-12">
                {sectionOrder.map((sectionName) => {
                  const content = renderSectionContent(sectionName);
                  // Only render sections that have content in read-only mode
                  return content ? <div key={sectionName}>{content}</div> : null;
                })}
              </div>
            ) : (
              // Editable view - with drag and drop
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd} modifiers={[restrictToVerticalAxis]}>
                <SortableContext items={sectionOrder} strategy={verticalListSortingStrategy}>
                  <div className="relative space-y-0">
                    <SectionAdder 
                      onAddSection={handleAddSection} 
                      existingSections={sectionOrder} 
                      insertIndex={0}
                    />
                    
                    {sectionOrder.map((sectionName, index) => {
                      const hasContent = sectionHasContent(sectionName);
                      return <div key={sectionName} className="group">
                          <SortableSection 
                            id={sectionName} 
                            activeId={activeId} 
                            hasContent={hasContent} 
                            onDelete={!hasContent ? () => handleDeleteSection(sectionName as keyof CVData) : undefined} 
                            isDragging={isDragging} 
                            sectionTitle={sectionName}
                          >
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="opacity-0 w-0 h-0 overflow-hidden">
                                  {/* Hidden trigger */}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="left">
                                <p>Drag to reorder sections</p>
                              </TooltipContent>
                            </Tooltip>
                            
                            {renderSectionContent(sectionName)}
                          </SortableSection>
                          
                          <SectionAdder 
                            onAddSection={handleAddSection} 
                            existingSections={sectionOrder} 
                            insertIndex={index + 1}
                          />
                        </div>;
                    })}
                  </div>
                </SortableContext>
                
                <DragOverlay adjustScale={false}>
                  {activeId ? <div className="p-3 bg-background border border-primary rounded shadow-lg min-w-64 transition-all duration-200 animate-fade-in">
                      <div className="flex items-center gap-2">
                        <Heading className="h-5 w-5 text-primary" />
                        <div className="font-medium">{activeId}</div>
                      </div>
                    </div> : null}
                </DragOverlay>
              </DndContext>
            )}
          </TooltipProvider>
        </div>
      </CVDataOverrideContext.Provider>
    </ReadOnlyContext.Provider>
  );
};

export default CVView;
