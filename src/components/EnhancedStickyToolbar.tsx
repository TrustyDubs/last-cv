
import { useState } from 'react';
import { Plus, ChevronDown, ArrowLeft, Search, FileText, Briefcase, GraduationCap, Award } from 'lucide-react';
import { useCV } from '@/context/CVContext';
import { toast } from 'sonner';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { SearchToolbar } from '@/components/ui/toolbar-expandable';
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from '@/components/ui/tooltip';

export const EnhancedStickyToolbar = () => {
  const { cvData, updateCVData } = useCV();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isAddMode, setIsAddMode] = useState(false);

  const handleAddItem = (sectionType: string) => {
    // Check if the section is in the sectionOrder, add it if not
    if (cvData && cvData.general && cvData.general.sectionOrder) {
      const sectionOrder = [...cvData.general.sectionOrder];
      
      if (!sectionOrder.includes(sectionType)) {
        sectionOrder.push(sectionType);
        const updatedGeneral = {
          ...cvData.general,
          sectionOrder: sectionOrder
        };
        updateCVData('general', updatedGeneral);
        toast.success(`Added ${sectionType} section to your CV`);
      }
    }

    switch (sectionType) {
      case "Work Experience":
        if (!cvData.workExperience) {
          updateCVData('workExperience', []);
        }
        const newWorkItem = {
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
          location: ""
        };
        updateCVData('workExperience', [...(cvData.workExperience || []), newWorkItem]);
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
          presenter: "Organization"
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
          title: "Volunteer",
          organization: "Organization",
          location: ""
        };
        updateCVData('volunteering', [...(cvData.volunteering || []), newVolunteering]);
        toast.success('New volunteering item added');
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
          location: ""
        };
        updateCVData('education', [...(cvData.education || []), newEducation]);
        toast.success('New education item added');
        break;
      default:
        toast.info(`Adding items to ${sectionType} is not yet implemented`);
    }
  };

  const handleSearch = (value: string) => {
    if (!value.trim()) return;
    toast.info(`Searching for: ${value}`);
    // Implement search logic here
  };

  // Define the sections that have icon buttons (reduced to 4)
  const quickAccessSections = ["Work Experience", "Projects", "Education", "Awards"];

  const remainingSections = () => {
    const allSections = [
      "Projects", "Side Projects", "Work Experience", "Education", 
      "Volunteering", "Awards", "Exhibitions", "Certifications", 
      "Features", "Contact"
    ];
    
    // Filter out sections that already have icon buttons
    return allSections.filter(section => !quickAccessSections.includes(section));
  };

  const handleDropdownOpenChange = (open: boolean) => {
    setDropdownOpen(open);
  };

  const handleAddModeChange = (mode: boolean) => {
    setIsAddMode(mode);
  };

  // Quick access buttons for add mode with tooltips
  const quickAddButtons = (
    <div className="flex items-center gap-2 w-full animate-fade-in">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9" 
              onClick={() => handleAddItem("Work Experience")}
            >
              <Briefcase className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Add Work Experience</p>
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9" 
              onClick={() => handleAddItem("Projects")}
            >
              <FileText className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Add Project</p>
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9" 
              onClick={() => handleAddItem("Education")}
            >
              <GraduationCap className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Add Education</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9" 
              onClick={() => handleAddItem("Awards")}
            >
              <Award className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Add Award</p>
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenu open={dropdownOpen} onOpenChange={handleDropdownOpenChange}>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="h-9 w-9"
                >
                  <ChevronDown className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="end" 
                className="w-56 z-[60]"
                onClick={(e) => e.stopPropagation()}
              >
                {remainingSections().map((section, index) => (
                  <DropdownMenuItem
                    key={index}
                    onClick={() => handleAddItem(section)}
                    className="cursor-pointer"
                  >
                    {section}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </TooltipTrigger>
          <TooltipContent>
            <p>More Sections</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
  
  return (
    <SearchToolbar
      placeholder="Search or add section..."
      onSearch={handleSearch}
      leftIcon={<Plus className="h-5 w-5" />}
      searchIcon={<Search className="h-5 w-5" />}
      backIcon={<ArrowLeft className="h-5 w-5" />}
      addMode={isAddMode}
      onAddModeChange={handleAddModeChange}
      addModeContent={quickAddButtons}
    />
  );
};
