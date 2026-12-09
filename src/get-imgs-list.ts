import { App, TFolder, TFile } from 'obsidian'
import { GallerySettings } from './get-settings'
import renderError from './render-error'

export interface GalleryImage {
  name: string
  folder: string
  path: string
  uri: string
}

interface Candidate {
  file: TFile
  relPath: string
}

type ImageSlot =
  | { kind: 'unlisted'; resolved: TFile[] }
  | { kind: 'regex'; regex: RegExp; usesSubfolders: boolean; resolved: TFile[] }
  | { kind: 'literal'; relPath: string; resolved: TFile[] }

const VALID_EXTENSIONS = ['jpeg', 'jpg', 'gif', 'png', 'webp', 'tiff', 'tif']

const isValidImage = (file: unknown): file is TFile =>
  file instanceof TFile && VALID_EXTENSIONS.includes(file.extension.toLowerCase())

const getRootPrefix = (rootFolder: TFolder): string =>
  rootFolder.path === '/' || rootFolder.path === '' ? '' : `${rootFolder.path}/`

const collectCandidates = (rootFolder: TFolder, recursive: boolean): Candidate[] => {
  const rootPrefix = getRootPrefix(rootFolder)
  const results: Candidate[] = []

  const walk = (current: TFolder) => {
    for (const child of current.children) {
      if (isValidImage(child)) {
        const relPath =
          rootPrefix && child.path.startsWith(rootPrefix)
            ? child.path.slice(rootPrefix.length)
            : child.path
        results.push({ file: child, relPath })
      } else if (recursive && child instanceof TFolder) {
        walk(child)
      }
    }
  }

  walk(rootFolder)
  return results
}

const sortCandidates = (candidates: Candidate[], settings: GallerySettings): Candidate[] => {
  const collator = settings.sort_natural
    ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
    : null

  const ordered = [...candidates].sort((a, b) => {
    if (settings.sortby === 'name') {
      const segsA = a.relPath.split('/')
      const segsB = b.relPath.split('/')
      const len = Math.min(segsA.length, segsB.length)
      for (let i = 0; i < len; i++) {
        let cmp = 0
        if (collator) {
          cmp = collator.compare(segsA[i], segsB[i])
          if (cmp === 0) {
            cmp = segsA[i] < segsB[i] ? -1 : segsA[i] > segsB[i] ? 1 : 0
          }
        } else {
          const refA = segsA[i].toUpperCase()
          const refB = segsB[i].toUpperCase()
          cmp = refA < refB ? -1 : refA > refB ? 1 : 0
        }
        if (cmp !== 0) return cmp
      }
      return segsA.length - segsB.length
    }

    const refA = a.file.stat[settings.sortby]
    const refB = b.file.stat[settings.sortby]
    return refA < refB ? -1 : refA > refB ? 1 : 0
  })

  return settings.sort === 'asc' ? ordered : ordered.reverse()
}

