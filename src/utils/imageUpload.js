import { supabase } from '../services/supabase';

/**
 * Converts any image File/Blob (PNG, JPG, etc.) to a WebP Blob using HTML5 Canvas.
 * @param {File|Blob} file 
 * @param {number} quality 0.0 - 1.0 (default 0.85)
 * @param {number} maxWidth max dimension to prevent uploading unnecessarily giant images
 * @returns {Promise<Blob>} WebP Blob
 */
export function convertToWebP(file, quality = 0.85, maxWidth = 1200) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('الملف المرفوع ليس صورة صالحة'));
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxWidth || height > maxWidth) {
        if (width > height) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxWidth) / height);
          height = maxWidth;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('فشل تحويل الصورة إلى WebP'));
            return;
          }
          resolve(blob);
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('تعذر قراءة ملف الصورة'));
    };

    img.src = objectUrl;
  });
}

/**
 * Converts image to WebP and uploads to Supabase storage bucket 'menu-images'
 * @param {File} file 
 * @param {string} folder e.g. 'products' or 'categories'
 * @returns {Promise<string>} public URL of uploaded .webp file
 */
export async function uploadImageToSupabase(file, folder = 'products') {
  // 1. Convert client-side to WebP
  const webpBlob = await convertToWebP(file);

  // 2. Generate clean unique filename with .webp extension
  const randomSuffix = Math.random().toString(36).substring(2, 9);
  const fileName = `${folder}/${Date.now()}-${randomSuffix}.webp`;

  // 3. Upload to 'menu-images' bucket
  const { data, error } = await supabase.storage
    .from('menu-images')
    .upload(fileName, webpBlob, {
      contentType: 'image/webp',
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Supabase upload error:', error);
    // If bucket or RLS error occurs, provide a helpful fallback / error
    throw new Error(error.message || 'فشل رفع الصورة إلى التخزين');
  }

  // 4. Retrieve public URL
  const { data: publicUrlData } = supabase.storage
    .from('menu-images')
    .getPublicUrl(fileName);

  return publicUrlData.publicUrl;
}
