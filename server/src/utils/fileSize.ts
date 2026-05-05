import { readdir, stat } from 'fs/promises';
import { join } from 'path';

export async function getDirSize(dir: string): Promise<number> {
  let size = 0;
  try {
    const files = await readdir(dir, { withFileTypes: true });
    for (const file of files) {
      const path = join(dir, file.name);
      if (file.isDirectory()) {
        size += await getDirSize(path);
      } else {
        size += (await stat(path)).size;
      }
    }
  } catch (error) {
    // If directory doesn't exist, return 0
    return 0;
  }
  return size;
}

export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
