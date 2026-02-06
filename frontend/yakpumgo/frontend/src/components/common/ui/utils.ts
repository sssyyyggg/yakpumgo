import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateToYyyyMmDd(dateString?: string | null | Date): string {
  if (!dateString) {
    return "";
  }

  try {
    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      return String(dateString);
    }

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    return `${year}.${month}.${day}`;
  } catch (error) {
    return String(dateString);
  }
}
