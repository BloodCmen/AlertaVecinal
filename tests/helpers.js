import { readFileSync } from 'node:fs'
export const readJSONFile = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'))
export const readText = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
