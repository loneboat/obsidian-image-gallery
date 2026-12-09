![Obsidian Image Gallery](assets/obsidian-image-gallery-header.jpg)

# Obsidian Image Gallery
Obsidian Image Gallery is a zero setup masonry image gallery for [Obsidian](https://obsidian.md/).

**Table of Contents**
- [Requirements](#requirements)
- [Usage](#usage)
- [Settings](#settings)
- [Notes](#notes)
- [Examples](#examples)
- [Acknowledgments](#acknowledgments)
- [License](#license)
- [Contacts](#contacts)

## Requirements

- [Obsidian](https://obsidian.md/) `(ver >= 1.1.8)`
- A folder(s) of local images located somewhere in your vault

## Installation

Obsidian Image Gallery can be installed from within Obsidian, as for [every other community plugin](https://help.obsidian.md/Advanced+topics/Community+plugins#Discover+and+install+community+plugins).

## Usage

To create a dynamic gallery, add one of the following code blocks to a note (make sure to customize the path!):

For a horizontal masonry:
````
```img-gallery
path: Attachments/Folder
type: horizontal
```
````

For a vertical masonry:
````
```img-gallery
path: Attachments/Folder
type: vertical
```
````

Take a look at [settings](#settings) to see how to tweak some properties of the gallery; the examples available above are the most minimal configuration possible.

In *[Live Preview](https://help.obsidian.md/Live+preview+update)* mode, the gallery will be generated after moving the cursor outside the code block. Using the regular *Source Mode*, press `cmd+e` (or `ctrl+e`) to trigger Obsidian's Note Preview.

![Obsidian Image Gallery - Animation](assets/obsidian-image-gallery.gif)

`1.1.1` introduces a lightbox view accessible by clicking on any image part of the gallery. Then, if you need to, click the button on the top right to open the original image in a new tab.

![Obsidian Image Gallery - Animation](assets/obsidian-image-gallery-lightbox.jpg)

## Settings

Settings can be customized in any order, in `yaml` syntax (standard YAML `#` comments are supported anywhere in the block, including inside the `images` list; unknown keys other than the removed `regex` key are also ignored). Optional properties default to the values outlined in the tables below:

| Option         | Default                                      | Alternatives                         | Required | Description                                                                          |
| -------------- | -------------------------------------------- | ------------------------------------ | -------- | ------------------------------------------------------------------------------------ |
| `path`         | -                                            | -                                    | Yes      | Path relative to vault root (or `./` / `../` relative to the note)                   |
| `type`         | `horizontal`                                 | `vertical`                           | No       | Type of masonry                                                                      |
| `crop`         | `true` (`horizontal`), `false` (`vertical`)  | `true`, `false`                      | No       | Zoom/crop tiles to uniform edges (`true`) or show full uncropped images (`false`)    |
| `height`       | `260`                                        | (any number)                         | No       | Row height in px (`horizontal`), or uniform tile height in px (`vertical` + `crop: true`) |
| `gutter`       | `8`                                          | (any number)                         | No       | Spacing in px between the images                                                     |
| `radius`       | `0`                                          | (any number)                         | No       | Border radius in px of the images                                                    |
| `sortby`       | `ctime`                                      | `mtime`, `name`                      | No       | Sort images by                                                                       |
| `sort`         | `desc`                                       | `asc`                                | No       | Order of sorting                                                                     |
| `sort_natural` | `false`                                      | `true`                               | No       | Natural numeric order when `sortby: name` (`img2` before `img10`)                    |
| `recursive`    | `false`                                      | `true`                               | No       | Walk subfolders under `path` for default, `<UNLISTED>`, and regexes                  |
| `images`       | `[]`                                         | YAML list of paths, `/regex/`, token | No       | Explicit ordering, pinning, subfolder paths, and `/pattern/` buckets                 |

Options applicable only for `type=vertical`:

| Option    | Default | Alternatives | Required | Description                   |
| --------- | ------- | ------------ | -------- | ----------------------------- |
| `columns` | `3`     | (any number) | No       | Number of columns for desktop |
| `mobile`  | `1`     | (any number) | No       | Number of columns for mobile  |

### `crop` Behavior (`horizontal` vs `vertical`)

When `crop` is omitted, each layout uses its classic default. Setting `crop` explicitly flips how tiles fit their images:

- **`type: horizontal`**:
  - **`crop: true` (default)**: Rows have a fixed `height` (default `260`px), and cards on each row expand wider so the row's right edge sits flush with the gallery container. Images zoom to cover the widened box, cropping top/bottom edges evenly.
  - **`crop: false`**: Disables horizontal row-stretching. Every image renders at the exact row `height` and its natural proportional width, showing 100% of the image uncropped (leaving any unused space at the right end of each row).
- **`type: vertical`**:
  - **`crop: false` (default)**: Every image scales proportionally to fill 100% of its column width while adjusting its card height automatically, showing 100% of the image uncropped.
  - **`crop: true`**: Locks every card in the columns to a uniform tile `height` (default `260`px, configurable via `height`). Images zoom to cover that fixed box, cropping edges evenly so every tile across the columns has identical dimensions.

### `images` List Syntax

Entries in `images` are rendered in listed order and support three entry types:

1. **Literal relative path** (`cover.png` or `sub/photo.jpg`): Always allowed inside `path` (even when `recursive: false`). Parent traversal (`..`) is rejected.
2. **Inline regex** (`/pattern/` or `/pattern/i`): Expands in place to matching unclaimed images (sorted by `sortby`/`sort`/`sort_natural`). Walks subfolders when `recursive: true` or when the pattern contains `/`.
3. **`<UNLISTED>`** (at most one allowed): Expands in place to all remaining unclaimed images (flat or recursive per `recursive`), sorted by `sortby`/`sort`/`sort_natural`.

Claim priority guarantees each file appears at most once: literal paths claim first (so bottom-pinned files aren't swallowed by earlier regexes), then `/pattern/` entries top-to-bottom, then `<UNLISTED>`.

Example pinning top and bottom items around naturally sorted middle images:
````
```img-gallery
path: ./photos
sortby: name
sort: asc
sort_natural: true
images:
  # Pin hero image first, followed by 2026 highlights
  - cover.jpg
  - /^2026-highlights\/.*/
  # Everything else, sorted naturally
  - <UNLISTED>
  - credits.jpg
```
````


## Notes:
- For `path` there is no need to specify the name of the vault
- As mentioned in the [Requirements](#requirements) section, only local images are accepted. This plugin was designed with a specific use case in mind: create a gallery from a folder of images with as little setup as possible.
- Make sure the images to embed have a reasonable size: generating a masonry with 60 4k photos will most likely slow down the app to a crawl!

An additional note about the orientation of the masonry vs. the distribution of its images: [until a true masonry layout](https://drafts.csswg.org/css-grid-3/) is available for native `css` grids, the sorting of the vertical version is a hit or miss. This is because the flow of its elements goes from top to bottom (see [this article](https://css-tricks.com/piecing-together-approaches-for-a-css-masonry-layout) for more info about it.) If sorting is critical, please rely on the horizontal version; its images are sometimes cropped, but their ordering is way more intuitive.

## Examples:
![Obsidian Image Gallery - Examples](assets/obsidian-image-gallery-examples.jpg)

## Changelog

`1.2.0`
  - Changed: Removed standalone `regex` setting in favor of `/pattern/` entries directly inside `images`.
  - New: `<UNLISTED>` token in `images` for pinning specific files/patterns to the top or bottom around auto-sorted directory contents.
  - New: Subfolder path support in `images` (`sub/photo.jpg` and `/^sub\/.*/`), blocking `..` parent traversal.
  - New: `recursive` boolean setting (default `false`) to walk subfolders under `path`.
  - New: `sort_natural` boolean setting (default `false`) for natural numeric filename sorting (`img2` before `img10`).
  - New: `crop` boolean setting (defaults to `true` for `horizontal` and `false` for `vertical`) to toggle between cropped flush/uniform tiles and full uncropped images in both layouts.
  - Fixed: Cross-platform/mobile POSIX path resolution without Node `path`, case-insensitive image extensions (`.JPG`/`.PNG`), `data-folder` DOM attribute, scoped `app` reference in lightbox open-file button, and gallery `type` validation.

`1.1.2`
  - Changed: "path" setting can now be relative to the current file's directory. To do this, prefix 
             the path with "./" or "../".

  - New: "images" setting. Accepts a YAML list of filenames. If this value is provided, only these 
         files will be displayed from the directory. When provided. Overrides any specified sorting 
         order, in favor of the order of the list.

  - New: "regex" setting. Accepts a YAML list of regular expression strings. If this value is provided, 
         only filenames that match AT LEAST ONE of the expressions will be displayed.

`1.1.1`
  - fixed bug for the "open image in new tab" feature

`1.1.0`
  - fixed alphabetical sorting
  - introduced lightbox for both desktop and mobile
  - added a "open image in new tab" button available in the lightbox
  - fixed the casing of README.md to let Obsidian retrieve the correct file

## Acknowledgments
All photos in the header are by various photographers and available on [Unsplash](https://unsplash.com/s/photos/architecture).

## License
![https://github.com/lucaorio/obsidian-image-gallery/blob/master/license](https://img.shields.io/badge/license-MIT-blue.svg)

## Contacts
- Twitter: [@lucaorio_](http://twitter.com/@lucaorio_)
- Website: [lucaorio.com](http://lucaorio.com)
- Email: [luca.o@me.com](mailto:luca.o@me.com)
