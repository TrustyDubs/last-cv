import OpenAI from 'openai';

/**
 * Edge runtime configuration for the API route
 */
// export const config = {
//   runtime: 'edge',
// };

/**
 * Base interface for all CV section items
 */
interface BaseItem {
  id: string;
  year: string;
  heading: string;
  url: string | null;
  description: string;
  [key: string]: any; // Allow additional properties
}

interface WorkExperienceItem extends BaseItem {
  title: string;
  company: string;
  location: string;
}

interface EducationItem extends BaseItem {
  degree: string;
  school: string;
  location: string;
}

interface GeneralInfo {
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
  status: {
    text: string | null;
    emoji: string | null;
    timestamp: string | null;
  };
  sectionOrder: string[];
}

/**
 * Main CV data structure
 */
interface CVData {
  general: GeneralInfo;
  workExperience: WorkExperienceItem[];
  education: EducationItem[];
  projects: BaseItem[];
  sideProjects: BaseItem[];
  skills: BaseItem[];
  exhibitions: BaseItem[];
  speaking: BaseItem[];
  writing: BaseItem[];
  awards: BaseItem[];
  features: BaseItem[];
  volunteering: BaseItem[];
  certifications: BaseItem[];
  languages: BaseItem[];
}

/**
 * Default CV data structure with all possible sections.
 * Note: 'projects' and 'sideProjects' are intentionally kept separate.
 */
const defaultCVData: CVData = {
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
  skills: [],
  exhibitions: [],
  speaking: [],
  writing: [],
  awards: [],
  features: [],
  volunteering: [],
  certifications: [],
  languages: []
};

// This is the structure the AI will be asked to generate.
const CV_DATA_TYPE_DEFINITION = `
interface GeneralInfo {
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
  status: {
    text: string | null;
    emoji: string | null;
    timestamp: string | null;
  };
  sectionOrder: string[];
}

interface BaseItem {
  id: string;
  year: string;
  heading: string;
  url: string | null;
  description: string;
}

interface WorkExperienceItem extends BaseItem {
  title: string;
  company: string;
  location: string;
}

interface EducationItem extends BaseItem {
  degree: string;
  school: string;
  location: string;
}

export interface CVData {
  general: GeneralInfo;
  workExperience: WorkExperienceItem[];
  education: EducationItem[];
  projects: BaseItem[];
  sideProjects: BaseItem[];
  skills: BaseItem[];
  exhibitions: BaseItem[];
  speaking: BaseItem[];
  writing: BaseItem[];
  awards: BaseItem[];
  features: BaseItem[];
  volunteering: BaseItem[];
  certifications: BaseItem[];
  languages: BaseItem[];
}`;

const prompt = `You are an expert resume parser. Extract ALL information from the provided resume text and return it as a structured JSON object.

The JSON object must conform to this structure:
${CV_DATA_TYPE_DEFINITION}

Return ONLY the JSON object with no additional text.`;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Generate a unique ID for CV items
 * @param prefix - Prefix for the ID (e.g., 'work', 'edu')
 * @param index - Index number for uniqueness
 * @returns A unique ID string
 */
const generateId = (prefix: string, index: number): string => 
  `${prefix}-${Date.now()}-${index}`;

/**
 * Parse resume text using OpenAI's API
 * @param request - The incoming HTTP request
 * @returns Parsed CV data or error response
 */
export async function POST(request: Request) {
  const functionStart = Date.now();
  console.log(`[parse-resume] START:`, new Date(functionStart).toISOString());
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ message: 'Only POST requests are allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const afterJson = Date.now();
    console.log(`[parse-resume] After parsing request JSON:`, new Date(afterJson).toISOString(), `(+${afterJson - functionStart}ms)`);
    const { text } = await request.json();

    if (!text) {
      return new Response(JSON.stringify({ message: 'Request body must contain text.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const beforeOpenAI = Date.now();
    console.log(`[parse-resume] Before OpenAI call:`, new Date(beforeOpenAI).toISOString(), `(+${beforeOpenAI - functionStart}ms)`);
    const completion = await openai.chat.completions.create({
      model: 'gpt-5',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: prompt,
        },
        {
          role: 'user',
          content: text,
        },
      ],
    });
    const afterOpenAI = Date.now();
    console.log(`[parse-resume] After OpenAI call:`, new Date(afterOpenAI).toISOString(), `(+${afterOpenAI - functionStart}ms)`);

    const message = completion.choices[0].message.content;

    if (!message) {
      return new Response(JSON.stringify({ error: 'No response from AI' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const afterOpenAIMessage = Date.now();
    console.log(`[parse-resume] After extracting OpenAI message:`, new Date(afterOpenAIMessage).toISOString(), `(+${afterOpenAIMessage - functionStart}ms)`);
    const parsedData: Partial<CVData> = JSON.parse(message);
    const afterParse = Date.now();
    console.log(`[parse-resume] After parsing OpenAI JSON:`, new Date(afterParse).toISOString(), `(+${afterParse - functionStart}ms)`);

    // Process and validate the parsed data
    const processSection = <T extends BaseItem>(
      items: T[] = [], 
      prefix: string
    ): T[] => 
      items.map((item, index) => ({
        ...item,
        id: item.id || generateId(prefix, index),
      }));

    const finalData: CVData = {
      ...defaultCVData,
      ...parsedData,
      general: { ...defaultCVData.general, ...parsedData.general },
      workExperience: processSection(parsedData.workExperience, 'work'),
      education: processSection(parsedData.education, 'edu'),
      projects: processSection(parsedData.projects, 'proj'),
      sideProjects: processSection(parsedData.sideProjects, 'side'),
      skills: processSection(parsedData.skills, 'skill'),
      exhibitions: processSection(parsedData.exhibitions, 'exh'),
      speaking: processSection(parsedData.speaking, 'speak'),
      writing: processSection(parsedData.writing, 'write'),
      awards: processSection(parsedData.awards, 'award'),
      features: processSection(parsedData.features, 'feat'),
      volunteering: processSection(parsedData.volunteering, 'vol'),
      certifications: processSection(parsedData.certifications, 'cert'),
      languages: processSection(parsedData.languages, 'lang'),
    };
    const beforeReturn = Date.now();
    console.log(`[parse-resume] Before return:`, new Date(beforeReturn).toISOString(), `(+${beforeReturn - functionStart}ms)`);

    return new Response(JSON.stringify(finalData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error in parse-resume function:', error);
    return new Response(
      JSON.stringify({ 
        message: 'Failed to parse resume.', 
        error: error.message 
      }), 
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
