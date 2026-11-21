// Finds the site's own pictures in src/assets (and any folder inside it).
// A picture whose name STARTS with "brand" is used on the homepage and the
// About page: brand.jpg, brand-image.png, Brand Image.webp... all work.
// A picture whose name starts with "about" is used on the About page only.
const files = import.meta.glob<string>(
  '../assets/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' },
)

// '../assets/Brand Image.JPG' -> 'brand-image'
function nameOf(path: string): string {
  const file = path.split('/').pop() ?? ''
  return file
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
}

const images = Object.entries(files).map(([path, url]) => ({
  name: nameOf(path),
  url,
}))

// While you work (not on the live site), the browser console lists what was found.
if (import.meta.env.DEV) {
  console.log(
    'Pictures found in src/assets:',
    images.map((image) => image.name),
  )
}

export function findSiteImage(name: string): string | undefined {
  const wanted = name.toLowerCase()

  const exact = images.find((image) => image.name === wanted)
  if (exact) return exact.url

  return images.find((image) => image.name.startsWith(wanted))?.url
}

export const brandImage = findSiteImage('brand')
export const aboutImage = findSiteImage('about') ?? brandImage