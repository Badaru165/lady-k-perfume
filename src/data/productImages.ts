// Finds product photos automatically.
// Put a photo in src/assets (or src/assets/products) and name it after the
// perfume, for example velvet-rose.jpg. No other code needs to change.
const files = import.meta.glob<string>(
  [
    '../assets/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
    '../assets/products/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
  ],
  { eager: true, import: 'default' },
)

// '../assets/products/velvet-rose.jpg' -> 'velvet-rose'
function nameOf(path: string): string {
  const file = path.split('/').pop() ?? ''
  return file.replace(/\.[^.]+$/, '').toLowerCase()
}

const imagesByName: Record<string, string> = {}

for (const [path, url] of Object.entries(files)) {
  imagesByName[nameOf(path)] = url
}

// 'Velvet Rose' -> 'velvet-rose'
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function findProductImage(name: string): string | undefined {
  return imagesByName[slugify(name)]
}