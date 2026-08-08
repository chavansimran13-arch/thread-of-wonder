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
    return URL.createObjectURL(file);
  }
};
