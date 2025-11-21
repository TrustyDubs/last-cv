import type { VercelRequest, VercelResponse } from '@vercel/node';
import OpenAI from 'openai';

// Initialize the OpenAI client with the API key from environment variables
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// The target TypeScript interfaces for our CV data structure.
// This is provided to the AI to ensure it returns data in the correct format.
const typeDefs = `
export interface GeneralInfo {
  displayName: string; // Full name of the person
  profession: string; // e.g., "Software Engineer" or "Product Designer"
  location: string; // e.g., "San Francisco, CA"
  website: string; // Personal website or portfolio URL
  about: string; // A brief professional summary, 2-3 sentences.
}

export interface WorkExperienceItem {
  id: string; // A unique identifier, e.g., "work-1"
  year: string; // The year or range of years, e.g., "2020-Present" or "2019"
  heading: string; // Job Title, e.g., "Senior Software Engineer"
  company: string; // Company Name
  location: string; // e.g., "Remote" or "New York, NY"
  description: string; // 2-4 bullet points describing responsibilities and achievements, formatted as a single string with '\n' for newlines.
}

export interface EducationItem {
  id: string; // A unique identifier, e.g., "edu-1"
  year: string; // The year or range of years, e.g., "2016-2020"
  degree: string; // e.g., "B.S. in Computer Science"
  school: string; // The name of the university or institution.
  location: string; // e.g., "Stanford, CA"
  description: string; // Optional: any honors or relevant coursework.
}

export interface CVData {
  general: GeneralInfo;
  workExperience: WorkExperienceItem[];
  education: EducationItem[];
}
`;

const systemPrompt = `
You are an expert resume parser. Your task is to analyze the provided resume text and extract the key information into a structured JSON object.

The output MUST be a valid JSON object that strictly adheres to the following TypeScript interfaces:
${typeDefs}

IMPORTANT RULES:
1.  **Strictly follow the schema.** Do not add any fields that are not defined in the interfaces.
2.  **Generate unique IDs** for each item in the 'workExperience' and 'education' arrays (e.g., "work-1", "work-2", "edu-1").
3.  For the 'description' fields, combine bullet points into a single string using '\n' as the newline character.
4.  If a piece of information is not found in the resume, omit the field or use an empty string/array as appropriate based on the schema.
5.  Your entire response should be ONLY the JSON object, with no extra text, explanations, or markdown formatting.
`;

export default async function handler(
  request: VercelRequest,
  response: VercelResponse,
) {
  console.log('[API] /api/parse-resume function invoked.');

  if (request.method !== 'POST') {
    console.log(`[API] Method Not Allowed: ${request.method}`);
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  const { text } = request.body;
  console.log(`[API] Received text with length: ${text?.length ?? 0}`);

  if (!text) {
    console.log('[API] Error: No text provided in the request body.');
    return response.status(400).json({ error: 'No text provided' });
  }

  if (!process.env.OPENAI_API_KEY) {
    console.log('[API] Error: OpenAI API key is not configured on the server.');
    return response.status(500).json({ error: 'OpenAI API key not configured' });
  }
  console.log('[API] OpenAI API key is present.');

  try {
    console.log('[API] Sending request to OpenAI...');
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Here is the resume text:\n\n${text}` },
      ],
      response_format: { type: 'json_object' },
    });
    console.log('[API] Received response from OpenAI.');

    const jsonResponse = completion.choices[0].message.content;

    if (!jsonResponse) {
      console.log('[API] Error: OpenAI returned an empty response.');
      throw new Error('AI did not return a response.');
    }
    console.log(`[API] OpenAI response length: ${jsonResponse.length}`);

    const parsedData = JSON.parse(jsonResponse);
    console.log('[API] Successfully parsed JSON response from AI.');

    return response.status(200).json(parsedData);
  } catch (error) {
    console.error('[API] Error calling OpenAI or parsing response:', error);
    return response.status(500).json({ error: 'Failed to parse resume' });
  }
}