const parseImageSlots = (entries: string[], container: HTMLElement): ImageSlot[] => {
  const slots: ImageSlot[] = []
  let unlistedCount = 0

  for (const rawEntry of entries) {
    if (rawEntry === '<UNLISTED>') {
      unlistedCount++
      if (unlistedCount > 1) {
        const error = 'Only one <UNLISTED> entry is allowed in "images".'
        renderError(container, error)
        throw new Error(error)
      }
      slots.push({ kind: 'unlisted', resolved: [] })
      continue
    }

    if (rawEntry.startsWith('/')) {
      const lastSlash = rawEntry.lastIndexOf('/')
      const flags = lastSlash > 0 ? rawEntry.slice(lastSlash + 1) : ''
      const pattern = lastSlash > 1 ? rawEntry.slice(1, lastSlash) : ''

      if (lastSlash <= 1 || !/^[imu]*$/.test(flags)) {
        const looksLikePath =
          lastSlash > 0 && !rawEntry.endsWith('/') && /\.[a-zA-Z0-9]+$/.test(flags)
        const error = looksLikePath
          ? `Image paths in "images" must be relative without a leading "/": ${rawEntry}`
          : `Invalid regex entry in "images": ${rawEntry}`
        renderError(container, error)
        throw new Error(error)
      }

      let regex: RegExp
      try {
        regex = new RegExp(pattern, flags)
      } catch {
        const error = `Invalid regex pattern in "images": ${rawEntry}`
        renderError(container, error)
        throw new Error(error)
      }

      slots.push({
        kind: 'regex',
        regex,
        usesSubfolders: pattern.includes('/'),
        resolved: [],
      })
      continue
    }

    const slashEntry = rawEntry.replace(/\\/g, '/')
    const rawSegments = slashEntry.split('/')
    if (rawSegments.includes('..')) {
      const error = `Parent directory traversal ("..") is not allowed in "images": ${rawEntry}`
      renderError(container, error)
      throw new Error(error)
    }

    const cleanSegments = rawSegments.filter(seg => seg !== '' && seg !== '.')
    if (cleanSegments.length === 0) {
      const error = `Invalid image path in "images": ${rawEntry}`
      renderError(container, error)
      throw new Error(error)
    }

    slots.push({
      kind: 'literal',
      relPath: cleanSegments.join('/'),
      resolved: [],
    })
  }

  return slots
}

const getImagesList = (
  app: App,
  container: HTMLElement,
  settings: GallerySettings
): GalleryImage[] => {
  const folder = app.vault.getAbstractFileByPath(settings.path)
  if (!(folder instanceof TFolder)) {
    const error = 'The folder doesn\'t exist, or it\'s empty!'
    renderError(container, error)
    throw new Error(error)
  }

  let sortedFiles: TFile[] = []

  if (settings.images.length === 0) {
    const pool = collectCandidates(folder, settings.recursive)
    sortedFiles = sortCandidates(pool, settings).map(c => c.file)
  } else {
    const slots = parseImageSlots(settings.images, container)
    const claimed = new Set<string>()
    const rootPrefix = getRootPrefix(folder)

    // Pass 1: exact literal paths claim their files first
    for (const slot of slots) {
      if (slot.kind !== 'literal') continue
      const targetPath = `${rootPrefix}${slot.relPath}`
      const target = app.vault.getAbstractFileByPath(targetPath)
      if (isValidImage(target) && !claimed.has(target.path)) {
        claimed.add(target.path)
        slot.resolved = [target]
      }
    }

    let flatPool: Candidate[] | null = null
    let recursivePool: Candidate[] | null = null
    const getFlatPool = () => {
      if (!flatPool) flatPool = collectCandidates(folder, false)
      return flatPool
    }
    const getRecursivePool = () => {
      if (!recursivePool) recursivePool = collectCandidates(folder, true)
      return recursivePool
    }

    // Pass 2: regex patterns claim from remaining files top-to-bottom
    for (const slot of slots) {
      if (slot.kind !== 'regex') continue
      const pool = settings.recursive || slot.usesSubfolders ? getRecursivePool() : getFlatPool()
      const matches = pool.filter(c => !claimed.has(c.file.path) && slot.regex.test(c.relPath))
      const sorted = sortCandidates(matches, settings)
      for (const m of sorted) {
        claimed.add(m.file.path)
      }
      slot.resolved = sorted.map(m => m.file)
    }

    // Pass 3: <UNLISTED> claims the remainder
    for (const slot of slots) {
      if (slot.kind !== 'unlisted') continue
      const pool = settings.recursive ? getRecursivePool() : getFlatPool()
      const remaining = pool.filter(c => !claimed.has(c.file.path))
      const sorted = sortCandidates(remaining, settings)
      for (const m of sorted) {
        claimed.add(m.file.path)
      }
      slot.resolved = sorted.map(m => m.file)
    }

    for (const slot of slots) {
      sortedFiles.push(...slot.resolved)
    }
  }

  return sortedFiles.map(file => ({
    name: file.name,
    folder: file.parent ? file.parent.path : '',
    path: file.path,
    uri: app.vault.adapter.getResourcePath(file.path),
  }))
}

export default getImagesList
