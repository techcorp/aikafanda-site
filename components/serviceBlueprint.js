// Draw each service as a sampled outline so the same particles can assemble
// and disperse reversibly as the visitor scrolls.
export function createBlueprint(canvas, index) {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  const mask = document.createElement('canvas')
  mask.width = 640
  mask.height = 440
  const pen = mask.getContext('2d', { willReadFrequently: true })
  if (!pen) return () => {}
  pen.strokeStyle = '#fff'
  pen.fillStyle = '#fff'
  pen.lineWidth = 2.5
  pen.lineCap = 'round'
  function box(x, y, width, height, radius = 12) {
    pen.beginPath()
    pen.roundRect(x, y, width, height, radius)
    pen.stroke()
  }
  function line(points) {
    pen.beginPath()
    points.forEach(([x, y]) => pen.lineTo(x, y))
    pen.stroke()
  }
  function text(value, x, y, size = 15) {
    pen.font = '500 ' + size + 'px Arial'
    pen.fillText(value, x, y)
  }
  if (index === 0) {
    box(70, 75, 500, 290, 15)
    line([[70, 112], [570, 112]])
    for (let i = 0; i < 3; i++) box(87 + i * 15, 90, 4, 4, 2)
    text('YOUR BRAND', 100, 145, 12)
    line([[395, 143], [440, 143]])
    line([[465, 143], [535, 143]])
    text('Built around', 104, 213, 28)
    text('your business.', 104, 249, 28)
    box(104, 279, 133, 29, 14)
    text('Explore', 145, 299, 12)
    for (let i = 0; i < 3; i++) box(357 + i * 22, 177 + i * 19, 103, 103, 28)
    line([[94, 338], [545, 338]])
  } else if (index === 1) {
    const centers = [136, 320, 504]
    centers.forEach((x, i) => {
      box(x - 47, 149, 94, 94, 23)
      text(['IN', 'ROUTE', 'CRM'][i], x - [11, 24, 20][i], 204, 16)
      if (i < 2) line([[x + 47, 196], [x + 137, 196]])
      text(['New enquiry', 'Process & assign', 'Follow-up'][i], x - 42, 272, 12)
    })
    line([[320, 243], [320, 314], [405, 314]])
    box(405, 291, 155, 47)
    text('Task scheduled', 427, 321, 13)
  } else if (index === 2) {
    box(145, 51, 350, 333, 22)
    text('Customer support', 171, 91, 17)
    line([[166, 109], [474, 109]])
    box(251, 133, 218, 49, 17)
    text('Can I change my order?', 266, 163, 14)
    box(170, 204, 242, 72, 17)
    text('Of course. Send your order', 186, 232, 14)
    text('number and I can help.', 186, 254, 14)
    box(333, 301, 136, 42, 17)
    text('Order #1024', 353, 327, 14)
    for (let i = 0; i < 3; i++) box(184 + i * 15, 323, 4, 4, 2)
  } else {
    box(214, 25, 212, 389, 32)
    box(225, 37, 190, 365, 24)
    box(290, 48, 61, 12, 6)
    text('Your day, organised.', 245, 110, 17)
    box(242, 135, 156, 100, 14)
    text('Tasks completed', 257, 159, 12)
    text('12 / 16', 257, 194, 27)
    line([[257, 216], [380, 216]])
    for (let i = 0; i < 3; i++) {
      box(245, 259 + i * 34, 11, 11, 3)
      line([[270, 265 + i * 34], [385 - i * 15, 265 + i * 34]])
    }
    line([[292, 384], [349, 384]])
  }
  const pixels = pen.getImageData(0, 0, 640, 440).data
  const points = []
  for (let y = 0; y < 440; y += 2) {
    for (let x = 0; x < 640; x += 2) {
      if (pixels[(y * 640 + x) * 4 + 3] < 90) continue
      const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
      const noise = seed - Math.floor(seed)
      const angle = noise * Math.PI * 2
      points.push({ x, y, startX: 320 + Math.cos(angle) * (180 + noise * 120),
        startY: 220 + Math.sin(angle) * (110 + noise * 100), delay: noise * .2 })
    }
  }
  const ratio = Math.min(devicePixelRatio || 1, 2)
  canvas.width = Math.round(canvas.clientWidth * ratio)
  canvas.height = Math.round(canvas.clientHeight * ratio)
  context.setTransform(canvas.width / 640, 0, 0, canvas.height / 440, 0, 0)
  return progress => {
    context.clearRect(0, 0, 640, 440)
    const glow = context.createRadialGradient(320, 225, 12, 320, 225, 250)
    glow.addColorStop(0, '#7250bd25')
    glow.addColorStop(1, '#7250bd00')
    context.fillStyle = glow
    context.fillRect(0, 0, 640, 440)
    context.globalAlpha = .6
    context.strokeStyle = '#a487cf'
    context.lineWidth = .6
    context.beginPath()
    context.ellipse(320, 411, 210, 17, 0, 0, Math.PI * 2)
    context.stroke()
    for (const point of points) {
      const formed = Math.min(1, Math.max(0, (progress - point.delay) / (1 - point.delay)))
      const ease = 1 - Math.pow(1 - formed, 3)
      const x = point.startX + (point.x - point.startX) * ease
      const y = point.startY + (point.y - point.startY) * ease
      context.globalAlpha = .15 + formed * .85
      context.fillStyle = point.delay < .025 ? '#ffd39a' : '#d3c2ff'
      context.fillRect(x, y, 1.55, 1.55)
    }
    context.globalAlpha = 1
  }
}
