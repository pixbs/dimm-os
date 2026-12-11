import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

function guard(command: string) {
  return spawnSync(process.execPath, ['.claude/hooks/guard.js'], {
    input: JSON.stringify({ tool_input: { command } }),
    encoding: 'utf8',
  })
}

const version = '-H "X-GitHub-Api-Version: 2026-03-10"'

describe('the Actions policy', () => {
  it.each([
    `gh api ${version} -X POST repos/pixbs/dimm-os/actions/policies --input policy.json`,
    `gh api ${version} -X PUT repos/pixbs/dimm-os/actions/policies/29979 -f enforcement=disabled`,
    `gh api ${version} --method DELETE repos/pixbs/dimm-os/actions/policies/29979`,
  ])('refuses a write: %s', (command) => {
    const result = guard(command)
    expect(result.status).toBe(2)
    expect(result.stderr).toMatch(/the repository's rules/)
  })

  it.each([
    `gh api ${version} repos/pixbs/dimm-os/actions/policies`,
    `gh api ${version} -X GET repos/pixbs/dimm-os/actions/policies/29979`,
  ])('lets a read through: %s', (command) => {
    expect(guard(command).status).toBe(0)
  })
})
