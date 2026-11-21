const MAX_IMAGE_EDGE = 1440;

export async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Camera access is not available in this browser or page context. Use HTTPS or localhost on a supported browser.');
  }
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1440 }, height: { ideal: 1080 } }
  });
}

export function stopCamera(stream) {
  if (!stream) return;
  for (const track of stream.getTracks()) track.stop();
}

function canvasFromImage(image) {
  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d', { alpha: false });
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function captureFrame(video) {
  if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
    throw new Error('The camera is not ready yet. Wait for the preview, then capture again.');
  }
  const canvas = canvasFromImage(video);
  return canvas.toDataURL('image/jpeg', 0.84);
}

export async function readImageFile(file) {
  if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type)) {
    throw new Error('Choose a JPEG, PNG or WebP image.');
  }
  if (file.size > 12 * 1024 * 1024) throw new Error('Choose an image smaller than 12 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = canvasFromImage(bitmap);
    return canvas.toDataURL('image/jpeg', 0.84);
  } finally {
    bitmap.close?.();
  }
}
