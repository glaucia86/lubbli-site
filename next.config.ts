import type { NextConfig } from 'next'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// Files under public/ keep their names across static Pages deployments.
const assets = join(process.cwd(), 'public', 'assets')
const audioVersions = Object.fromEntries(
  readdirSync(assets)
    .filter((file) => /\.(wav|mp3)$/.test(file))
    .map((file) => [
      file,
      createHash('sha256')
        .update(readFileSync(join(assets, file)))
        .digest('hex')
        .slice(0, 12),
    ]),
)

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  env: { NEXT_PUBLIC_AUDIO_VERSIONS: JSON.stringify(audioVersions) },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? '/lubbli-site',
  devIndicators: false,
}

export default config
