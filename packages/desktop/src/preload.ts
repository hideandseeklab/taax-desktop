import { contextBridge } from 'electron'

const prefix = '--system-language='
const argument = process.argv.find((value) => value.startsWith(prefix))

contextBridge.exposeInMainWorld('systemLanguage', argument?.slice(prefix.length) ?? '')
