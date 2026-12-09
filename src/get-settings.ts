import { normalizePath, parseYaml, Platform } from 'obsidian'
import renderError from './render-error'

export interface GallerySettings {
  path: string
  type: 'horizontal' | 'vertical'
  crop: boolean
  radius: number
  gutter: number | string
  sortby: 'ctime' | 'mtime' | 'name'
  sort: 'asc' | 'desc'
  sort_natural: boolean
  recursive: boolean
  mobile: number
  columns: number
  height: number
  images: string[]
}

const resolveGalleryPath = (
  filePath: string,
  rawPath: string,
  container: HTMLElement
): string => {
  const slashPath = rawPath.replace(/\\/g, '/')
  const isRelative =
    slashPath === '.' ||
    slashPath === '..' ||
    slashPath.startsWith('./') ||
    slashPath.startsWith('../')

  const stack: string[] = []
  if (isRelative) {
    const fileSegments = filePath.replace(/\\/g, '/').split('/').filter(Boolean)
    fileSegments.pop()
    stack.push(...fileSegments)
  }

  for (const seg of slashPath.split('/')) {
    if (!seg || seg === '.') continue
    if (seg === '..') {
      if (stack.length === 0) {
        const error = 'Gallery path resolves outside the vault!'
        renderError(container, error)
        throw new Error(error)
      }
      stack.pop()
    } else {
      stack.push(seg)
    }
  }

  return stack.length === 0 ? '/' : normalizePath(stack.join('/'))
}

const getSettings = (
  filePath: string,
  src: string,
  container: HTMLElement
): GallerySettings => {
  let settingsSrc: any
  try {
    settingsSrc = parseYaml(src)
  } catch {
    const error = 'Cannot parse YAML!'
    renderError(container, error)
    throw new Error(error)
  }

  if (!settingsSrc || typeof settingsSrc !== 'object' || Array.isArray(settingsSrc)) {
    const error = 'Cannot parse YAML!'
    renderError(container, error)
    throw new Error(error)
  }

  if (!settingsSrc.path || typeof settingsSrc.path !== 'string' || !settingsSrc.path.trim()) {
    const error = 'Please specify a path!'
    renderError(container, error)
    throw new Error(error)
  }

  if ('regex' in settingsSrc && settingsSrc.regex !== undefined) {
    const error = 'The "regex" setting has been removed. Use /pattern/ entries in "images" instead.'
    renderError(container, error)
    throw new Error(error)
  }

  const type = settingsSrc.type ?? 'horizontal'
  if (type !== 'horizontal' && type !== 'vertical') {
    const error = 'Invalid type! Must be "horizontal" or "vertical".'
    renderError(container, error)
    throw new Error(error)
  }

  const crop = settingsSrc.crop ?? (type === 'horizontal')
  if (typeof crop !== 'boolean') {
    const error = 'Setting "crop" must be true or false.'
    renderError(container, error)
    throw new Error(error)
  }

  const sortby = settingsSrc.sortby ?? 'ctime'
  if (sortby !== 'ctime' && sortby !== 'mtime' && sortby !== 'name') {
    const error = 'Invalid sortby! Must be "ctime", "mtime", or "name".'
    renderError(container, error)
    throw new Error(error)
  }

  const sort = settingsSrc.sort ?? 'desc'
  if (sort !== 'asc' && sort !== 'desc') {
    const error = 'Invalid sort! Must be "asc" or "desc".'
    renderError(container, error)
    throw new Error(error)
  }

  const recursive = settingsSrc.recursive ?? false
  if (typeof recursive !== 'boolean') {
    const error = 'Setting "recursive" must be true or false.'
    renderError(container, error)
    throw new Error(error)
  }

  const sortNatural = settingsSrc.sort_natural ?? settingsSrc['sort-natural'] ?? false
  if (typeof sortNatural !== 'boolean') {
    const error = 'Setting "sort_natural" must be true or false.'
    renderError(container, error)
    throw new Error(error)
  }

  let images: string[] = []
  if (settingsSrc.images !== undefined && settingsSrc.images !== null) {
    if (!Array.isArray(settingsSrc.images)) {
      const error = 'Setting "images" must be a YAML list.'
      renderError(container, error)
      throw new Error(error)
    }
    for (const item of settingsSrc.images) {
      if (typeof item !== 'string' || !item.trim()) {
        const error = 'All entries in "images" must be non-empty strings.'
        renderError(container, error)
        throw new Error(error)
      }
    }
    images = settingsSrc.images
  }

  const mobile = settingsSrc.mobile ?? 1
  const columns = Platform.isDesktop ? (settingsSrc.columns ?? 3) : mobile

  return {
    path: resolveGalleryPath(filePath, settingsSrc.path, container),
    type,
    crop,
    radius: settingsSrc.radius ?? 0,
    gutter: settingsSrc.gutter ?? 8,
    sortby,
    sort,
    sort_natural: sortNatural,
    recursive,
    mobile,
    columns,
    height: settingsSrc.height ?? 260,
    images,
  }
}

export default getSettings
