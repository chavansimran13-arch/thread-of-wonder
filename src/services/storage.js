import { supabase, isSupabaseConfigured } from './supabase';

// Upload image file to Supabase Storage bucket 'custom-order-images'
export const uploadReferenceImage = async (file) => {
  if (!file) return null;

  if (!isSupabaseConfigured()) {
    // Return local object URL for preview if Supabase storage is not configured yet
    return URL.createObjectURL(file);
  }

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `reference-photos/${fileName}`;

    const { data, error } = await supabase.storage
      .from('custom-order-images')
      .upload(filePath, file, { upsert: true });

    if (error) {
      console.warn('Storage bucket upload fallback:', error.message);
      return URL.createObjectURL(file);
    }

    const { data: publicUrlData } = supabase.storage
      .from('custom-order-images')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.error('Image upload error:', err);
    return fileToDataUrl(file);
  }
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

// Upload Product Image (Supabase bucket 'product-images' or Base64 Data URL fallback)
export const uploadProductImage = async (file) => {
  if (!file) return null;

  if (!isSupabaseConfigured()) {
    return await fileToDataUrl(file);
  }

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `product-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `catalog/${fileName}`;

    const { data, error } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, { upsert: true });

    if (error) {
      console.warn('Supabase product image upload fallback to Data URL:', error.message);
      return await fileToDataUrl(file);
    }

    const { data: publicUrlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.error('Product image upload error:', err);
    return await fileToDataUrl(file);
  }
};

