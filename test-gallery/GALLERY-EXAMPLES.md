# Test Gallery Examples

Drop `test-gallery/` into an Obsidian vault (or open this folder inside a vault) to visually exercise the gallery behaviors below.

## 1. Flat Default (Direct files only, natural filename sort)

```img-gallery
path: ./
type: horizontal
height: 180
sortby: name
sort: asc
sort_natural: true
```

## 2. ASCII vs Natural Filename Sort (`img10` before `img2`)

```img-gallery
path: ./
type: horizontal
height: 180
sortby: name
sort: asc
sort_natural: false
images:
  - /^img\d+\.png$/
```

## 3. Pin Top and Bottom with `<UNLISTED>`

Pins `cover.png` first and `credits.jpg` last, with all remaining root images sorted naturally in the middle:

```img-gallery
path: ./
type: horizontal
height: 180
sortby: name
sort: asc
sort_natural: true
images:
  - cover.png
  - <UNLISTED>
  - credits.jpg
```

## 4. Explicit Subfolder Paths + Subfolder Regex Buckets (`recursive: false`)

Even with `recursive: false`, explicit subfolder files and `/pattern/` entries containing `/` reach into subfolders, and literal bottom-pins take precedence over earlier regexes:

```img-gallery
path: ./
type: horizontal
height: 180
sortby: name
sort: asc
sort_natural: true
images:
  - cover.png
  - aaa/aaa/aaa/aaa-deep-1.png
  - /^ccc\/2026\/2026-.*/
  - /^bbb\/.*/
  - bbb/bbb/bbb/bbb-deep.png
  - credits.jpg
```

## 5. Full Recursive Tree (`recursive: true`) with Vertical Masonry

Walks `aaa`, `aaa/aaa`, `aaa/aaa/aaa`, `bbb/...`, and `ccc/...` recursively while keeping `cover.png` pinned first and `credits.jpg` pinned last:

```img-gallery
path: ./
type: vertical
columns: 4
sortby: name
sort: asc
sort_natural: true
recursive: true
images:
  - cover.png
  - <UNLISTED>
  - credits.jpg
```

## 6. Full Recursive Tree (`recursive: true`) with Horizontal Masonry

Same recursive tree, sorting, and top/bottom pins as above, rendered in horizontal masonry (`crop: true` by default):

```img-gallery
path: ./
type: horizontal
height: 180
sortby: name
sort: asc
sort_natural: true
recursive: true
images:
  - cover.png
  - <UNLISTED>
  - credits.jpg
```

## 7. Horizontal Masonry Uncropped (`crop: false`)

Disables row-stretching/cropping in horizontal mode so every image renders in full at `height: 180` and its natural proportional width:

```img-gallery
path: ./
type: horizontal
crop: false
height: 180
sortby: name
sort: asc
sort_natural: true
```

## 8. Vertical Masonry Uniform Cropped Tiles (`crop: true`)

Locks every column tile in vertical mode to a uniform `height: 200` box, cropping edges evenly:

```img-gallery
path: ./
type: vertical
crop: true
columns: 4
height: 200
sortby: name
sort: asc
sort_natural: true
```
