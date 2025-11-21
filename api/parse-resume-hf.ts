import type { VercelRequest, VercelResponse } from '@vercel/node';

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

// Hugging Face Serverless Inference API endpoint
// Using DistilGPT2 which is commonly available on HF Serverless API
const HF_API_URL = 'https://api-inference.huggingface.co/models/distilgpt2';

export default async function handler(
  request: VercelRequest,
  response: VercelResponse,
) {
  console.log('[HF API] /api/parse-resume-hf function invoked.');

  if (request.method !== 'POST') {
    console.log(`[HF API] Method Not Allowed: ${request.method}`);
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  const { text } = request.body;
  console.log(`[HF API] Received text with length: ${text?.length ?? 0}`);

  if (!text) {
    console.log('[HF API] Error: No text provided in the request body.');
    return response.status(400).json({ error: 'No text provided' });
  }

  if (!process.env.HUGGINGFACE_API_KEY) {
    console.log('[HF API] Error: HUGGINGFACE_API_KEY not found in environment variables.');
    return response.status(500).json({ error: 'Hugging Face API key not configured' });
  }

  try {
    // Create a structured prompt for GPT-2 resume parsing
    const prompt = `Resume text: ${text.substring(0, 1000)}

Extracted information in JSON format:
{
  "displayName": "`;

    console.log('[HF API] Making request to Hugging Face API...');
    
    const hfResponse = await fetch(HF_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 300,
          temperature: 0.3,
          do_sample: true,
          return_full_text: false,
        },
      }),
    });

    if (!hfResponse.ok) {
      const errorText = await hfResponse.text();
      console.error('[HF API] Hugging Face API error:', hfResponse.status, errorText);
      
      // Handle rate limiting
      if (hfResponse.status === 429) {
        return response.status(429).json({ 
          error: 'Rate limit exceeded. Please try again later or upgrade to HF Pro.',
          retryAfter: hfResponse.headers.get('retry-after') || '60'
        });
      }
      
      throw new Error(`HF API returned status ${hfResponse.status}: ${errorText}`);
    }

    const hfResult = await hfResponse.json();
    console.log('[HF API] Raw HF response:', JSON.stringify(hfResult, null, 2));

    // Extract generated text from HF response
    let generatedText = '';
    if (Array.isArray(hfResult) && hfResult[0]?.generated_text) {
      generatedText = hfResult[0].generated_text;
    } else if (hfResult.generated_text) {
      generatedText = hfResult.generated_text;
    } else {
      console.error('[HF API] Unexpected response format:', hfResult);
      throw new Error('Unexpected response format from Hugging Face API');
    }

    console.log('[HF API] Generated text:', generatedText);

    // Try to extract JSON from the generated text
    let parsedData;
    try {
      // Look for JSON in the response (between { and })
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[0]);
      } else {
        // Fallback: try to parse the entire response as JSON
        parsedData = JSON.parse(generatedText);
      }
    } catch (parseError) {
      console.error('[HF API] Failed to parse JSON from generated text:', parseError);
      
      // Fallback: create a basic structure with extracted information
      parsedData = {
        general: {
          ...defaultCVData.general,
          displayName: extractNameFromText(text),
          profession: extractProfessionFromText(text),
          byline: "Parsed from resume using Hugging Face API",
        },
        workExperience: [],
        education: [],
        projects: [],
        skills: [],
      };
      
      console.log('[HF API] Using fallback parsing structure');
    }

    // Ensure all required fields are present by merging with defaults
    const finalData = {
      ...defaultCVData,
      ...parsedData,
      general: { 
        ...defaultCVData.general, 
        ...parsedData.general,
        // Add a note that this was parsed with HF
        byline: parsedData.general?.byline || "Parsed using Hugging Face API (Free Tier)"
      },
      workExperience: parsedData.workExperience || defaultCVData.workExperience,
      education: parsedData.education || defaultCVData.education,
      projects: parsedData.projects || defaultCVData.projects,
      skills: parsedData.skills || defaultCVData.skills,
    };

    console.log('[HF API] Successfully processed resume with Hugging Face');
    return response.status(200).json(finalData);

  } catch (error) {
    console.error('[HF API] Error processing resume:', error);
    return response.status(500).json({ 
      error: 'Failed to parse resume with Hugging Face API',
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
