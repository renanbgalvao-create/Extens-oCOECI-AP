
import { Activity, StudentInfo } from "../types";

export const uploadToGoogleDrive = async (endpoint: string, student: StudentInfo, activities: Activity[], finalSummary: string) => {
  if (!endpoint) {
    throw new Error("URL do Google Apps Script não configurada.");
  }

  const payload = {
    student,
    finalSummary,
    activities: activities.map(a => ({
      title: a.title,
      category: a.category,
      hours: a.hours,
      date: a.date,
      description: a.description,
      fileName: a.fileName,
      fileData: a.file // Base64 string
    }))
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload)
  });

  return true;
};
