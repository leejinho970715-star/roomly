// Copy the WebGL frame synchronously before the browser clears its buffer.
export async function saveView(view, type) {
  const canvas = document.createElement('canvas')
  canvas.width = view.width
  canvas.height = view.height
  const context = canvas.getContext('2d')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(view, 0, 0)
  const mime = type === 'pdf' ? 'image/jpeg' : 'image/png'
  const image = await new Promise(resolve => canvas.toBlob(resolve, mime, .96))
  if (!image || image.type !== mime) throw new Error('Image encoding failed')
  return type === 'pdf' ? imagePage(image, canvas.width, canvas.height) : image
}

// One JPEG on a page with the same aspect ratio. PDF offsets are byte positions.
function imagePage(image, width, height) {
  const scale = 842 / Math.max(width, height)
  const w = Math.round(width * scale)
  const h = Math.round(height * scale)
  const commands = `q ${w} 0 0 ${h} 0 0 cm /View Do Q\n`
  const parts = ['%PDF-1.4\n']
  const offsets = []
  let position = parts[0].length
  function object(...body) {
    offsets.push(String(position).padStart(10, '0') + ' 00000 n \n')
    const block = new Blob([`${offsets.length} 0 obj\n`, ...body, '\nendobj\n'])
    position += block.size
    parts.push(block)
  }
  object('<< /Type /Catalog /Pages 2 0 R >>')
  object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}]
    /Resources << /XObject << /View 4 0 R >> >> /Contents 5 0 R >>`)
  object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height}
    /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.size} >>
stream\n`, image, '\nendstream')
  object(`<< /Length ${commands.length} >>\nstream\n${commands}endstream`)
  parts.push('xref\n0 6\n0000000000 65535 f \n', ...offsets,
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${position}\n%%EOF\n`)
  return new Blob(parts, {type: 'application/pdf'})
}
