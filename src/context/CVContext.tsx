import React, { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';
import { CVData } from '@/types/cv';
import { pdfjs as pdfjsLib } from '@/lib/pdf';
import { processCVData } from '@/lib/cvDataProcessor';
import { 
  getCurrentUserProfile, 
  updateProfileData, 
  createProfile
} from '@/services/profileService';
import { useAuth } from './AuthContext';

interface CVContextType {
  cvData: CVData | null;
  setCVData: (data: CVData) => void;
  updateCVData: <K extends keyof CVData>(section: K, data: CVData[K]) => void;
  loading: boolean;
  // Resume upload workflow state
  isParsing: boolean;
  parsedData: CVData | null;
  setParsedData: (data: CVData | null) => void;
  originalDocument: File | null;
  handleResumeUpload: (file: File, navigate: (path: string) => void, provider?: 'openai' | 'huggingface' | 'gemini') => Promise<void>;
  confirmResumeData: (data: CVData) => void;
  clearResumeData: () => void;
  // Supabase integration
  saveProfile: () => Promise<void>;
  loadProfile: () => Promise<void>;
  isSaving: boolean;
  isLoadingProfile: boolean;
  hasUnsavedChanges: boolean;
  lastSavedAt: Date | null;
  // Demo mode
  isDemoMode: boolean;
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => void;
}

const CVContext = createContext<CVContextType | undefined>(undefined);

export const CVProvider = ({ children }: { children: ReactNode }) => {
  const [cvData, setCVData] = useState<CVData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const { user } = useAuth();

  // State for resume upload workflow
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parsedData, setParsedData] = useState<CVData | null>(null);
  const [originalDocument, setOriginalDocument] = useState<File | null>(null);

  // State for Supabase operations
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  // Demo mode detection
  const isDemoMode = !user;

  // Ref to track if this is the initial load
  const isInitialLoad = useRef(true);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isExternalLoad = useRef(false); // Track external loads from ProfileEditPage

  // Load profile data when user logs in, clear on logout
  useEffect(() => {
    if (user && !cvData) {
      loadProfile();
    } else if (!user && cvData) {
      // Clear data when user logs out
      setCVData(null);
      setHasUnsavedChanges(false);
      setLastSavedAt(null);
      isInitialLoad.current = true;
    }
  }, [user]);

  // Mark initial load complete when cvData is first set
  useEffect(() => {
    if (cvData && isInitialLoad.current) {
      // Give a brief moment for the data to settle, then enable auto-save
      setTimeout(() => {
        isInitialLoad.current = false;
        isExternalLoad.current = false; // Also clear external load flag
      }, 100);
    }
  }, [cvData]);

  // Auto-save when cvData changes (debounced)
  useEffect(() => {
    // Skip auto-save on initial load, external load, or when loading profile
    if (isInitialLoad.current || isExternalLoad.current || isLoadingProfile || !cvData) {
      return;
    }

    // Mark as having unsaved changes
    setHasUnsavedChanges(true);

    // Clear existing timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    // Set new timer to save after 2 seconds of inactivity
    autoSaveTimerRef.current = setTimeout(() => {
      if (user) {
        saveProfile();
      } else {
        saveToLocalStorage();
      }
    }, 2000);

    // Cleanup timer on unmount
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [cvData, user]);

  const setCVDataWithLoading = (data: CVData) => {
    setLoading(true);
    isExternalLoad.current = true; // Mark as external load to prevent auto-save
    setCVData(data);
    setLoading(false);
    
    // Clear the flag after a brief delay
    setTimeout(() => {
      isExternalLoad.current = false;
    }, 100);
  };

  const updateCVData = <K extends keyof CVData>(section: K, data: CVData[K]) => {
    if (!cvData) return;

    const newCvData = {
      ...cvData,
      [section]: data,
    };

    if (section === 'general') {
      const generalInfo = data as CVData['general'];
      const { profession, location, pronouns } = generalInfo;

      const bylineParts = [];
      if (profession) bylineParts.push(profession);
      if (location) bylineParts.push(`in ${location}`);

      let byline = bylineParts.join(' ');
      if (pronouns) {
        byline = byline ? `${byline} | ${pronouns}` : pronouns;
      }

      newCvData.general.byline = byline;
    }

    setCVData(newCvData);
  };

  // --- Resume Upload Workflow Functions ---

  const handleResumeUpload = async (file: File, navigate: (path: string) => void, provider: 'openai' | 'huggingface' | 'gemini' = 'openai') => {
    setIsParsing(true);
    setOriginalDocument(file);

    try {
      // Step 1: Extract raw text from the PDF
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => ('str' in item ? item.str : '')).join(' ');
        fullText += pageText + '\n';
      }

      // Determine which provider and endpoint to use
      let providerToUse = provider;
      let endpoint = '/api/parse-resume'; // Default to OpenAI
      
      if (provider === 'huggingface') {
        endpoint = '/api/parse-resume-hf';
      } else if (provider === 'gemini') {
        endpoint = '/api/parse-resume-gemini';
      }
      
      console.log(`Using ${providerToUse} API for resume parsing`);
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: fullText.trim() }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorData: any = {};
        let parseAttempted = false;
        try {
          errorData = JSON.parse(errorText);
          parseAttempted = true;
        } catch {
          errorData = {};
        }

        // Enhanced logging: always log raw text and parsed result
        console.error('Resume parsing API error:', {
          endpoint,
          provider: providerToUse,
          status: response.status,
          errorData: parseAttempted ? errorData : undefined,
          rawErrorText: errorText || '[empty response]',
          requestBody: { text: fullText.trim() },
        });

        if (response.status === 429 && provider === 'huggingface') {
          throw new Error(
            `Hugging Face rate limit exceeded. ${errorData.retryAfter ? `Try again in ${errorData.retryAfter} seconds.` : 'Please try again later or use OpenAI.'} Consider upgrading to HF Pro for higher limits.`
          );
        }

        throw new Error(
          `${providerToUse.toUpperCase()} parsing failed with status: ${response.status}\nDetails: ${parseAttempted ? JSON.stringify(errorData) : errorText || '[empty response]'}`
        );
      }

      const structuredData = await response.json();
      const processedData = processCVData(structuredData);
      
      console.log('🔍 DEBUG CVContext: Received data from API:', processedData);
      console.log('🔍 DEBUG CVContext: Data keys:', Object.keys(processedData));
      console.log('🔍 DEBUG CVContext: General data:', processedData.general);
      console.log('🔍 DEBUG CVContext: Work experience:', processedData.workExperience);
      console.log('🔍 DEBUG CVContext: Education:', processedData.education);
      console.log('🔍 DEBUG CVContext: Skills:', processedData.skills);
      
      // Also log what text was extracted from PDF
      console.log('📄 DEBUG CVContext: PDF text length:', fullText?.length || 0);
      console.log('📄 DEBUG CVContext: First 500 chars of PDF text:', fullText?.substring(0, 500) || 'No text extracted');

      // Ensure all items have IDs (fallback for older API versions or cached data)
      const generateId = (prefix: string, index: number) => `${prefix}-${Date.now()}-${index}`;
      
      const dataWithIds = {
        ...processedData,
        workExperience: (processedData.workExperience || []).map((item: any, index: number) => ({
          ...item,
          id: item.id || generateId('work', index)
        })),
        education: (processedData.education || []).map((item: any, index: number) => ({
          ...item,
          id: item.id || generateId('edu', index)
        })),
        projects: (processedData.projects || []).map((item: any, index: number) => ({
          ...item,
          id: item.id || generateId('proj', index)
        })),
        skills: (processedData.skills || []).map((item: any, index: number) => ({
          ...item,
          id: item.id || generateId('skill', index)
        }))
      };
      
      console.log('🔍 DEBUG CVContext: Data after ID assignment:', dataWithIds);
      console.log('🔍 DEBUG CVContext: Work experience IDs:', dataWithIds.workExperience?.map((item: any) => item.id));
      console.log('🔍 DEBUG CVContext: First work experience item structure:', dataWithIds.workExperience?.[0]);
      console.log('🔍 DEBUG CVContext: First work experience item ID specifically:', dataWithIds.workExperience?.[0]?.id);

      // Step 3: Set the structured data for the review page
      setParsedData(dataWithIds as CVData);

      // Step 4: Navigate to the review page now that we have data
      navigate('/resume-review');

    } catch (error) {
      console.error('Error during resume processing:', error);
      // Consider showing a toast notification to the user here
    } finally {
      setIsParsing(false);
    }
  };

  const confirmResumeData = (categorizedData: CVData) => {
    console.log('🔍 DEBUG: confirmResumeData called with:', categorizedData);
    if (categorizedData) {
      // Map camelCase keys to display names for sectionOrder
      const keyToDisplayName: { [key: string]: string } = {
        workExperience: 'Work Experience',
        education: 'Education',
        projects: 'Projects',
        skills: 'Skills',
        sideProjects: 'Side Projects',
        exhibitions: 'Exhibitions',
        speaking: 'Speaking',
        writing: 'Writing',
        awards: 'Awards',
        features: 'Features',
        certifications: 'Certifications',
        volunteering: 'Volunteering',
        contact: 'Contact'
      };
      
      // Dynamically generate the section order from the keys of the categorized data,
      // filtering out the 'general' key and converting to display names.
      const sectionOrder = Object.keys(categorizedData)
        .filter((key) => key !== 'general')
        .map((key) => keyToDisplayName[key] || key)
        .filter((displayName) => displayName !== undefined);

      console.log('🔍 DEBUG: Generated sectionOrder (display names):', sectionOrder);

      // Create the final CV data object.
      const { profession, location, pronouns } = categorizedData.general;
      const bylineParts = [];
      if (profession) bylineParts.push(profession);
      if (location) bylineParts.push(`in ${location}`);
      let byline = bylineParts.join(' ');
      if (pronouns) {
        byline = byline ? `${byline} | ${pronouns}` : pronouns;
      }

      const newCvData: CVData = {
        ...categorizedData,
        general: {
          ...categorizedData.general,
          sectionOrder: sectionOrder,
          byline: byline,
          metadata: {
            sourceType: 'ai-parsed',
            createdAt: new Date().toISOString()
          }
        },
      };

      console.log('🔍 DEBUG: Final newCvData being set:', newCvData);
      
      // Mark this data as AI-generated for trusted handling
      (newCvData as any).__aiGenerated = true;
      
      setCVData(newCvData);
      console.log('🔍 DEBUG: setCVData called successfully');

      // Clean up the temporary state.
      setParsedData(null);
      setOriginalDocument(null);
    } else {
      console.log('🔍 DEBUG: categorizedData is null/undefined, not setting CV data');
    }
  };

  const clearResumeData = () => {
    setIsParsing(false);
    setParsedData(null);
    setOriginalDocument(null);
  };

  // --- Supabase Integration Functions ---

  /**
   * Save current CV data to Supabase
   */
  const saveProfile = async () => {
    if (!cvData || !user) {
      console.error('Cannot save: No CV data or user not authenticated');
      return;
    }

    setIsSaving(true);
    try {
      // Check if profile exists
      const { data: existingProfile } = await getCurrentUserProfile();
      
      // Only skip validation for AI-parsed profiles (trusted source)
      // JSON imports and manual profiles should still be validated
      const skipValidation = (cvData.general as any).metadata?.sourceType === 'ai-parsed';

      if (existingProfile) {
        // Update existing profile
        const { error } = await updateProfileData(cvData, skipValidation);
        if (error) {
          console.error('Error updating profile:', error);
          throw error;
        }
        console.log('Profile updated successfully');
      } else {
        // Create new profile
        const { error } = await createProfile(user.email || '', cvData, skipValidation);
        if (error) {
          console.error('Error creating profile:', error);
          throw error;
        }
        console.log('Profile created successfully');
      }

      // Mark as saved
      setHasUnsavedChanges(false);
      setLastSavedAt(new Date());
    } catch (error) {
      console.error('Failed to save profile:', error);
      // Consider showing a toast notification here
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Load CV data from Supabase
   */
  const loadProfile = async () => {
    if (!user) {
      console.error('Cannot load: User not authenticated');
      return;
    }

    setIsLoadingProfile(true);
    try {
      const { data: profile, error } = await getCurrentUserProfile();
      
      if (error) {
        console.error('Error loading profile:', error);
        return;
      }

      if (profile && profile.profile_data) {
        setCVData(profile.profile_data);
        setHasUnsavedChanges(false);
        setLastSavedAt(new Date(profile.updated_at));
        console.log('Profile loaded successfully');
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  /**
   * Save CV data to localStorage (demo mode)
   */
  const saveToLocalStorage = () => {
    if (!cvData) return;
    
    try {
      localStorage.setItem('joju_demo_profile', JSON.stringify({
        data: cvData,
        savedAt: new Date().toISOString()
      }));
      setHasUnsavedChanges(false);
      setLastSavedAt(new Date());
      console.log('Demo profile saved to localStorage');
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  };

  /**
   * Load CV data from localStorage (demo mode)
   */
  const loadFromLocalStorage = () => {
    try {
      const stored = localStorage.getItem('joju_demo_profile');
      if (stored) {
        const { data, savedAt } = JSON.parse(stored);
        setCVData(data);
        setLastSavedAt(new Date(savedAt));
        console.log('Demo profile loaded from localStorage');
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
    }
  };

  return (
    <CVContext.Provider
      value={{
        cvData,
        setCVData: setCVDataWithLoading,
        updateCVData,
        loading,
        // Resume workflow values
        isParsing,
        parsedData,
        setParsedData,
        originalDocument,
        handleResumeUpload,
        confirmResumeData,
        clearResumeData,
        // Supabase integration
        saveProfile,
        loadProfile,
        isSaving,
        isLoadingProfile,
        hasUnsavedChanges,
        lastSavedAt,
        // Demo mode
        isDemoMode,
        saveToLocalStorage,
        loadFromLocalStorage,
      }}
    >
      {children}
    </CVContext.Provider>
  );
};

export const useCV = (): CVContextType => {
  const context = useContext(CVContext);
  if (context === undefined) {
    throw new Error('useCV must be used within a CVProvider');
  }
  return context;
};
