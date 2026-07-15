import { DriveFile } from '../types';

/**
 * Ensures a dedicated folder for the Portal Warga exists on Google Drive.
 * If not, creates it and returns the folder ID.
 */
export const ensureWargaFolderExists = async (token: string, rwTitle: string): Promise<string> => {
  const folderName = `Portal Warga ${rwTitle} - Berkas Publik`;
  
  // 1. Search if folder already exists
  const query = `name = '${folderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const response = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id)`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Gagal mencari folder di Google Drive.');
  }

  const data = await response.json();
  if (data.files && data.files.length > 0) {
    return data.files[0].id;
  }

  // 2. Folder does not exist, create it
  const createResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });

  if (!createResponse.ok) {
    const err = await createResponse.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Gagal membuat folder Portal Warga di Google Drive.');
  }

  const folderData = await createResponse.json();
  return folderData.id;
};

/**
 * Lists files in Google Drive, optionally filtered by parent folder
 */
export const listDriveFiles = async (token: string, folderId?: string): Promise<DriveFile[]> => {
  let query = 'trashed = false';
  if (folderId) {
    query += ` and '${folderId}' in parents`;
  }

  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      query
    )}&orderBy=folder,name&fields=files(id,name,mimeType,webViewLink,webContentLink,iconLink,createdTime,size,thumbnailLink)`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Gagal memuat berkas dari Google Drive.');
  }

  const data = await response.json();
  return data.files || [];
};

/**
 * Uploads a file to a specific Google Drive folder
 */
export const uploadFileToDrive = async (
  token: string,
  file: File,
  folderId?: string
): Promise<DriveFile> => {
  // We use multipart upload for custom metadata (name and parent folder)
  const metadata = {
    name: file.name,
    parents: folderId ? [folderId] : undefined,
  };

  const formData = new FormData();
  formData.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  formData.append('file', file);

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,webContentLink,createdTime,size',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Gagal mengunggah berkas ke Google Drive.');
  }

  return response.json();
};

/**
 * Creates a subfolder in Google Drive
 */
export const createDriveFolder = async (
  token: string,
  name: string,
  parentId?: string
): Promise<string> => {
  const metadata = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
    parents: parentId ? [parentId] : undefined,
  };

  const response = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(metadata),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Gagal membuat folder baru di Google Drive.');
  }

  const data = await response.json();
  return data.id;
};

/**
 * Deletes a file or folder from Google Drive
 */
export const deleteDriveFile = async (token: string, fileId: string): Promise<boolean> => {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Gagal menghapus berkas dari Google Drive.');
  }

  return true;
};
