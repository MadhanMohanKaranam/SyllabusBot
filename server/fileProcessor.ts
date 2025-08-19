import { promises as fs } from 'fs';
import path from 'path';
import mammoth from 'mammoth';

export async function extractTextFromFile(filePath: string, mimeType: string): Promise<string> {
  try {
    if (mimeType === 'text/plain') {
      const content = await fs.readFile(filePath, 'utf-8');
      return content;
    }
    
    if (mimeType === 'application/pdf') {
      // PDF support will be added in a future update
      return "PDF text extraction is temporarily unavailable. Please upload your syllabus as a TXT or DOCX file for now.";
    }
    
    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    }
    
    if (mimeType === 'application/msword') {
      // For older .doc files, mammoth may have limited support
      try {
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value;
      } catch (error) {
        return "Unable to extract text from this .doc file. Please try converting to .docx format or upload as a text file.";
      }
    }
    
    // Fallback for unsupported file types
    return "Unsupported file type. Please upload a TXT or DOCX file.";
    
  } catch (error) {
    console.error('Error extracting text from file:', error);
    throw new Error('Failed to extract text from file: ' + (error as Error).message);
  }
}

export function validateFileType(mimeType: string): boolean {
  const allowedTypes = [
    'text/plain',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ];
  
  return allowedTypes.includes(mimeType);
}

export function validateFileSize(size: number): boolean {
  const maxSize = 10 * 1024 * 1024; // 10MB
  return size <= maxSize;
}
