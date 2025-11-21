import { CVData } from '@/types/cv';

// A helper function to parse the year string and return start and end dates.
const parseYear = (year: string): { startDate?: string; endDate?: string } => {
  if (!year || typeof year !== 'string') {
    return {};
  }

  const nowString = 'now';
  const separator = '—';

  const yearParts = year.split(separator).map(s => s.trim());
  const startYearStr = yearParts[0];

  // Validate that the start year is a four-digit number
  if (!/^\d{4}$/.test(startYearStr)) {
    return {};
  }

  const startDate = new Date(`${startYearStr}-01-01`).toISOString();

  if (yearParts.length > 1) {
    const endYearStr = yearParts[1];
    if (endYearStr.toLowerCase() === nowString) {
      // For ongoing dates, endDate should be null or undefined.
      return { startDate, endDate: undefined };
    } else if (/^\d{4}$/.test(endYearStr)) {
      const endDate = new Date(`${endYearStr}-12-31`).toISOString();
      return { startDate, endDate };
    }
  }

  return { startDate };
};

export const processCVData = (data: CVData): CVData => {
  const processedData = { ...data };

  for (const key in processedData) {
    if (Array.isArray((processedData as any)[key])) {
      const section = (processedData as any)[key];
      
      const processedSection = section.map((item: any) => {
        if (item && typeof item === 'object' && item.year) {
          const newItem = { ...item };

          // If startDate is missing, populate it from the year field.
          if (!newItem.startDate) {
            const { startDate, endDate } = parseYear(newItem.year);
            if (startDate) {
              newItem.startDate = startDate;
            }
            if (endDate) {
              newItem.endDate = endDate;
            }
          }

          // Always remove the year field after processing.
          delete newItem.year;
          return newItem;
        }
        return item;
      });

      (processedData as any)[key] = processedSection;
    }
  }

  return processedData;
};
