import path from 'node:path'

/** Returns the file an app:// URL stands for, or null if it must be refused. */
export function resolveAppFile(root: string, url: string): string | null {
  const { host, pathname } = new URL(url)
  if (host !== 'bundle') return null
  let decoded: string
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return null
  }
  // Backslashes, drive letters and NUL never occur in the names of built files.
  if (/[\\:\0]/.test(decoded)) return null
  const file = path.resolve(root, `.${decoded}`)
  const relative = path.relative(root, file)
  const inside = relative && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative)
  return inside ? file : null
}
