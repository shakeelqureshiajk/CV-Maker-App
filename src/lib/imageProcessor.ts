import { ProfilePictureShape } from '../types';

/**
 * Loads an image from URL or dataURL into an HTMLImageElement
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error('Failed to load image for processing'));
    img.src = src;
  });
}

/**
 * Crops and masks an image to a circle, rounded rectangle, or square onto a transparent canvas,
 * returning a high-resolution PNG File and dataURL.
 */
export async function processImageShape(
  sourceUrl: string,
  shape: ProfilePictureShape = 'circle',
  outputDimension: number = 400
): Promise<{ dataUrl: string; blob: Blob; file: File }> {
  const img = await loadImage(sourceUrl);

  const canvas = document.createElement('canvas');
  canvas.width = outputDimension;
  canvas.height = outputDimension;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  // Clear canvas
  ctx.clearRect(0, 0, outputDimension, outputDimension);

  // Define clipping path based on shape
  ctx.save();
  ctx.beginPath();

  if (shape === 'circle') {
    ctx.arc(
      outputDimension / 2,
      outputDimension / 2,
      outputDimension / 2,
      0,
      Math.PI * 2
    );
  } else if (shape === 'rounded') {
    const radius = Math.round(outputDimension * 0.2); // ~20% corner radius
    ctx.moveTo(radius, 0);
    ctx.lineTo(outputDimension - radius, 0);
    ctx.quadraticCurveTo(outputDimension, 0, outputDimension, radius);
    ctx.lineTo(outputDimension, outputDimension - radius);
    ctx.quadraticCurveTo(outputDimension, outputDimension, outputDimension - radius, outputDimension);
    ctx.lineTo(radius, outputDimension);
    ctx.quadraticCurveTo(0, outputDimension, 0, outputDimension - radius);
    ctx.lineTo(0, radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
  } else {
    // Square
    ctx.rect(0, 0, outputDimension, outputDimension);
  }

  ctx.closePath();
  ctx.clip();

  // Draw image with aspect cover math
  const imgAspect = img.width / img.height;
  let sWidth = img.width;
  let sHeight = img.height;
  let sx = 0;
  let sy = 0;

  if (imgAspect > 1) {
    // Landscape: crop sides
    sWidth = img.height;
    sx = (img.width - sWidth) / 2;
  } else if (imgAspect < 1) {
    // Portrait: crop top/bottom
    sHeight = img.width;
    sy = (img.height - sHeight) / 2;
  }

  ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, outputDimension, outputDimension);
  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to generate image blob'));
        return;
      }
      const file = new File([blob], `profile_${shape}_${Date.now()}.png`, {
        type: 'image/png',
      });
      resolve({ dataUrl, blob, file });
    }, 'image/png');
  });
}
