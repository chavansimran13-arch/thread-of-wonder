import { supabase, isSupabaseConfigured } from './supabase';

// Helper: Compress and resize image file for fast web/mobile loading (max 1200px, JPEG ~150KB)
export const compressImage = (file, maxWidth = 1200, maxHeight = 1200, quality = 0.82) => {
  return new Promise((resolve) => {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const cleanName = (file.name || 'photo').replace(/\.[^/.]+$/, '') + '.jpg';
            const compressedFile = new File([blob], cleanName, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
};

// Helper: Convert File to Base64 Data URL for persistent offline preview
export const fileToDataUrl = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

// Upload reference image file to Supabase Storage bucket 'custom-order-images'
export const uploadReferenceImage = async (file) => {
  if (!file) return null;

  const processedFile = await compressImage(file);

  if (!isSupabaseConfigured()) {
    return await fileToDataUrl(processedFile);
  }

  try {
    const fileName = `reference-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.jpg`;
    const filePath = `reference-photos/${fileName}`;

    const { error } = await supabase.storage
      .from('custom-order-images')
      .upload(filePath, processedFile, { upsert: true, contentType: 'image/jpeg' });

    if (error) {
      console.warn('Storage bucket upload fallback:', error.message);
      return await fileToDataUrl(processedFile);
    }

    const { data: publicUrlData } = supabase.storage
      .from('custom-order-images')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.error('Image upload error:', err);
    return await fileToDataUrl(processedFile);
  }
};

// Helper: Free Cloud Image Hosting Failsafe (tmpfiles API)
export const uploadToCloudHost = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file, file.name || 'product.jpg');

    const response = await fetch('https://tmpfiles.org/api/v1/upload', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    if (result && result.status === 'success' && result.data && result.data.url) {
      // Convert view URL to direct download URL (e.g. https://tmpfiles.org/123/file.jpg -> https://tmpfiles.org/dl/123/file.jpg)
      const rawUrl = result.data.url;
      const directUrl = rawUrl.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
      return directUrl;
    }
  } catch (err) {
    console.warn('Cloud host upload error:', err);
  }
  return await fileToDataUrl(file);
};

// Upload Product Image (Supabase bucket 'product-images' or Cloud Host fallback)
export const uploadProductImage = async (file) => {
  if (!file) return null;

  const processedFile = await compressImage(file);

  if (isSupabaseConfigured()) {
    try {
      const randomKey = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 6);
      const fileName = `prod_${Date.now()}_${randomKey}.jpg`;
      const filePath = `catalog/${fileName}`;

      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(filePath, processedFile, { upsert: false, contentType: 'image/jpeg' });

      if (!error && data) {
        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);
        if (publicUrlData && publicUrlData.publicUrl) {
          return publicUrlData.publicUrl;
        }
      } else {
        console.warn('Supabase Storage bucket warning (falling back to Cloud Host):', error?.message);
      }
    } catch (err) {
      console.warn('Supabase storage upload exception:', err);
    }
  }

  return await uploadToCloudHost(processedFile);
};

