export const formatDateRange = (startDate?: string, endDate?: string, year?: string): string => {
  // If startDate is not available, fallback to the original year field.
  if (!startDate) {
    return year || '';
  }

  const startYear = new Date(startDate).getFullYear();

  // If an end date is provided, format it as a range.
  if (endDate) {
    const endYear = new Date(endDate).getFullYear();
    return startYear === endYear ? `${startYear}` : `${startYear} — ${endYear}`;
  }

  // If the original year string contains 'Now', display it as an ongoing range.
  if (year && year.toLowerCase().includes('now')) {
    return `${startYear} — Now`;
  }

  // Otherwise, just display the start year.
  return `${startYear}`;
};
