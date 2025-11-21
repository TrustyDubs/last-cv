import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useCV } from '@/context/CVContext';
import { Upload, FileText, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AIProviderSelector } from '@/components/AIProviderSelector';
import Footer from '@/components/Footer';
import { processCVData } from '@/lib/cvDataProcessor'; 
import { Auth } from '@/components/Auth';
import { UserMenu } from '@/components/UserMenu';
import { BLANK_TEMPLATE } from '@/components/SectionTemplates';

const ACCEPTED_FILE_TYPES = [
  'application/json',
  'application/pdf',
  '.json',
  '.pdf',
];

const ACCEPTED_FILE_DESC = 'Joju (JSON), read.cv, LinkedIn, or Indeed';

const Index = () => {
  // Force dark mode for the landing page
  useEffect(() => {
    document.documentElement.classList.add('dark');
    // Cleanup function to remove the dark class when component unmounts
    return () => {
      // Only remove dark class if user's preference is not dark
      const isDarkPreferred = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme !== 'dark' && (savedTheme !== 'system' || !isDarkPreferred)) {
        document.documentElement.classList.remove('dark');
      }
    };
  }, []);

  const { setCVData, handleResumeUpload, isParsing } = useCV();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  //--- Didn't want to have this causing redirects for now, so that we could hop back to the home page to view it or load different data ---//
  // useEffect(() => {
  //   // If data is already loaded, redirect to profile page
  //   if (cvData) {
  //     navigate('/profile');
  //   }
  // }, [cvData, navigate]);

  // Handle file upload
  const handleFile = async (file: File) => {
    setError(null);
    // Accept JSON or PDF
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (
      file.type === 'application/json' ||
      ext === 'json' ||
      file.type === 'application/pdf' ||
      ext === 'pdf'
    ) {
      if (ext === 'json' || file.type === 'application/json') {
        // Read as JSON
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const json = JSON.parse(e.target?.result as string);
            const processed = processCVData(json);
            
            // Add metadata to track JSON import
            const profileWithMetadata = {
              ...processed,
              general: {
                ...processed.general,
                metadata: {
                  sourceType: 'json-imported' as const,
                  createdAt: new Date().toISOString()
                }
              }
            };
            
            setCVData(profileWithMetadata);
            navigate('/local-profile');
          } catch {
            setError('Invalid JSON format. Please check your file.');
          }
        };
        reader.readAsText(file);
      } else if (ext === 'pdf' || file.type === 'application/pdf') {
        // For PDF, trigger the resume upload workflow. Navigation now happens inside this function.
        await handleResumeUpload(file, navigate);
      }
    } else {
      setError('Unsupported file type. Please upload a valid JSON or PDF.');
    }
  };

  // Drag and drop handlers
  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(true);
  };

  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
  };

  const onClickUpload = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
      e.target.value = '';
    }
  };

  const onDownloadTemplate = () => {
    const blob = new Blob([JSON.stringify(BLANK_TEMPLATE, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'joju-template.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-between bg-black text-white overflow-hidden">
      {/* Background isometric room image */}
      <img
        src="/Background_Image_Pattern.png"
        alt="Abstract background pattern"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full object-cover pointer-events-none select-none opacity-20"
        style={{ zIndex: 0 }}
      />
  
      {/* Header */}
      <header className="relative z-10 flex justify-between items-center w-full px-6 py-4">
        <div className="sm:hidden">
        </div>
        <div className="ml-auto">
          <UserMenu />
        </div>
      </header>
  
      {/* Main content */}
      <div className="relative z-10 flex flex-grow flex-col items-center justify-center w-full max-w-xl mx-auto mt-0">
        <img src="/Joju_LogoType_Neon_Simple_White_NoPadding.png" alt="Joju CV" className="mx-auto w-[500px] max-w-full" />
        <p className="text-lg font-normal text-white/70 text-center max-w-md -mt-8">Manage your personal accomplishments<br />all in one place</p>
  
        {/* Drag & Drop Uploader */}
        <div
          className={`relative flex flex-col items-center justify-center w-[420px] h-[420px] rounded-full border-2 border-white/20 ${
            dragActive ? 'bg-white/10 backdrop-blur-xl' : 'bg-black/30 backdrop-blur-md'
          } shadow-xl my-8 transition-colors duration-200 cursor-pointer`}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={onClickUpload}
          tabIndex={0}
          role="button"
          aria-label="Upload CV file"
        >
          {/* Loading Spinner */}
          {isParsing && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-full z-20">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white"></div>
            </div>
          )}
  
          {/* Animated inner circle */}
          <div
            className={
              `absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
              transition-all duration-300 pointer-events-none
              ${
                dragActive
                  ? 'w-[420px] h-[420px] border-2 border-white border-solid opacity-100 scale-100'
                  : 'w-[380px] h-[380px] border-4 border-white/40 border-dashed opacity-80 scale-100'
              }
              rounded-full z-10`
            }
            aria-hidden="true"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json,.pdf,application/pdf"
            onChange={onFileChange}
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center text-center select-none">
            <div className="mb-4">
              {/* <img src="/Joju_Logo_Neon_Overlapped_White.png" alt="Joju Logo" className="w-16 h-16 mx-auto opacity-70" /> */}
            </div>
            <p className="font-normal text-lg my-2">
              Drop an export or <span className="underline underline-offset-2 font-extrabold">click to browse</span>
            </p>
            <p className="text-sm text-white/60 mb-4">{ACCEPTED_FILE_DESC}</p>
          </div>
          {error && <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-red-400 font-medium">{error}</div>}
        </div>
  
        {/* Start from Scratch Button */}
        <Button
          variant="outline"
          className="rounded-full w-96 py-2 text-sm text-white/80 font-normal my-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border-white/20"
          onClick={() => {
            setCVData(BLANK_TEMPLATE);
            navigate('/local-profile');
          }}
        >
          START FROM SCRATCH
        </Button>
  
        {/* Download JSON Template Button */}
        <button
          type="button"
          className="mt-4 text-xs text-white/60 hover:text-white transition-colors"
          onClick={onDownloadTemplate}
        >
          Download JSON Template
        </button>
      </div>
  
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Index;
