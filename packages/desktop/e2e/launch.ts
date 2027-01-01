import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { _electron as electron } from 'playwright'

const desktopDir = path.resolve(import.meta.dirname, '..')

/** A throwaway user-data folder, so tests never touch the real one. */
export const createUserData = () => mkdtemp(path.join(tmpdir(), 'e2e-'))
export const removeUserData = (dir: string) => rm(dir, { recursive: true, force: true, maxRetries: 5 })

/** Starts the built application. `--lang` forces the system language. */
export async function launch(userData: string, language: string) {
  const app = await electron.launch({
    args: [desktopDir, `--lang=${language}`, `--user-data-dir=${userData}`],
  })
  const page = await app.firstWindow()
  await page.waitForLoadState()
  return { app, page }
}
