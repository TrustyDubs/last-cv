import { VercelRequest, VercelResponse } from '@vercel/node';

// Default CV data structure to ensure all keys are present
const defaultCVData = {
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
  skills: [],
  'Work Experience': [],
  Projects: [],
  'Side Projects': [],
  Exhibitions: [],
  Speaking: [],
  Writing: [],
  Awards: [],
  Features: [],
  Volunteering: [],
  Education: [],
  Certifications: [],
  Skills: [],
};

// Google Gemini API endpoint
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';

export default async function handler(
  request: VercelRequest,
  response: VercelResponse,
) {
  console.log('[Gemini API] /api/parse-resume-gemini function invoked.');

  if (request.method !== 'POST') {
    console.log(`[Gemini API] Method Not Allowed: ${request.method}`);
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  const { text } = request.body;
  console.log(`[Gemini API] Received text with length: ${text?.length ?? 0}`);

  if (!text) {
    console.log('[Gemini API] Error: No text provided in the request body.');
    return response.status(400).json({ error: 'No text provided' });
  }

  if (!process.env.GOOGLE_GEMINI_API_KEY) {
    console.log('[Gemini API] Error: GOOGLE_GEMINI_API_KEY not found in environment variables.');
    return response.status(500).json({ error: 'Google Gemini API key not configured' });
  }

  try {
    // Create a simplified prompt for Gemini resume parsing
    const prompt = `Parse this resume and return ONLY valid JSON:

${text}

Return JSON with this structure:
{
  "general": {
    "displayName": "full name",
    "profession": "job title",
    "location": "location",
    "byline": "summary, objective, or about section text"
  },
  "workExperience": [
    {
      "id": "work-1",
      "title": "job title",
      "company": "company",
      "location": "location",
      "year": "dates",
      "heading": "title at company",
      "description": "description",
      "url": null,
      "collaborators": [],
      "attachments": [],
      "type": "workExperience",
      "imageUrl": null
    }
  ],
  "education": [
    {
      "id": "edu-1",
      "degree": "degree",
      "school": "school",
      "location": "location",
      "year": "year",
      "heading": "degree at school",
      "description": "details",
      "url": null,
      "collaborators": [],
      "attachments": [],
      "type": "education",
      "imageUrl": null
    }
  ],
  "skills": [
    {
      "id": "skill-1",
      "name": "skill name",
      "year": "",
      "heading": "skill name",
      "description": "",
      "url": null,
      "collaborators": [],
      "attachments": [],
      "type": "skill"
    }
  ],
  "projects": []
}

Extract ALL skills mentioned. For byline, look for Summary, Objective, About, or Profile sections.

Return only JSON:`;

    console.log('[Gemini API] Making request to Google Gemini API...');
    console.log('[Gemini API] Text length being sent:', text.length);
    console.log('[Gemini API] First 500 chars of text:', text.substring(0, 500));
    console.log('[Gemini API] Prompt being sent:', prompt.substring(0, 200) + '...');
    
    const geminiResponse = await fetch(`${GEMINI_API_URL}?key=${process.env.GOOGLE_GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.1,
          topK: 1,
          topP: 1,
          maxOutputTokens: 2048,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      }),
    });

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error('[Gemini API] Google Gemini API error:', geminiResponse.status, errorText);
      
      // Handle rate limiting
      if (geminiResponse.status === 429) {
        return response.status(429).json({ 
          error: 'Rate limit exceeded. Please try again later.',
          retryAfter: geminiResponse.headers.get('retry-after') || '60'
        });
      }
      
      throw new Error(`Gemini API returned status ${geminiResponse.status}: ${errorText}`);
    }

    const geminiResult = await geminiResponse.json();
    console.log('[Gemini API] Raw Gemini response:', JSON.stringify(geminiResult, null, 2));

    // Extract generated text from Gemini response
    let generatedText = '';
    if (geminiResult.candidates && geminiResult.candidates[0]?.content?.parts?.[0]?.text) {
      generatedText = geminiResult.candidates[0].content.parts[0].text;
    } else {
      console.error('[Gemini API] Unexpected response format:', geminiResult);
      throw new Error('Unexpected response format from Google Gemini API');
    }

    console.log('[Gemini API] Generated text:', generatedText);
    console.log('[Gemini API] Generated text length:', generatedText.length);

    // Try to extract JSON from the generated text
    let parsedData;
    try {
      // Clean the response - remove markdown code blocks if present
      let cleanedText = generatedText.trim();
      console.log('[Gemini API] Cleaned text before JSON parse:', cleanedText.substring(0, 200) + '...');
      
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      parsedData = JSON.parse(cleanedText);
      console.log('[Gemini API] Successfully parsed JSON:', Object.keys(parsedData));
    } catch (parseError) {
      console.error('[Gemini API] Failed to parse JSON from generated text:', parseError);
      console.error('[Gemini API] Raw generated text that failed to parse:', generatedText);
      
      // Fallback: create a basic structure with extracted information
      parsedData = {
        general: {
          ...defaultCVData.general,
          displayName: extractNameFromText(text),
          profession: extractProfessionFromText(text),
          byline: "Parsed from resume using Google Gemini API",
        },
        workExperience: [],
        education: [],
        projects: [],
        skills: [],
      };
      
      console.log('[Gemini API] Using fallback parsing structure');
    }

    // Ensure all required fields are present by merging with defaults
    const finalData = {
      ...defaultCVData,
      ...parsedData,
      general: { 
        ...defaultCVData.general, 
        ...parsedData.general,
        // Preserve the extracted byline, don't override it
        byline: parsedData.general?.byline || defaultCVData.general.byline
      },
      workExperience: parsedData.workExperience || defaultCVData.workExperience,
      education: parsedData.education || defaultCVData.education,
      projects: parsedData.projects || defaultCVData.projects,
      skills: parsedData.skills || defaultCVData.skills,
    };

    console.log('[Gemini API] Successfully processed resume with Google Gemini');
    console.log('[Gemini API] Final data being returned:', JSON.stringify(finalData, null, 2));
    console.log('[Gemini API] Final data keys:', Object.keys(finalData));
    console.log('[Gemini API] General data:', finalData.general);
    console.log('[Gemini API] Work experience count:', finalData.workExperience?.length || 0);
    console.log('[Gemini API] Education count:', finalData.education?.length || 0);
    console.log('[Gemini API] Skills count:', finalData.skills?.length || 0);
    return response.status(200).json(finalData);

  } catch (error) {
    console.error('[Gemini API] Error processing resume:', error);
    return response.status(500).json({ 
      error: 'Failed to parse resume with Google Gemini API',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// Helper functions for fallback parsing
function extractNameFromText(text: string): string {
  // Simple regex to find potential names at the beginning of the resume
  const nameMatch = text.match(/^([A-Z][a-z]+ [A-Z][a-z]+)/m);
  return nameMatch ? nameMatch[1] : "Name Not Found";
}

function extractProfessionFromText(text: string): string {
  // Look for common job titles
  const professionPatterns = [
    /(?:Software|Web|Frontend|Backend|Full[- ]?Stack) (?:Developer|Engineer)/i,
    /(?:Product|Project|Program) Manager/i,
    /(?:Data|Business) Analyst/i,
    /(?:UI|UX) Designer/i,
    /Marketing (?:Manager|Specialist)/i,
  ];
  
  for (const pattern of professionPatterns) {
    const match = text.match(pattern);
    if (match) return match[0];
  }
  
  return "Professional";
}
