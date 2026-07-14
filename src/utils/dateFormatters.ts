
import { format, parseISO, parse, isValid } from "date-fns";

/**
 * Formats a date string in various formats to a standardized MMM d, yyyy format
 */
export const formatToMMMMDYYYY = (dateString: string) => {
  if (!dateString) return "";
  
  // 1. Try parseISO for ISO format dates
  try {
    const date = parseISO(dateString);
    if (isValid(date)) {
      return format(date, 'MMM d, yyyy');
    }
  } catch (e) {
    // Continue to other methods if this fails
  }
  
  // 2. Try parsing with common formats
  const formats = ["yyyy-MM-dd", "dd/MM/yyyy", "MM/dd/yyyy"];
  
  for (const dateFormat of formats) {
    try {
      const parsed = parse(dateString, dateFormat, new Date());
      if (isValid(parsed)) {
        return format(parsed, 'MMM d, yyyy');
      }
    } catch (e) {
      // Continue to next format
    }
  }
  
  // If all parsing fails, return the original string
  return dateString;
};

/**
 * Handles date ranges and converts them to standardized format
 */
export const formatDateDisplay = (dateString: string) => {
  if (!dateString) return "";
  
  // Handle date ranges (e.g., "2023-08-01 to 2023-08-07" or dates with " - ")
  if (dateString.includes(" to ")) {
    const [start, end] = dateString.split(" to ");
    return `${formatToMMMMDYYYY(start)} to ${formatToMMMMDYYYY(end)}`;
  }
  
  if (dateString.includes(" - ")) {
    const [start, end] = dateString.split(" - ");
    return `${formatToMMMMDYYYY(start)} to ${formatToMMMMDYYYY(end)}`;
  }
  
  return formatToMMMMDYYYY(dateString);
};

/**
 * Formats monetary values
 */
export const formatAmount = (compensation: string | number) => {
  if (!compensation && compensation !== 0) return "Not specified";
  
  // If it's already a number, format it
  if (typeof compensation === 'number') {
    return compensation === 0 ? "Free trip" : compensation.toString();
  }

  // Remove all currency symbols and whitespace
  return compensation.replace(/[€$£¥\s]/g, '').trim();
};
