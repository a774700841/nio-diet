const STICKER_MAX = 560

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('image load failed'))
    image.src = src
  })
}

function rgbToLab(r, g, b) {
  const linear = (value) => {
    const v = value / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  const x0 = (linear(r) * 0.4124 + linear(g) * 0.3576 + linear(b) * 0.1805) / 0.95047
  const y0 = linear(r) * 0.2126 + linear(g) * 0.7152 + linear(b) * 0.0722
  const z0 = (linear(r) * 0.0193 + linear(g) * 0.1192 + linear(b) * 0.9505) / 1.08883
  const pivot = (value) => (value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116)
  const fx = pivot(x0)
  const fy = pivot(y0)
  const fz = pivot(z0)
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]
}

function boxBlur(values, width, height, radius) {
  const temp = new Float32Array(values.length)
  const out = new Float32Array(values.length)
  const span = radius * 2 + 1
  for (let y = 0; y < height; y += 1) {
    const row = y * width
    let total = 0
    for (let x = -radius; x <= radius; x += 1) {
      total += values[row + Math.max(0, Math.min(width - 1, x))]
    }
    for (let x = 0; x < width; x += 1) {
      temp[row + x] = total / span
      const outIndex = row + Math.max(0, x - radius)
      const inIndex = row + Math.min(width - 1, x + radius + 1)
      total += values[inIndex] - values[outIndex]
    }
  }
  for (let x = 0; x < width; x += 1) {
    let total = 0
    for (let y = -radius; y <= radius; y += 1) {
      total += temp[Math.max(0, Math.min(height - 1, y)) * width + x]
    }
    for (let y = 0; y < height; y += 1) {
      out[y * width + x] = total / span
      const outIndex = Math.max(0, y - radius) * width + x
      const inIndex = Math.min(height - 1, y + radius + 1) * width + x
      total += temp[inIndex] - temp[outIndex]
    }
  }
  return out
}

function sobel(gray, width, height) {
  const edges = new Float32Array(gray.length)
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x
      const tl = gray[i - width - 1]
      const tc = gray[i - width]
      const tr = gray[i - width + 1]
      const ml = gray[i - 1]
      const mr = gray[i + 1]
      const bl = gray[i + width - 1]
      const bc = gray[i + width]
      const br = gray[i + width + 1]
      const gx = -tl - 2 * ml - bl + tr + 2 * mr + br
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br
      edges[i] = clamp01(Math.sqrt(gx * gx + gy * gy) / 520)
    }
  }
  return edges
}

function borderClusters(lab, width, height) {
  const bins = new Map()
  const add = (index) => {
    const l = lab[index * 3]
    const a = lab[index * 3 + 1]
    const b = lab[index * 3 + 2]
    const key = `${Math.floor(l / 8)},${Math.floor(a / 8)},${Math.floor(b / 8)}`
    let entry = bins.get(key)
    if (!entry) {
      entry = { count: 0, l: 0, a: 0, b: 0 }
      bins.set(key, entry)
    }
    entry.count += 1
    entry.l += l
    entry.a += a
    entry.b += b
  }
  for (let x = 0; x < width; x += 1) {
    add(x)
    add((height - 1) * width + x)
    if (height > 3) add(width + x)
    if (height > 4) add((height - 2) * width + x)
  }
  for (let y = 0; y < height; y += 1) {
    add(y * width)
    add(y * width + width - 1)
    if (width > 3) add(y * width + 1)
    if (width > 4) add(y * width + width - 2)
  }
  const list = [...bins.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .map((entry) => ({
      count: entry.count,
      color: [entry.l / entry.count, entry.a / entry.count, entry.b / entry.count],
    }))
  const total = list.reduce((sumValue, entry) => sumValue + entry.count, 0) || 1
  return list.filter((entry, index) => index < 2 || entry.count / total > 0.08)
}

function buildDistanceMap(lab, width, height, clusters) {
  const distanceMap = new Float32Array(width * height)
  if (!clusters.length) return distanceMap
  for (let i = 0; i < width * height; i += 1) {
    const l = lab[i * 3]
    const a = lab[i * 3 + 1]
    const b = lab[i * 3 + 2]
    let best = Infinity
    for (const cluster of clusters) {
      const dl = l - cluster.color[0]
      const da = a - cluster.color[1]
      const db = b - cluster.color[2]
      const distance = dl * dl + da * da + db * db
      if (distance < best) best = distance
    }
    distanceMap[i] = clamp01(Math.sqrt(best) / 52)
  }
  return distanceMap
}

function morphology(mask, width, height, radius, dilate) {
  const source = mask
  const out = new Uint8Array(mask.length)
  const r = Math.max(1, Math.round(radius))
  if (dilate) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = y * width + x
        if (!source[i]) continue
        for (let yy = -r; yy <= r; yy += 1) {
          const ny = y + yy
          if (ny < 0 || ny >= height) continue
          for (let xx = -r; xx <= r; xx += 1) {
            const nx = x + xx
            if (nx >= 0 && nx < width) out[ny * width + nx] = 1
          }
        }
      }
    }
    return out
  }
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = y * width + x
      if (!source[i]) continue
      let keep = true
      for (let yy = -r; yy <= r && keep; yy += 1) {
        const ny = y + yy
        if (ny < 0 || ny >= height) continue
        for (let xx = -r; xx <= r; xx += 1) {
          const nx = x + xx
          if (nx < 0 || nx >= width || !source[ny * width + nx]) {
            keep = false
            break
          }
        }
      }
      out[i] = keep ? 1 : 0
    }
  }
  return out
}

