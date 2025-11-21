import { z } from 'zod';

// Maximum lengths to prevent DoS attacks
const MAX_STRING = 500;
const MAX_TEXT = 5000;
const MAX_URL = 2000;
const MAX_ARRAY_ITEMS = 100;

// URL validation schema
const urlSchema = z.string().url().max(MAX_URL).optional().nullable();

// Collaborator schema
const collaboratorSchema = z.object({
  displayName: z.string().max(MAX_STRING).optional(),
  name: z.string().max(MAX_STRING).optional(),
  profilePhoto: z.string().max(MAX_URL).optional().nullable(),
  profileURL: z.string().url().max(MAX_URL).optional()
});

// Image schema (for achievement images)
const imageSchema = z.object({
  url: z.string().url().max(MAX_URL),
  caption: z.string().max(MAX_STRING).optional()
});

// Base item schema (shared by all achievement types)
const baseItemSchema = z.object({
  id: z.string().max(100),  // Not UUID - just a string ID
  year: z.string().max(50).optional(),
  heading: z.string().max(MAX_STRING).optional(),
  url: urlSchema,
  location: z.string().max(MAX_STRING).optional(),
  collaborators: z.array(collaboratorSchema).max(MAX_ARRAY_ITEMS).optional().default([]),
  description: z.string().max(MAX_TEXT).optional(),
  attachments: z.array(z.any()).max(MAX_ARRAY_ITEMS).optional().default([]),
  images: z.array(imageSchema).max(MAX_ARRAY_ITEMS).optional(),
  type: z.string().max(50).optional()
});

// Work experience item
const workExperienceSchema = baseItemSchema.extend({
  title: z.string().max(MAX_STRING).optional().default('Position'),
  company: z.string().max(MAX_STRING).optional().default('Company'),
  location: z.string().max(MAX_STRING).optional(),
  imageUrl: urlSchema,
  startDate: z.string().optional(),
  endDate: z.string().optional()
});

// Project item
const projectSchema = baseItemSchema.extend({
  title: z.string().max(MAX_STRING),
  company: z.string().max(MAX_STRING).optional(),
  location: z.string().max(MAX_STRING).optional(),
  imageUrl: urlSchema,
  startDate: z.string().optional(),
  endDate: z.string().optional()
});

// Side project item
const sideProjectSchema = baseItemSchema.extend({
  title: z.string().max(MAX_STRING),
  company: z.string().max(MAX_STRING).optional(),
  location: z.string().max(MAX_STRING).optional(),
  imageUrl: urlSchema,
  startDate: z.string().optional(),
  endDate: z.string().optional()
});

// Volunteering item
const volunteeringSchema = baseItemSchema.extend({
  role: z.string().max(MAX_STRING).optional(),
  organization: z.string().max(MAX_STRING).optional(),
  location: z.string().max(MAX_STRING).optional()
});

// Education item
const educationSchema = baseItemSchema.extend({
  degree: z.string().max(MAX_STRING).optional(),
  school: z.string().max(MAX_STRING).optional(),
  institution: z.string().max(MAX_STRING).optional(),
  location: z.string().max(MAX_STRING).optional(),
  imageUrl: urlSchema,
  startDate: z.string().optional(),
  endDate: z.string().optional()
});

// Award item
const awardSchema = baseItemSchema.extend({
  title: z.string().max(MAX_STRING).optional(),
  presenter: z.string().max(MAX_STRING).optional(),
  issuer: z.string().max(MAX_STRING).optional(),
  imageUrl: urlSchema
});

// Publication item
const publicationSchema = baseItemSchema.extend({
  title: z.string().max(MAX_STRING).optional(),
  publisher: z.string().max(MAX_STRING).optional(),
  imageUrl: urlSchema
});

// Exhibition item
const exhibitionSchema = baseItemSchema.extend({
  title: z.string().max(MAX_STRING).optional(),
  venue: z.string().max(MAX_STRING).optional(),
  location: z.string().max(MAX_STRING).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  imageUrl: urlSchema
});

// Speaking/Talks item
const speakingSchema = baseItemSchema.extend({
  title: z.string().max(MAX_STRING).optional(),
  event: z.string().max(MAX_STRING).optional(),
  location: z.string().max(MAX_STRING).optional(),
  url: urlSchema,
  imageUrl: urlSchema
});

// Writing item
const writingSchema = baseItemSchema.extend({
  title: z.string().max(MAX_STRING).optional(),
  publisher: z.string().max(MAX_STRING).optional(),
  url: urlSchema,
  imageUrl: urlSchema,
  startDate: z.string().optional(),
  endDate: z.string().optional()
});

// Feature item
const featureSchema = baseItemSchema.extend({
  title: z.string().max(MAX_STRING).optional(),
  publisher: z.string().max(MAX_STRING).optional(),
  imageUrl: urlSchema
});

