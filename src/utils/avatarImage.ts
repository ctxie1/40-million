const MAX_RAW_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const OUTPUT_SIZE_PX = 200;
const OUTPUT_QUALITY = 0.82;

export const MAX_CUSTOM_AVATARS = 8;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('無法讀取圖片內容，請改選其他照片。'));
      }
    };
    reader.onerror = () => reject(new Error('讀取圖片失敗，請再試一次。'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('圖片格式不支援，請選擇 JPG、PNG 或 WebP 照片。'));
    img.src = src;
  });
}

/**
 * 驗證並將相簿選取的圖片置中裁切為正方形縮圖，降低 localStorage 空間占用。
 */
export async function processAvatarFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('請選擇圖片檔案（JPG、PNG、WebP 或 GIF）。');
  }
  if (file.size > MAX_RAW_SIZE_BYTES) {
    throw new Error('圖片檔案過大，請選擇 10 MB 以內的圖片。');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_SIZE_PX;
  canvas.height = OUTPUT_SIZE_PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('瀏覽器無法處理圖片縮圖，請再試一次。');
  }

  const minSide = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const sx = ((img.naturalWidth || img.width) - minSide) / 2;
  const sy = ((img.naturalHeight || img.height) - minSide) / 2;

  ctx.fillStyle = '#FFF8F4';
  ctx.fillRect(0, 0, OUTPUT_SIZE_PX, OUTPUT_SIZE_PX);
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, OUTPUT_SIZE_PX, OUTPUT_SIZE_PX);

  return canvas.toDataURL('image/jpeg', OUTPUT_QUALITY);
}