function closeMask(mask, width, height, radius) {
  return morphology(morphology(mask, width, height, radius, false), width, height, radius, true)
}

function fillHoles(mask, width, height) {
  const reachable = new Uint8Array(mask.length)
  const stack = []
  const push = (index) => {
    if (!mask[index] && !reachable[index]) {
      reachable[index] = 1
      stack.push(index)
    }
  }
  for (let x = 0; x < width; x += 1) {
    push(x)
    push((height - 1) * width + x)
  }
  for (let y = 0; y < height; y += 1) {
    push(y * width)
    push(y * width + width - 1)
  }
  while (stack.length) {
    const index = stack.pop()
    const x = index % width
    const y = (index - x) / width
    if (x > 0) push(index - 1)
    if (x < width - 1) push(index + 1)
    if (y > 0) push(index - width)
    if (y < height - 1) push(index + width)
  }
  const out = new Uint8Array(mask.length)
  for (let i = 0; i < mask.length; i += 1) out[i] = mask[i] || !reachable[i] ? 1 : 0
  return out
}

function components(mask, width, height) {
  const seen = new Uint8Array(mask.length)
  const list = []
  const stack = []
  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || seen[start]) continue
    let area = 0
    let minX = width
    let minY = height
    let maxX = 0
    let maxY = 0
    let sumX = 0
    let sumY = 0
    seen[start] = 1
    stack.push(start)
    while (stack.length) {
      const index = stack.pop()
      const x = index % width
      const y = (index - x) / width
      area += 1
      sumX += x
      sumY += y
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
      if (x > 0 && mask[index - 1] && !seen[index - 1]) {
        seen[index - 1] = 1
        stack.push(index - 1)
      }
      if (x < width - 1 && mask[index + 1] && !seen[index + 1]) {
        seen[index + 1] = 1
        stack.push(index + 1)
      }
      if (y > 0 && mask[index - width] && !seen[index - width]) {
        seen[index - width] = 1
        stack.push(index - width)
      }
      if (y < height - 1 && mask[index + width] && !seen[index + width]) {
        seen[index + width] = 1
        stack.push(index + width)
      }
    }
    list.push({
      area,
      minX,
      minY,
      maxX,
      maxY,
      cx: sumX / area,
      cy: sumY / area,
    })
  }
  return list
}

function convexHull(points) {
  if (points.length <= 3) return points
  const sorted = points.slice().sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x))
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const lower = []
  for (const point of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0) {
      lower.pop()
    }
    lower.push(point)
  }
  const upper = []
  for (let index = sorted.length - 1; index >= 0; index -= 1) {
    const point = sorted[index]
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0) {
      upper.pop()
    }
    upper.push(point)
  }
  lower.pop()
  upper.pop()
  return lower.concat(upper)
}

