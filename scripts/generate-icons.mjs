import sharp from 'sharp'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const publicDir = path.join(__dirname, '../public')
const svgPath = path.join(publicDir, 'icon.svg')
const svgBuffer = fs.readFileSync(svgPath)

// 512x512 PNG for PWA / apple-touch-icon
await sharp(svgBuffer)
  .resize(512, 512)
  .png()
  .toFile(path.join(publicDir, 'icon-512.png'))
console.log('✓ icon-512.png')

// 192x192 PNG for manifest
await sharp(svgBuffer)
  .resize(192, 192)
  .png()
  .toFile(path.join(publicDir, 'icon-192.png'))
console.log('✓ icon-192.png')

// 180x180 apple-touch-icon
await sharp(svgBuffer)
  .resize(180, 180)
  .png()
  .toFile(path.join(publicDir, 'apple-touch-icon.png'))
console.log('✓ apple-touch-icon.png')

// favicon.ico — embed 16, 32, 48 as ICO
// Sharp doesn't natively write .ico, so we write a multi-size ICO manually
// by generating PNGs and packing them into ICO format
const sizes = [16, 32, 48]
const pngBuffers = await Promise.all(
  sizes.map((s) => sharp(svgBuffer).resize(s, s).png().toBuffer())
)

// Build ICO manually: header + directory + image data
const numImages = pngBuffers.length
const HEADER_SIZE = 6
const DIR_ENTRY_SIZE = 16
const dirOffset = HEADER_SIZE + DIR_ENTRY_SIZE * numImages

let imageOffset = dirOffset
const entries = pngBuffers.map((buf, i) => {
  const size = sizes[i]
  const entry = { size, buf, offset: imageOffset }
  imageOffset += buf.length
  return entry
})

const totalSize = imageOffset
const ico = Buffer.alloc(totalSize)

// ICO header
ico.writeUInt16LE(0, 0)       // reserved
ico.writeUInt16LE(1, 2)       // type: 1 = ICO
ico.writeUInt16LE(numImages, 4)

// Directory entries
entries.forEach((e, i) => {
  const base = HEADER_SIZE + i * DIR_ENTRY_SIZE
  ico.writeUInt8(e.size === 256 ? 0 : e.size, base)     // width (0 = 256)
  ico.writeUInt8(e.size === 256 ? 0 : e.size, base + 1) // height
  ico.writeUInt8(0, base + 2)   // color count
  ico.writeUInt8(0, base + 3)   // reserved
  ico.writeUInt16LE(1, base + 4) // color planes
  ico.writeUInt16LE(32, base + 6) // bits per pixel
  ico.writeUInt32LE(e.buf.length, base + 8)  // image size
  ico.writeUInt32LE(e.offset, base + 12)     // image offset
})

// Image data
entries.forEach((e) => {
  e.buf.copy(ico, e.offset)
})

fs.writeFileSync(path.join(publicDir, 'favicon.ico'), ico)
console.log('✓ favicon.ico (16×16, 32×32, 48×48)')

// Also overwrite the existing favicon.svg with the new one (already done)
console.log('\nAll icons generated successfully.')
