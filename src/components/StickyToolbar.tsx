import { useState, useEffect, useRef } from 'react';
import { Plus, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCV } from '@/context/CVContext';
import { toast } from 'sonner';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

type Section = {
  name: string;
  lastModified: Date;
};

export const StickyToolbar = () => {
  const [expanded, setExpanded] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [recentSections, setRecentSections] = useState<Section[]>([]);
  const { cvData, updateCVData } = useCV();
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Set up initial recent sections based on data
    if (cvData) {
      const sections: Section[] = [];
      
      // Add sections that have content
      if (cvData.projects && cvData.projects.length > 0) {
        sections.push({ name: "Projects", lastModified: new Date() });
      }
      
      if (cvData.workExperience && cvData.workExperience.length > 0) {
        sections.push({ name: "Work Experience", lastModified: new Date() });
      }
      
      if (cvData.education && cvData.education.length > 0) {
        sections.push({ name: "Education", lastModified: new Date() });
      }
      
      // Fallback options if we don't have 3 sections yet
      const additionalOptions = ["Side Projects", "Awards", "Volunteering"];
      
      for (const option of additionalOptions) {
        if (sections.length < 3) {
          sections.push({ name: option, lastModified: new Date() });
        }
      }
      
      setRecentSections(sections.slice(0, 3));
    }
  }, [cvData]);

  const handleAddItem = (sectionType: string) => {
    const newItem = {
      id: `${sectionType.toLowerCase().replace(' ', '-')}-${Date.now()}`,
      year: "Present",
      heading: "",
      url: null,
      collaborators: [],
      description: "",
      attachments: [],
      type: "",
      title: "",
      company: "",
      location: "",
      presenter: "",
      venue: "",
      publisher: "",
      imageUrl: null,
    };

    switch (sectionType) {
      case "Work Experience":
        if (!cvData.workExperience) {
          updateCVData('workExperience', []);
        }
        newItem.type = "workExperience";
        newItem.title = "New Position";
        newItem.company = "Company";
        newItem.location = "";
        updateCVData('workExperience', [...(cvData.workExperience || []), newItem]);
        toast.success('New work experience added');
        break;
      case "Projects":
        if (!cvData.projects) {
          updateCVData('projects', []);
        }
        newItem.type = "project";
        newItem.title = "New Project";
        newItem.company = "";
        updateCVData('projects', [...(cvData.projects || []), newItem]);
        toast.success('New project added');
        break;
      case "Side Projects":
        if (!cvData.sideProjects) {
          updateCVData('sideProjects', []);
        }
        newItem.type = "sideProject";
        newItem.title = "New Side Project";
        newItem.company = "";
        updateCVData('sideProjects', [...(cvData.sideProjects || []), newItem]);
        toast.success('New side project added');
        break;
      case "Awards":
        if (!cvData.awards) {
          updateCVData('awards', []);
        }
        newItem = {
          id: `award-${Date.now()}`,
          year: 'Present',
          heading: 'New Award from Organization',
          url: null,
          collaborators: [],
          description: '',
          attachments: [],
          type: 'award',
          title: 'New Award',
          presenter: 'Organization',
          imageUrl: null,
        };
        updateCVData('awards', [...(cvData.awards || []), newItem]);
        toast.success('New award added');
        break;
      case "Volunteering":
        if (!cvData.volunteering) {
          updateCVData('volunteering', []);
        }
        newItem.type = "volunteering";
        newItem.title = "Volunteer";
        newItem.organization = "Organization";
        newItem.location = "";
        updateCVData('volunteering', [...(cvData.volunteering || []), newItem]);
        toast.success('New volunteering item added');
        break;
      case "Education":
        if (!cvData.education) {
          updateCVData('education', []);
        }
        newItem = {
          id: `edu-${Date.now()}`,
          year: 'Present',
          heading: 'Degree at Institution',
          url: null,
          collaborators: [],
          description: '',
          attachments: [],
          type: 'education',
          degree: 'Degree',
          school: 'Institution',
          location: '',
          imageUrl: null,
        };
        updateCVData('education', [...(cvData.education || []), newItem]);
        toast.success('New education item added');
        break;
      case "Features":
        if (!cvData.features) {
          updateCVData('features', []);
        }
        newItem = {
          id: `feature-${Date.now()}`,
          year: 'Present',
          heading: 'New Feature on Publisher',
          url: null,
          collaborators: [],
          description: '',
          attachments: [],
          type: 'feature',
          title: 'New Feature',
          publisher: 'Publisher',
          imageUrl: null,
        };
        updateCVData('features', [...(cvData.features || []), newItem]);
        toast.success('New feature added');
        break;
      case "Exhibitions":
        if (!cvData.exhibitions) {
          updateCVData('exhibitions', []);
        }
        newItem.type = "exhibition";
        newItem.title = "New Exhibition";
        newItem.venue = "Venue";
        newItem.location = "";
        newItem.imageUrl = null;
        updateCVData('exhibitions', [...(cvData.exhibitions || []), newItem]);
        toast.success('New exhibition added');
        break;
      case 'Certifications':
        newItem = {
          id: `cert-${Date.now()}`,
          year: 'Present',
          heading: 'New Certification from Organization',
          url: null,
          collaborators: [],
          description: '',
          attachments: [],
          type: 'certification',
          name: 'New Certification',
          organization: 'Organization',
          imageUrl: null,
        };
        break;
      case 'Speaking':
        newItem = {
          id: `speak-${Date.now()}`,
          year: 'Present',
          heading: 'New Talk Title',
          title: 'New Talk Title',
          event: 'Event Name',
          location: 'City, Country',
          url: null,
          collaborators: [],
          description: '',
          attachments: [],
          type: 'speaking',
          imageUrl: null,
        };
        break;
      case 'Writing':
        newItem = {
          id: `write-${Date.now()}`,
          year: 'Present',
          heading: 'New Article Title',
          title: 'New Article Title',
          publisher: 'Publication Name',
          url: null,
          collaborators: [],
          description: '',
          attachments: [],
          type: 'writing',
          imageUrl: null,
        };
        break;
      default:
        toast.info(`Adding items to ${sectionType} is not yet implemented`);
        return;
    }

    if (!cvData[sectionType.toLowerCase()]) {
      updateCVData(sectionType.toLowerCase(), []);
    }
    updateCVData(sectionType.toLowerCase(), [...(cvData[sectionType.toLowerCase()] || []), newItem]);

    // Update the recent sections
    const now = new Date();
    const existingIndex = recentSections.findIndex(s => s.name === sectionType);
    
    if (existingIndex !== -1) {
      // Update existing entry
      const updatedSections = [...recentSections];
      updatedSections[existingIndex] = { ...updatedSections[existingIndex], lastModified: now };
      setRecentSections(updatedSections);
    } else {
      // Add new entry to recent sections
      const updatedSections = [
        { name: sectionType, lastModified: now },
        ...recentSections.slice(0, 2)
      ];
      setRecentSections(updatedSections);
    }
  };

  const remainingSections = () => {
    const allSections = [
      "Projects", "Side Projects", "Work Experience", "Education", 
      "Volunteering", "Awards", "Exhibitions", "Certifications", 
      "Features", "Contact", "Speaking", "Writing"
    ];
    
    const recentNames = recentSections.map(s => s.name);
    return allSections.filter(section => !recentNames.includes(section));
  };

  const handleMouseEnter = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
    }
    setExpanded(true);
  };

  const handleMouseLeave = () => {
    if (!dropdownOpen) {
      hoverTimerRef.current = setTimeout(() => {
        setExpanded(false);
      }, 500); // 500ms delay before collapsing
    }
  };

  const handleDropdownOpenChange = (open: boolean) => {
    setDropdownOpen(open);
    
    if (!open) {
      handleMouseLeave();
    }
  };

  return (
    <div 
      className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 
                 ${expanded ? 'w-auto min-w-80' : 'w-48'} 
                 h-${expanded ? 'auto' : '12'} 
                 bg-background/80 backdrop-blur-md border border-border/50 rounded-full 
                 transition-all duration-700 ease-in-out overflow-hidden
                 tron:border-primary/30 tron:bg-background/60 tron:backdrop-blur-lg
                 shadow-md hover:shadow-lg group
                 py-3 px-4 hover:cursor-pointer`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className={`transition-all duration-700 ${expanded ? 'opacity-100 scale-100' : 'opacity-0 scale-95 absolute'}`}>
        {expanded && (
          <div className="p-2 animate-fade-in">
            <div className="flex items-center justify-center space-x-2 p-1">
              {recentSections.map((section, index) => (
                <Button 
                  key={index} 
                  size="sm" 
                  className="rounded-full transform transition-all duration-300 ease-in hover:scale-105"
                  onClick={() => handleAddItem(section.name)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  <span className="text-xs sm:text-sm">{section.name}</span>
                </Button>
              ))}
              
              <DropdownMenu onOpenChange={handleDropdownOpenChange}>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="rounded-full">
                    <Plus className="h-4 w-4 mr-1" />
                    <span className="sr-only sm:not-sr-only sm:text-xs sm:inline">More</span>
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
            </div>
          </div>
        )}
      </div>

      <div className={`w-full h-full flex items-center justify-center transition-all duration-700 ${expanded ? 'opacity-0' : 'opacity-100'}`}>
        <div className="w-32 h-3 bg-primary/20 rounded-full group-hover:bg-primary/40 transition-colors duration-300 ease-in" />
      </div>
    </div>
  );
};