function hullMask(mask, width, height) {
  const points = []
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (mask[y * width + x]) points.push({ x, y })
    }
  }
  if (points.length < 12) return mask
  const hull = convexHull(points)
  if (hull.length < 3) return mask
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(hull[0].x, hull[0].y)
  for (let index = 1; index < hull.length; index += 1) {
    ctx.lineTo(hull[index].x, hull[index].y)
  }
  ctx.closePath()
  ctx.fill()
  const data = ctx.getImageData(0, 0, width, height).data
  const out = new Uint8Array(width * height)
  for (let i = 0; i < out.length; i += 1) out[i] = data[i * 4 + 3] > 128 ? 1 : 0
  return out
}

function centerEllipse(mask, width, height, rx = 0.36, ry = 0.46) {
  const out = new Uint8Array(mask.length)
  for (let y = 0; y < height; y += 1) {
    const dy = (y - height / 2) / (height * ry)
    for (let x = 0; x < width; x += 1) {
      const dx = (x - width / 2) / (width * rx)
      if (dx * dx + dy * dy <= 1) out[y * width + x] = mask[y * width + x]
    }
  }
  return out
}

function keepCenterComponents(mask, width, height, minArea, largestOnly = false, centerRatio = 0.28) {
  const list = components(mask, width, height)
  const out = new Uint8Array(mask.length)
  let count = 0
  let largest = null
  for (const component of list) {
    const centerX = width / 2
    const centerY = height / 2
    const inCenter =
      Math.abs(component.cx - centerX) < width * centerRatio &&
      Math.abs(component.cy - centerY) < height * centerRatio
    if (component.area >= minArea && inCenter) {
      count += 1
      if (!largest || component.area > largest.area) largest = component
      if (!largestOnly) {
        for (let y = component.minY; y <= component.maxY; y += 1) {
          for (let x = component.minX; x <= component.maxX; x += 1) {
            const index = y * width + x
            if (mask[index]) out[index] = 1
          }
        }
      }
    }
  }
  if (!count) return mask
  if (largestOnly && largest) {
    for (let y = largest.minY; y <= largest.maxY; y += 1) {
      for (let x = largest.minX; x <= largest.maxX; x += 1) {
        const index = y * width + x
        if (mask[index]) out[index] = 1
      }
    }
  }
  return out
}

function candidateScore(mask, width, height, threshold, lab = null, edges = null) {
  const total = width * height
  let area = 0
  let center = 0
  let centerTotal = 0
  let border = 0
  let borderTotal = 0
  let chromaSum = 0
  let edgeSum = 0
  const cx0 = width * 0.2
  const cx1 = width * 0.8
  const cy0 = height * 0.2
  const cy1 = height * 0.8
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x
      const on = mask[index]
      if (on) {
        area += 1
        if (lab) {
          const a = lab[index * 3 + 1]
          const b = lab[index * 3 + 2]
          chromaSum += Math.sqrt(a * a + b * b)
        }
        if (edges) edgeSum += edges[index]
      }
      if (x >= cx0 && x < cx1 && y >= cy0 && y < cy1) {
        centerTotal += 1
        if (on) center += 1
      }
      if (x < 2 || y < 2 || x >= width - 2 || y >= height - 2) {
        borderTotal += 1
        if (on) border += 1
      }
    }
  }
  const areaRatio = area / total
  const centerCoverage = center / Math.max(1, centerTotal)
  const borderRatio = border / Math.max(1, borderTotal)
  const chroma = area && lab ? chromaSum / area : 0
  const edgeMean = area && edges ? edgeSum / area : 0
  const listed = components(mask, width, height).sort((a, b) => b.area - a.area)
  const largest = listed.length ? listed[0].area / Math.max(1, area) : 0
  let score = centerCoverage * 2.4 + largest * 0.7 + threshold * 0.35
  score += clamp01(chroma / 58) * 0.22 + clamp01(edgeMean * 2.2) * 0.08
  score -= borderRatio * 0.6
  if (areaRatio < 0.07) score -= 1.2
  if (areaRatio > 0.72) score -= (areaRatio - 0.72) * 6
  if (centerCoverage < 0.2) score -= 1.5
  return { score, areaRatio, centerCoverage, borderRatio, largest, chroma, edgeMean }
}

