import {spawnSync} from 'node:child_process'
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'

const script = fileURLToPath(new URL('../../../scripts/write-test-license-env.ts', import.meta.url))

describe('write-test-license-env', () => {
  let repoDir: string

  beforeEach(async () => {
    repoDir = await mkdtemp(join(tmpdir(), 'formengine-test-license-env-'))
  })

  afterEach(async () => {
    await rm(repoDir, {recursive: true, force: true})
  })

  const run = (env: NodeJS.ProcessEnv = {}) =>
    spawnSync(process.execPath, [script], {
      cwd: repoDir,
      encoding: 'utf8',
      env: {
        ...process.env,
        NODE_OPTIONS: '',
        FORMENGINE_TEST_LICENSE_KEY: '',
        FORMENGINE_TEST_LICENSE_KEYS_JSON: '',
        FORMENGINE_FORMS_WITH_VERSIONS_LICENSE_KEY: '',
        ...env,
      },
    })

  it('writes a clean environment file when CI provides no test licenses', async () => {
    const envFile = join(repoDir, '.env')
    await writeFile(envFile, 'FORMENGINE_TEST_LICENSE_KEY=old-fixture\n')

    const result = run()

    expect(result.status, result.stderr).toBe(0)
    expect(await readFile(envFile, 'utf8')).not.toContain('FORMENGINE_TEST_LICENSE_')
  })

  it('writes the standalone test key when the matrix is absent', async () => {
    const result = run({FORMENGINE_TEST_LICENSE_KEY: 'test-fixture'})

    expect(result.status, result.stderr).toBe(0)
    expect(await readFile(join(repoDir, '.env'), 'utf8')).toContain("FORMENGINE_TEST_LICENSE_KEY='test-fixture'")
  })

  it('validates a provided matrix even when the standalone key is absent', async () => {
    const fixtureDir = join(repoDir, 'tests/common')
    await mkdir(fixtureDir, {recursive: true})
    await writeFile(join(fixtureDir, 'test-licenses.ts'), 'export const testLicense = __FORMENGINE_TEST_LICENSE_testLicense__\n')

    const result = run({FORMENGINE_TEST_LICENSE_KEYS_JSON: '{"keys":{}}'})

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('FORMENGINE_TEST_LICENSE_KEYS_JSON missing non-empty keys for: testLicense')
  })
})
