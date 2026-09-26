/**
 * Helper to upload profile photo so Google Docs can access it via a public URL.
 * Uses Google Drive (since user granted drive.file scope) to create a public image CDN link,
 * or uploads to the backend temporary storage.
 */

export async function uploadImageToDriveStorage(
  file: File,
  accessToken: string
): Promise<string> {
  const metadata = {
    name: `cv_profile_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`,
    mimeType: file.type || 'image/png',
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', file);

  // 1. Upload to Google Drive
  const uploadRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webContentLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: form,
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`Google Drive image upload failed: ${uploadRes.status} ${errText}`);
  }

  const fileData = await uploadRes.json();
  const fileId = fileData.id;

  // 2. Set file permission to 'reader' for 'anyone' so Google Docs can fetch it
  const permRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}/permissions`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone',
      }),
    }
  );

  if (!permRes.ok) {
    console.warn('Could not set public permission on uploaded image:', await permRes.text());
  }

  // 3. Google's direct CDN image URL for Drive files
  return `https://lh3.googleusercontent.com/d/${fileId}`;
}

export async function uploadImageToBackendTemp(
  base64Data: string,
  fileName: string,
  mimeType: string
): Promise<string> {
  const res = await fetch('/api/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      base64Data,
      fileName,
      mimeType,
    }),
  });

  if (!res.ok) {
    throw new Error(`Backend temporary image upload failed: ${res.statusText}`);
  }

  const data = await res.json();
  return data.imageUrl;
}
