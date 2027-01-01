import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { app, BrowserWindow, Menu, net, protocol, session } from 'electron'
import { APP_NAME } from './app-info'
import { resolveAppFile } from './app-protocol'

const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ')

app.setName(APP_NAME)
// Electron's default menu is English only.
Menu.setApplicationMenu(null)

// Must happen before the app is ready. A standard scheme is needed for localStorage.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true } }])

app.on('web-contents-created', (_event, contents) => {
  contents.on('will-navigate', (event) => event.preventDefault())
  contents.on('will-frame-navigate', (event) => event.preventDefault())
  contents.on('will-redirect', (event) => event.preventDefault())
  contents.on('will-attach-webview', (event) => event.preventDefault())
  contents.setWindowOpenHandler(() => ({ action: 'deny' }))
})

app.on('window-all-closed', () => app.quit())

async function serveInterface(request: Request): Promise<Response> {
  const file = request.method === 'GET' ? resolveAppFile(path.join(__dirname, '../renderer'), request.url) : null
  if (!file) return new Response(null, { status: 403 })
  try {
    const response = await net.fetch(pathToFileURL(file).toString())
    const headers = new Headers(response.headers)
    headers.set('Content-Security-Policy', CSP)
    return new Response(response.body, { status: response.status, headers })
  } catch {
    return new Response(null, { status: 404 })
  }
}

void app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false))
  session.defaultSession.setPermissionCheckHandler(() => false)
  protocol.handle('app', serveInterface)

  // The --lang switch wins over the operating system's preferred language.
  const systemLanguage = app.commandLine.getSwitchValue('lang') || (app.getPreferredSystemLanguages()[0] ?? '')

  const window = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      additionalArguments: [`--system-language=${systemLanguage}`],
    },
  })
  void window.loadURL('app://bundle/index.html')
})
