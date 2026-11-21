const MAX_SIDE = 1000 // the longest side, in pixels
const QUALITY = 0.82

// Reads a photo the admin chose and returns a smaller version as a text
// address (a "data URL") that can be saved in the browser.
export function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file.'))
      return
    }

    const reader = new FileReader()

    reader.onerror = () => reject(new Error('Could not read that file.'))

    reader.onload = () => {
      const image = new Image()

      image.onerror = () => reject(new Error('That file is not a valid image.'))

      image.onload = () => {
        const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)

        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('Could not process that image.'))
          return
        }

        // A white background, because JPEG cannot be transparent.
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)

        resolve(canvas.toDataURL('image/jpeg', QUALITY))
      }

      image.src = String(reader.result)
    }

    reader.readAsDataURL(file)
  })
}