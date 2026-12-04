import {randomBytes} from 'node:crypto'
import {defineConfig, mergeConfig} from 'vite'

import base from '../../../vite.config.ts'

export default defineConfig(env => {
  // Vite uses the nonce for its inline React Refresh preamble.
  const nonce = randomBytes(16).toString('base64')
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ')
  const headers = {'Content-Security-Policy': policy}

  return mergeConfig(base(env), {html: {cspNonce: nonce}, server: {headers}})
})
