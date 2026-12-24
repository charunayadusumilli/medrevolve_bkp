// Real file download for insurance card / policy documents.
// The files live on a different origin (media.base44.com, signed URLs), where
// the browser IGNORES the <a download> attribute and would just open the image.
// Fetching the bytes and saving them through a blob URL is what actually
// downloads the file. If the fetch is blocked, fall back to opening the file.
export async function downloadFile(url, baseName = 'medrevolve-document') {
  const u = String(url || '').trim();
  if (!u) return false;
  const path = u.split('?')[0].split('#')[0];
  const found = (path.match(/\.(pdf|png|jpe?g|webp)$/i) || [])[1] || '';
  const ext = found ? (found.toLowerCase() === 'jpeg' ? 'jpg' : found.toLowerCase()) : '';
  const filename = ext ? baseName + '.' + ext : baseName;
  try {
    const res = await fetch(u);
    if (!res.ok) throw new Error('Download failed');
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
    return true;
  } catch (e) {
    window.open(u, '_blank', 'noopener');
    return false;
  }
}