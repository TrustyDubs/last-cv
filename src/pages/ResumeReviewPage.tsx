import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCV } from '@/context/CVContext';
import { CVData } from '@/types/cv';
import { v4 as uuidv4 } from 'uuid';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';

import { Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle, XCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import DroppableColumn from '@/components/DroppableColumn';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

// Define a type for the items that will be dragged, ensuring they have a unique id.
export type DraggableItem = { id: string; [key: string]: any };

// Define the structure for the categorized items state.
export type CategorizedItems = { [key: string]: DraggableItem[] };

const ResumeReviewPage = () => {
  const navigate = useNavigate();
  const { parsedData, confirmResumeData, setParsedData, originalDocument } = useCV();
  const [categorizedItems, setCategorizedItems] = useState<CategorizedItems>({});
  const [view, setView] = useState('pdf'); // 'pdf', 'json', 'tagger'
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageInputValue, setPageInputValue] = useState('1');
  const [pdfScale, setPdfScale] = useState(1);
  const [pendingScale, setPendingScale] = useState<number | null>(null);
  const [pdfKey, setPdfKey] = useState(0); // Force re-render key
  const containerRef = useRef<HTMLDivElement>(null);

  const availableSections: string[] = [
    'Name',
    'Role',
    'Location', 
    'Bio',
    'Work Experience',
    'Education',
    'Projects',
    'Skills',
    'Side Projects',
    'Exhibitions',
    'Speaking',
    'Writing',
    'Awards',
    'Features',
    'Certifications',
    'Volunteering',
  ];

  // Map camelCase keys from parser to Title Case keys for UI
  const keyMapping: { [key: string]: string } = {
    workExperience: 'Work Experience',
    education: 'Education',
    projects: 'Projects',
    skills: 'Skills',
    sideProjects: 'Side Projects',
    exhibitions: 'Exhibitions',
    speaking: 'Speaking',
    writing: 'Writing',
  };

  // Reverse mapping from display names to camelCase keys
  const reverseKeyMapping: { [key: string]: string } = {
    'Work Experience': 'workExperience',
    'Education': 'education',
    'Projects': 'projects',
    'Skills': 'skills',
    'Side Projects': 'sideProjects',
    'Exhibitions': 'exhibitions',
    'Speaking': 'speaking',
    'Writing': 'writing',
    'Awards': 'awards',
    'Features': 'features',
    'Certifications': 'certifications',
    'Volunteering': 'volunteering',
  };

  // Initialize the state with parsed data, pre-filling sections.
  useEffect(() => {
    if (!parsedData) {
      navigate('/');
      return;
    }
    
    console.log('🔍 DEBUG ResumeReviewPage: Processing parsedData:', parsedData);
    console.log('🔍 DEBUG ResumeReviewPage: parsedData.general:', parsedData.general);

    const initialState: CategorizedItems = { Uncategorized: [] };
    availableSections.forEach(section => {
      initialState[section] = [];
    });

    // Add profile fields as draggable items in their respective columns
    if (parsedData.general) {
      // Name field
      if (parsedData.general.displayName) {
        initialState['Name'].push({
          id: uuidv4(),
          type: 'profile-field',
          field: 'displayName',
          value: parsedData.general.displayName,
          label: 'Full Name'
        });
      }
      
      // Role field
      if (parsedData.general.profession) {
        initialState['Role'].push({
          id: uuidv4(),
          type: 'profile-field',
          field: 'profession',
          value: parsedData.general.profession,
          label: 'Job Title/Profession'
        });
      }
      
      // Location field
      if (parsedData.general.location) {
        initialState['Location'].push({
          id: uuidv4(),
          type: 'profile-field',
          field: 'location',
          value: parsedData.general.location,
          label: 'Location'
        });
      }
      
      // Bio field
      if (parsedData.general.byline) {
        initialState['Bio'].push({
          id: uuidv4(),
          type: 'profile-field',
          field: 'byline',
          value: parsedData.general.byline,
          label: 'Professional Summary/Bio'
        });
      }
    }

    Object.entries(parsedData).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        const section = keyMapping[key] || 'Uncategorized';
        initialState[section] = value.map(item => ({ ...item, id: uuidv4() }));
      }
    });

    setCategorizedItems(initialState);
  }, [parsedData, navigate]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Calculate optimal PDF scale based on container dimensions
  const calculateScale = useCallback(() => {
    if (!containerRef.current) return;
    
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    
    // Account for padding (32px each side = 64px total)
    const availableWidth = rect.width - 64;
    const availableHeight = rect.height - 64;
    
    // Standard PDF page dimensions (8.5x11 inches = 612x792 points at 72 DPI)
    const pdfWidth = 612;
    const pdfHeight = 792;
    
    // Calculate scale factors for both dimensions
    const scaleX = availableWidth / pdfWidth;
    const scaleY = availableHeight / pdfHeight;
    
    // Use the smaller scale to ensure the PDF fits completely
    // Also ensure minimum scale of 0.1 and maximum of 3 for usability
    const optimalScale = Math.max(0.1, Math.min(scaleX, scaleY, 3));
    
    console.log('🔍 PDF Scale Debug:', {
      containerWidth: rect.width,
      containerHeight: rect.height,
      availableWidth,
      availableHeight,
      scaleX,
      scaleY,
      optimalScale,
      currentScale: pdfScale
    });
    
    // Only update if scale actually changed significantly
    if (Math.abs(optimalScale - pdfScale) > 0.01) {
      console.log('📐 Pending PDF scale update from', pdfScale, 'to', optimalScale);
      setPendingScale(optimalScale);
    }
  }, [pdfScale]);

  // Handle pending scale updates with debouncing
  useEffect(() => {
    if (pendingScale === null) return;
    
    const timeoutId = setTimeout(() => {
      console.log('📐 Applying PDF scale update from', pdfScale, 'to', pendingScale);
      setPdfScale(pendingScale);
      setPdfKey(prev => prev + 1); // Force re-render
      setPendingScale(null); // Clear pending
    }, 50); // Shorter debounce
    
    return () => clearTimeout(timeoutId);
  }, [pendingScale, pdfScale]);

  // Set up ResizeObserver to handle container size changes
  useEffect(() => {
    if (!containerRef.current) return;
    
    const resizeObserver = new ResizeObserver((entries) => {
      console.log('📏 ResizeObserver triggered:', entries[0]?.contentRect);
      // Use requestAnimationFrame to ensure DOM has updated
      requestAnimationFrame(() => {
        calculateScale();
      });
    });
    
    resizeObserver.observe(containerRef.current);
    
    // Initial calculation
    setTimeout(() => calculateScale(), 100);
    
    // Also listen for window resize events as backup
    const handleWindowResize = () => {
      console.log('🪟 Window resize event triggered');
      requestAnimationFrame(() => {
        calculateScale();
      });
    };
    
    // Listen for visibility change (when moving between monitors)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('👁️ Visibility change detected');
        setTimeout(() => calculateScale(), 50);
      }
    };
    
    // Listen for focus events (when window regains focus after monitor change)
    const handleFocus = () => {
      console.log('🎯 Window focus event');
      setTimeout(() => calculateScale(), 50);
    };
    
    window.addEventListener('resize', handleWindowResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleWindowResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [calculateScale]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      return;
    }

    const { id } = active;
    const { id: overId } = over;

    const activeContainerKey = findContainer(id as string);
    const overContainerKey = findContainer(overId as string);

    if (!activeContainerKey || !overContainerKey) {
      return;
    }

    setCategorizedItems((prev) => {
      const activeContainerItems = prev[activeContainerKey];
      const overContainerItems = prev[overContainerKey];

      const activeIndex = activeContainerItems.findIndex((item) => item.id === id);
      let overIndex = overContainerItems.findIndex((item) => item.id === overId);

      // If dropping on a container, not an item, add to the end
      if (overId in prev) {
        overIndex = overContainerItems.length;
      }

      let newItems = { ...prev };
      if (activeContainerKey === overContainerKey) {
        // Reordering within the same column
        if (activeIndex !== overIndex) {
          newItems[overContainerKey] = arrayMove(overContainerItems, activeIndex, overIndex);
        }
      } else {
        // Moving to a different column
        const [movedItem] = newItems[activeContainerKey].splice(activeIndex, 1);
        newItems[overContainerKey].splice(overIndex, 0, movedItem);
      }

      return newItems;
    });
  };

  const findContainer = (id: string) => {
    if (id in categorizedItems) {
      return id;
    }
    return Object.keys(categorizedItems).find(key => categorizedItems[key].find(item => item.id === id));
  };

  const handleCancel = () => {
    setParsedData(null);
    navigate('/');
  };

  const handleConfirm = () => {
    if (!parsedData) return;

    console.log('🔍 DEBUG: handleConfirm called');
    console.log('🔍 DEBUG: parsedData:', parsedData);
    console.log('🔍 DEBUG: categorizedItems:', categorizedItems);

    // Start with the original general data
    const updatedGeneral = { ...parsedData.general };
    
    // Update general data with any changes from profile field columns
    const profileFieldSections = ['Name', 'Role', 'Location', 'Bio'];
    profileFieldSections.forEach(section => {
      const sectionItems = categorizedItems[section] || [];
      if (sectionItems.length > 0) {
        const item = sectionItems[0]; // Take the first item
        if (item.type === 'profile-field') {
          switch (item.field) {
            case 'displayName':
              updatedGeneral.displayName = item.value;
              break;
            case 'profession':
              updatedGeneral.profession = item.value;
              break;
            case 'location':
              updatedGeneral.location = item.value;
              break;
            case 'byline':
              updatedGeneral.about = item.value;
              break;
          }
        }
      }
    });

    const newCvData: Partial<CVData> = {
      general: updatedGeneral,
    };

    console.log('🔍 DEBUG: Updated general data:', updatedGeneral);

    // Process only the regular CV sections (not profile field columns)
    const regularSections = availableSections.filter(section => 
      !['Name', 'Role', 'Location', 'Bio'].includes(section)
    );
    
    regularSections.forEach(section => {
      const sectionItems = categorizedItems[section] || [];
      const camelCaseKey = reverseKeyMapping[section] || section;
      console.log(`🔍 DEBUG: Processing section "${section}" -> "${camelCaseKey}" with ${sectionItems.length} items:`, sectionItems);
      // @ts-ignore - Dynamically building the object
      newCvData[camelCaseKey] = sectionItems; // Keep the full items including IDs
    });

    console.log('🔍 DEBUG: Final newCvData before confirmResumeData:', newCvData);
    confirmResumeData(newCvData as CVData);
    console.log('🔍 DEBUG: Navigating to /local-profile');
    navigate('/local-profile');
  };

  if (!parsedData) {
    return null; // Or a loading spinner
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 bg-background/80 backdrop-blur-sm border-b z-10">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <h1 className="text-xl font-bold">Review & Categorize Your Resume</h1>
          <div className="flex items-center gap-8">
            <ToggleGroup type="single" value={view} onValueChange={(value) => value && setView(value)} size="sm">
              <ToggleGroupItem value="pdf">PDF</ToggleGroupItem>
              <ToggleGroupItem value="json">JSON</ToggleGroupItem>
              <ToggleGroupItem value="tagger">Tagger</ToggleGroupItem>
            </ToggleGroup>
            <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={handleCancel}>
                <XCircle size={18} className="mr-2" />
                Cancel
                </Button>
                <Button size="sm" onClick={handleConfirm}>
                <CheckCircle size={18} className="mr-2" />
                Create Profile
                </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
        {view === 'tagger' && (
          <div className="flex-1 overflow-x-auto">
            <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
              <div className="flex gap-4 items-start">
                <DroppableColumn id="Uncategorized" title="Uncategorized" items={categorizedItems.Uncategorized || []} />
                <div className="flex-shrink-0 w-px bg-border self-stretch"></div>
                {availableSections.map(section => (
                  <DroppableColumn key={section} id={section} title={section} items={categorizedItems[section] || []} />
                ))}
              </div>
            </DndContext>
          </div>
        )}
        {view === 'pdf' && originalDocument && (
          <div className="flex-1 flex flex-col">
            {/* PDF Navigation Controls */}
            <div className="flex items-center justify-center gap-4 mb-4 p-4 bg-background rounded-lg">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCurrentPage(1);
                  setPageInputValue('1');
                }}
                disabled={currentPage <= 1}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const newPage = Math.max(1, currentPage - 1);
                  setCurrentPage(newPage);
                  setPageInputValue(newPage.toString());
                }}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Page</span>
                <Input
                  type="number"
                  min="1"
                  max={totalPages}
                  value={pageInputValue}
                  onChange={(e) => setPageInputValue(e.target.value)}
                  onBlur={() => {
                    const pageNum = parseInt(pageInputValue);
                    if (pageNum >= 1 && pageNum <= totalPages) {
                      setCurrentPage(pageNum);
                    } else {
                      setPageInputValue(currentPage.toString());
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const pageNum = parseInt(pageInputValue);
                      if (pageNum >= 1 && pageNum <= totalPages) {
                        setCurrentPage(pageNum);
                      } else {
                        setPageInputValue(currentPage.toString());
                      }
                    }
                  }}
                  className="w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="text-sm text-muted-foreground">of {totalPages}</span>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const newPage = Math.min(totalPages, currentPage + 1);
                  setCurrentPage(newPage);
                  setPageInputValue(newPage.toString());
                }}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCurrentPage(totalPages);
                  setPageInputValue(totalPages.toString());
                }}
                disabled={currentPage >= totalPages}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
            
            {/* PDF Viewer */}
            <div 
              ref={containerRef}
              className="flex-1 flex items-center justify-center bg-gray-900/50 rounded-lg p-8 h-full overflow-hidden"
              style={{ minHeight: '400px' }}
            >
              <div className="flex items-center justify-center" style={{ maxWidth: '100%', maxHeight: '100%' }}>
                <Document 
                  key={`pdf-document-${pdfKey}`}
                  file={originalDocument}
                  onLoadSuccess={({ numPages }) => {
                    setTotalPages(numPages);
                    if (currentPage > numPages) {
                      setCurrentPage(1);
                      setPageInputValue('1');
                    }
                  }}
                >
                  <Page 
                    key={`pdf-page-${currentPage}-${pdfKey}`}
                    pageNumber={currentPage} 
                    renderTextLayer={false}
                    className="shadow-lg"
                    scale={pdfScale}
                    renderMode="canvas"
                    canvasBackground="white"
                  />
                </Document>
              </div>
            </div>
          </div>
        )}
        {view === 'json' && (
          <div className="flex-1 overflow-y-auto bg-gray-900/50 rounded-lg p-4">
            <pre className="text-sm whitespace-pre-wrap break-words">
              <code>{JSON.stringify(parsedData, null, 2)}</code>
            </pre>
          </div>
        )}
      </main>
    </div>
  );
};

export default ResumeReviewPage;