// Certification item
const certificationSchema = baseItemSchema.extend({
  name: z.string().max(MAX_STRING).optional(),
  organization: z.string().max(MAX_STRING).optional(),
  url: urlSchema,
  imageUrl: urlSchema
});

// Skill item
const skillSchema = z.object({
  id: z.string().max(100),
  name: z.string().max(MAX_STRING),
  level: z.number().min(0).max(5).optional()
});

// Language item
const languageSchema = z.object({
  id: z.string().max(100),  // Changed from .uuid() to allow AI-generated IDs
  name: z.string().max(MAX_STRING),
  proficiency: z.string().max(MAX_STRING).optional()
});

// Contact item
const contactSchema = z.object({
  id: z.string().max(100),
  platform: z.string().max(MAX_STRING),
  handle: z.string().max(MAX_STRING),
  url: z.string().max(MAX_URL).optional()
});

// Collection data
const collectionSchema = z.object({
  name: z.string().max(MAX_STRING),
  items: z.array(z.any()).max(MAX_ARRAY_ITEMS)
});

// General info schema
const generalSchema = z.object({
  username: z.string().max(MAX_STRING).optional(),
  displayName: z.string().max(MAX_STRING).optional(),
  profession: z.string().max(MAX_STRING).optional(),
  location: z.string().max(MAX_STRING).optional(),
  pronouns: z.string().max(50).optional().nullable(),
  website: z.string().max(MAX_URL).optional().nullable(),
  websiteURL: z.string().max(MAX_URL).optional().nullable(),
  about: z.string().max(MAX_TEXT).optional().nullable(),
  byline: z.string().max(MAX_STRING).optional(),
  email: z.string().email().max(MAX_STRING).optional(),
  phone: z.string().max(50).optional(),
  profilePhoto: z.string().max(MAX_URL).optional().nullable(),
  profilePhotoBg: z.string().max(50).optional().nullable(),
  status: z.object({
    text: z.string().max(MAX_STRING).optional().nullable(),
    emoji: z.string().max(10).optional().nullable(),
    timestamp: z.string().optional().nullable()
  }).optional(),
  sectionOrder: z.array(z.string().max(100)).max(50).optional(),
  metadata: z.object({
    sourceType: z.enum(['ai-parsed', 'json-imported', 'manual']).optional(),
    createdAt: z.string().optional(),
    aiProvider: z.string().max(50).optional()
  }).optional()
});

// Main CVData schema
export const CVDataSchema = z.object({
  general: generalSchema,
  workExperience: z.array(workExperienceSchema).max(MAX_ARRAY_ITEMS).optional(),
  projects: z.array(projectSchema).max(MAX_ARRAY_ITEMS).optional(),
  sideProjects: z.array(sideProjectSchema).max(MAX_ARRAY_ITEMS).optional(),
  volunteering: z.array(volunteeringSchema).max(MAX_ARRAY_ITEMS).optional(),
  education: z.array(educationSchema).max(MAX_ARRAY_ITEMS).optional(),
  awards: z.array(awardSchema).max(MAX_ARRAY_ITEMS).optional(),
  publications: z.array(publicationSchema).max(MAX_ARRAY_ITEMS).optional(),
  exhibitions: z.array(exhibitionSchema).max(MAX_ARRAY_ITEMS).optional(),
  speaking: z.array(speakingSchema).max(MAX_ARRAY_ITEMS).optional(),
  talks: z.array(speakingSchema).max(MAX_ARRAY_ITEMS).optional(),
  writing: z.array(writingSchema).max(MAX_ARRAY_ITEMS).optional(),
  features: z.array(featureSchema).max(MAX_ARRAY_ITEMS).optional(),
  certifications: z.array(certificationSchema).max(MAX_ARRAY_ITEMS).optional(),
  skills: z.array(skillSchema).max(MAX_ARRAY_ITEMS).optional(),
  languages: z.array(languageSchema).max(MAX_ARRAY_ITEMS).optional(),
  contact: z.array(contactSchema).max(MAX_ARRAY_ITEMS).optional(),
  allCollections: z.array(collectionSchema).max(MAX_ARRAY_ITEMS).optional()
}).strip(); // Remove unknown fields to prevent prototype pollution

export type ValidatedCVData = z.infer<typeof CVDataSchema>;

/**
 * Validate CVData before saving to database
 * Throws ZodError if validation fails
 */
export function validateCVData(data: unknown): ValidatedCVData {
  return CVDataSchema.parse(data);
}

/**
 * Safe validation that returns result object instead of throwing
 */
export function safeValidateCVData(data: unknown) {
  return CVDataSchema.safeParse(data);
}
