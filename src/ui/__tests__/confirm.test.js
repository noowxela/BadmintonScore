import { describe, expect, it } from 'vitest'
import { askConfirm } from '../confirm'

describe('askConfirm', () => {
  it('resolves false when the in-app dialog is not mounted', async () => {
    await expect(askConfirm('Delete this?')).resolves.toBe(false)
  })
})
