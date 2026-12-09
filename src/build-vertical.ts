import { GalleryImage } from './get-imgs-list'
import { GallerySettings } from './get-settings'

const buildVertical = (
  container: HTMLElement,
  imagesList: GalleryImage[],
  settings: GallerySettings
) => {
  // inject the gallery wrapper
  const gallery = container.createEl('div')
  gallery.addClass('grid-wrapper')
  gallery.style.lineHeight = '0px'
  gallery.style.columnCount = `${settings.columns}`
  gallery.style.columnGap = `${settings.gutter}px`

  // inject and style images
  imagesList.forEach(file => {
    const figure = gallery.createEl('div')
    figure.addClass('grid-item')
    figure.style.marginBottom = `${settings.gutter}px`
    figure.style.width = '100%'
    figure.style.breakInside = 'avoid'
    figure.style.cursor = 'pointer'
    figure.setAttribute('data-name', file.name)
    figure.setAttribute('data-folder', file.folder)
    figure.setAttribute('data-src', file.uri)

    const img = figure.createEl('img')
    img.style.display = 'block'
    img.style.width = '100%'

    if (settings.crop) {
      figure.style.height = `${settings.height}px`
      figure.style.overflow = 'hidden'
      figure.style.borderRadius = `${settings.radius}px`
      img.style.height = '100%'
      img.style.objectFit = 'cover'
      img.style.borderRadius = '0px'
    } else {
      figure.style.height = 'auto'
      img.style.height = 'auto'
      img.style.borderRadius = `${settings.radius}px`
    }

    img.src = file.uri
  })

  return gallery
}

export default buildVertical