function foodMask(lab, width, height, distanceMap, gray, edges, edgeDensity, centerPrior, closeRadius = 4, extraClose = null, useHull = true) {
  const contrast = new Float32Array(gray.length)
  const blur = boxBlur(gray, width, height, 5)
  for (let i = 0; i < gray.length; i += 1) {
    contrast[i] = clamp01(Math.abs(gray[i] - blur[i]) / 42)
  }
  const score = new Float32Array(gray.length)
  for (let i = 0; i < gray.length; i += 1) {
    const l = lab[i * 3]
    const a = lab[i * 3 + 1]
    const b = lab[i * 3 + 2]
    const chroma = clamp01(Math.sqrt(a * a + b * b) / 72)
    const texture =
      0.38 * distanceMap[i] +
      0.24 * chroma +
      0.2 * contrast[i] +
      0.1 * edgeDensity[i] +
      0.08 * clamp01(edges[i] * 2.2)
    score[i] = texture * (0.55 + centerPrior[i] * 0.45)
  }

  const thresholds = [0.62, 0.58, 0.54, 0.5, 0.46, 0.42]
  let best = null
  const candidates = []
  for (const threshold of thresholds) {
    let mask = new Uint8Array(gray.length)
    for (let i = 0; i < mask.length; i += 1) mask[i] = score[i] >= threshold ? 1 : 0
    mask = closeMask(mask, width, height, Math.max(2, closeRadius))
    mask = fillHoles(mask, width, height)
    mask = keepCenterComponents(mask, width, height, Math.max(70, width * height * 0.002), false, 0.4)
    const metrics = candidateScore(mask, width, height, threshold, lab, edges)
    candidates.push({ threshold, ...metrics })
    if (!best || metrics.score > best.metrics.score) best = { mask, metrics, threshold }
  }
  if (!best) return null
  if (best.metrics.centerCoverage < 0.22 || best.metrics.areaRatio < 0.045) return null
  const extra = Number.isFinite(extraClose)
    ? Math.max(0, Number(extraClose))
    : best.metrics.largest < 0.72
      ? 6
      : 0
  if (extra > 0) {
    let mask = closeMask(best.mask, width, height, extra)
    mask = fillHoles(mask, width, height)
    mask = keepCenterComponents(mask, width, height, Math.max(70, width * height * 0.002), false, 0.4)
    best.mask = mask
    best.metrics = candidateScore(mask, width, height, best.threshold, lab, edges)
  }
  if (useHull) {
    const hull = hullMask(best.mask, width, height)
    const hullMetrics = candidateScore(hull, width, height, best.threshold, lab, edges)
    if (hullMetrics.areaRatio < 0.85 && hullMetrics.centerCoverage >= 0.25) {
      best.mask = hull
      best.metrics = hullMetrics
    }
  }
  best.candidates = candidates
  return best
}

function subjectMask(lab, width, height, clusters, edges) {
  const background = new Uint8Array(width * height)
  const stack = []
  const seedLimit = 0.34
  const seed = (index) => {
    if (background[index]) return
    for (const cluster of clusters) {
      const l = lab[index * 3]
      const a = lab[index * 3 + 1]
      const b = lab[index * 3 + 2]
      const dl = l - cluster.color[0]
      const da = a - cluster.color[1]
      const db = b - cluster.color[2]
      if (Math.sqrt(dl * dl + da * da + db * db) / 52 < seedLimit) {
        background[index] = 1
        stack.push(index)
        return
      }
    }
  }
  for (let x = 0; x < width; x += 1) {
    seed(x)
    seed((height - 1) * width + x)
  }
  for (let y = 0; y < height; y += 1) {
    seed(y * width)
    seed(y * width + width - 1)
  }
  while (stack.length) {
    const index = stack.pop()
    const x = index % width
    const y = (index - x) / width
    const neighbors = [
      x > 0 ? index - 1 : -1,
      x < width - 1 ? index + 1 : -1,
      y > 0 ? index - width : -1,
      y < height - 1 ? index + width : -1,
    ]
    for (const next of neighbors) {
      if (next < 0 || background[next]) continue
      if (edges[next] > 0.24) continue
      let nearest = Infinity
      for (const cluster of clusters) {
        const dl = lab[next * 3] - cluster.color[0]
        const da = lab[next * 3 + 1] - cluster.color[1]
        const db = lab[next * 3 + 2] - cluster.color[2]
        nearest = Math.min(nearest, Math.sqrt(dl * dl + da * da + db * db))
      }
      if (nearest < 27) {
        background[next] = 1
        stack.push(next)
      }
    }
  }
  let mask = new Uint8Array(width * height)
  for (let i = 0; i < mask.length; i += 1) mask[i] = background[i] ? 0 : 1
  mask = closeMask(mask, width, height, 3)
  mask = fillHoles(mask, width, height)
  mask = morphology(mask, width, height, 2, false)
  mask = keepCenterComponents(mask, width, height, Math.max(100, width * height * 0.003), true)
  mask = morphology(mask, width, height, 2, true)
  mask = fillHoles(mask, width, height)
  mask = centerEllipse(mask, width, height)
  mask = fillHoles(mask, width, height)
  mask = keepCenterComponents(mask, width, height, Math.max(100, width * height * 0.003), true)
  mask = morphology(mask, width, height, 1, true)
  mask = fillHoles(mask, width, height)
  const metrics = candidateScore(mask, width, height, 0.5, lab, edges)
  if (metrics.areaRatio < 0.03 || metrics.centerCoverage < 0.18) return null
  return { mask, metrics, threshold: 0.5 }
}

