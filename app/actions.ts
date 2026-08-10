'use server';

import path from 'path';
import fs from 'fs/promises';

export async function uploadPDFAction(formData: FormData) {
  try {
    const file = formData.get('file') as File | null;

    if (!file || !(file instanceof File)) {
      return { success: false, error: 'No valid file found' };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    
    await fs.mkdir(uploadDir, { recursive: true });

    const sanitizedFilename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
    const filePath = path.join(uploadDir, sanitizedFilename);

    await fs.writeFile(filePath, buffer);

    return { 
      success: true, 
      url: `/uploads/${sanitizedFilename}` 
    };
  } catch (error: any) {
    console.error('Server action upload failed:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to save file on host machine.' 
    };
  }
}