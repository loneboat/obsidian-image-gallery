import { GalleryImage } from './get-imgs-list'
import { GallerySettings } from './get-settings'

const buildHorizontal = (
  container: HTMLElement,
  imagesList: GalleryImage[],
  settings: GallerySettings
) => {
  // inject the gallery wrapper
  const gallery = container.createEl('div')
  gallery.addClass('grid-wrapper')
  gallery.style.display = 'flex'
  gallery.style.flexWrap = 'wrap'
  gallery.style.marginRight = `-${settings.gutter}px`

  // inject and style images
  imagesList.forEach(file => {
    const figure = gallery.createEl('figure')
    figure.addClass('grid-item')
    figure.style.margin = `0px ${settings.gutter}px ${settings.gutter}px 0px`
    figure.style.width = 'auto'
    figure.style.height = `${settings.height}px`
    figure.style.borderRadius = `${settings.radius}px`
    figure.style.overflow = 'hidden'
    figure.style.cursor = 'pointer'
    figure.setAttribute('data-name', file.name)
    figure.setAttribute('data-folder', file.folder)
    figure.setAttribute('data-src', file.uri)

    const img = figure.createEl('img')
    img.style.display = 'block'
    img.style.height = '100%'
    img.style.borderRadius = '0px'

    if (settings.crop) {
      figure.style.flex = '1 0 auto'
      img.style.objectFit = 'cover'
      img.style.width = '100%'
    } else {
      figure.style.flex = '0 1 auto'
      figure.style.maxWidth = `calc(100% - ${settings.gutter}px)`
      img.style.objectFit = 'contain'
      img.style.width = 'auto'
      img.style.maxWidth = '100%'
    }

    img.src = file.uri
  })

  return gallery
}

export default buildHorizontal