function alphaFromMask(mask, width, height) {
  const alpha = new Float32Array(width * height)
  for (let i = 0; i < mask.length; i += 1) alpha[i] = mask[i] ? 255 : 0
  return boxBlur(alpha, width, height, 1)
}

function boundsOfAlpha(alpha, width, height) {
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (alpha[y * width + x] > 10) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < 0) return null
  return { minX, minY, maxX, maxY, width: maxX - minX + 1, height: maxY - minY + 1 }
}

function buildSticker(source, alpha, width, height, bounds) {
  const padding = Math.ceil(Math.max(bounds.width, bounds.height) * 0.06)
  const side = Math.min(STICKER_MAX, Math.max(bounds.width, bounds.height) + padding * 2)
  const scale = side / Math.max(bounds.width, bounds.height)
  const drawW = Math.max(1, Math.round(bounds.width * scale))
  const drawH = Math.max(1, Math.round(bounds.height * scale))
  const stroke = Math.max(7, Math.round(side * 0.035))
  const canvasSide = side + stroke * 2 + 4
  const canvas = document.createElement('canvas')
  canvas.width = canvasSide
  canvas.height = canvasSide
  const ctx = canvas.getContext('2d')

  const alphaCanvas = document.createElement('canvas')
  alphaCanvas.width = width
  alphaCanvas.height = height
  const alphaCtx = alphaCanvas.getContext('2d')
  const alphaData = alphaCtx.createImageData(width, height)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const sourceIndex = y * width + x
      const targetIndex = (y * width + x) * 4
      alphaData.data[targetIndex] = 255
      alphaData.data[targetIndex + 1] = 255
      alphaData.data[targetIndex + 2] = 255
      alphaData.data[targetIndex + 3] = Math.round(alpha[sourceIndex])
    }
  }
  alphaCtx.putImageData(alphaData, 0, 0)

  const subjectCanvas = document.createElement('canvas')
  subjectCanvas.width = width
  subjectCanvas.height = height
  const subjectCtx = subjectCanvas.getContext('2d')
  subjectCtx.drawImage(source, 0, 0, width, height)
  subjectCtx.globalCompositeOperation = 'destination-in'
  subjectCtx.drawImage(alphaCanvas, 0, 0)
  subjectCtx.globalCompositeOperation = 'source-over'

  const offset = (canvasSide - drawW) / 2
  const steps = 32
  for (let step = 0; step < steps; step += 1) {
    const angle = (step / steps) * Math.PI * 2
    const dx = Math.cos(angle) * stroke
    const dy = Math.sin(angle) * stroke
    ctx.drawImage(
      alphaCanvas,
      bounds.minX,
      bounds.minY,
      bounds.width,
      bounds.height,
      offset + dx,
      offset + dy,
      drawW,
      drawH,
    )
  }
  ctx.drawImage(
    subjectCanvas,
    bounds.minX,
    bounds.minY,
    bounds.width,
    bounds.height,
    offset,
    offset,
    drawW,
    drawH,
  )
  return canvas.toDataURL('image/png')
}

function maskToDataUrl(mask, width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const data = ctx.createImageData(width, height)
  for (let i = 0; i < mask.length; i += 1) {
    const value = mask[i] ? 255 : 0
    data.data[i * 4] = value
    data.data[i * 4 + 1] = value
    data.data[i * 4 + 2] = value
    data.data[i * 4 + 3] = 255
  }
  ctx.putImageData(data, 0, 0)
  return canvas.toDataURL('image/png')
}

