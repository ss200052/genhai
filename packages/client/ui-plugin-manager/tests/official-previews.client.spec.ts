import { afterEach, describe, expect, it, vi } from 'vitest'
import { bundledOfficialPreviews, officialPreviewFile, type OfficialPreviewMap } from '../src/client/official-previews.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('official preview convention lookup', () => {
  it('returns an empty map when the build-time define is absent and reads it when present', () => {
    expect(bundledOfficialPreviews()).toEqual({})
    const map: OfficialPreviewMap = { '@ss200052/genhai-experimental-forge-bundle': { default: true, zh: true } }
    vi.stubGlobal('__GENHAI_OFFICIAL_PREVIEWS__', map)
    expect(bundledOfficialPreviews()).toEqual(map)
  })

  it('selects preview.zh.svg for Chinese locales and falls back to preview.svg or zh-only', () => {
    const previews: OfficialPreviewMap = {
      '@ss200052/both': { default: true, zh: true },
      '@ss200052/default-only': { default: true },
      '@ss200052/zh-only': { zh: true },
      '@ss200052/empty': {},
    }
    expect(officialPreviewFile('@ss200052/both', 'zh-CN', previews)).toBe('preview.zh.svg')
    expect(officialPreviewFile('@ss200052/both', 'zh', previews)).toBe('preview.zh.svg')
    expect(officialPreviewFile('@ss200052/both', 'en-US', previews)).toBe('preview.svg')
    expect(officialPreviewFile('@ss200052/default-only', 'zh-CN', previews)).toBe('preview.svg')
    expect(officialPreviewFile('@ss200052/zh-only', 'en', previews)).toBe('preview.zh.svg')
    expect(officialPreviewFile('@ss200052/empty', 'en', previews)).toBeUndefined()
    expect(officialPreviewFile('@ss200052/unknown', 'en', previews)).toBeUndefined()
  })
})