export async function buildFoodSticker(src, mask, width, height) {
  try {
    const image = await loadImage(src)
    const w = Math.max(1, Math.round(Number(width) || image.naturalWidth || image.width))
    const h = Math.max(1, Math.round(Number(height) || image.naturalHeight || image.height))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(image, 0, 0, w, h)
    const alpha = new Float32Array(w * h)
    for (let i = 0; i < alpha.length; i += 1) alpha[i] = Math.max(0, Math.min(255, Number(mask[i]) || 0))
    const smooth = boxBlur(alpha, w, h, 2)
    const bounds = boundsOfAlpha(smooth, w, h)
    if (!bounds) return { ok: false, reason: 'empty-mask' }
    return { ok: true, dataUrl: buildSticker(canvas, smooth, w, h, bounds) }
  } catch {
    return { ok: false, reason: 'failed' }
  }
}

export async function makeFoodSticker(src, options = {}) {
  try {
    const image = await loadImage(src)
    const maxSize = Math.max(240, Math.min(STICKER_MAX, Number(options.maxSize) || STICKER_MAX))
    const scale = Math.min(1, maxSize / Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height))
    const width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale))
    const height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(image, 0, 0, width, height)
    const pixels = ctx.getImageData(0, 0, width, height).data
    const lab = new Float32Array(width * height * 3)
    const gray = new Float32Array(width * height)
    for (let i = 0; i < width * height; i += 1) {
      const r = pixels[i * 4]
      const g = pixels[i * 4 + 1]
      const b = pixels[i * 4 + 2]
      const [l, a, bb] = rgbToLab(r, g, b)
      lab[i * 3] = l
      lab[i * 3 + 1] = a
      lab[i * 3 + 2] = bb
      gray[i] = 0.299 * r + 0.587 * g + 0.114 * b
    }
    const edges = sobel(gray, width, height)
    const edgeDensity = boxBlur(edges, width, height, 4)
    const clusters = borderClusters(lab, width, height)
    const distanceMap = buildDistanceMap(lab, width, height, clusters)
    const centerPrior = new Float32Array(width * height)
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const dx = (x - width / 2) / (width * 0.46)
        const dy = (y - height / 2) / (height * 0.46)
        centerPrior[y * width + x] = Math.exp(-(dx * dx + dy * dy) * 0.9)
      }
    }

    let result = null
    let mode = 'food'
    if (options.forceMode !== 'subject') {
      result = foodMask(
        lab,
        width,
        height,
        distanceMap,
        gray,
        edges,
        edgeDensity,
        centerPrior,
        Number(options.closeRadius) || 4,
        options.extraClose === undefined ? null : Number(options.extraClose),
        options.hull !== false,
      )
    }
    if (!result || options.forceMode === 'subject') {
      result = subjectMask(lab, width, height, clusters, edges)
      mode = 'subject'
    }
    if (!result) {
      return { ok: false, reason: 'no-subject' }
    }

    const alpha = alphaFromMask(result.mask, width, height)
    const bounds = boundsOfAlpha(alpha, width, height)
    if (!bounds || bounds.width < width * 0.08 || bounds.height < height * 0.08) {
      return { ok: false, reason: 'too-small' }
    }
    const dataUrl = buildSticker(canvas, alpha, width, height, bounds)
    const mask = new Uint8Array(alpha.length)
    for (let i = 0; i < alpha.length; i += 1) mask[i] = Math.round(alpha[i])
    const previewCanvas = document.createElement('canvas')
    previewCanvas.width = width
    previewCanvas.height = height
    const previewCtx = previewCanvas.getContext('2d')
    previewCtx.fillStyle = '#f7f0e6'
    previewCtx.fillRect(0, 0, width, height)
    previewCtx.drawImage(canvas, 0, 0)
    const preview = previewCanvas.toDataURL('image/jpeg', 0.86)
    return {
      ok: true,
      dataUrl,
      mode,
      width: canvas.width,
      height: canvas.height,
      coverage: result.metrics.areaRatio,
      centerCoverage: result.metrics.centerCoverage,
      candidates: result.candidates,
      debugMask: options.debug ? maskToDataUrl(result.mask, width, height) : '',
      mask,
      maskWidth: width,
      maskHeight: height,
      preview,
    }
  } catch {
    return { ok: false, reason: 'failed' }
  }
}
