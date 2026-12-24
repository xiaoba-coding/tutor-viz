export async function mountScene(ctx) {
  const g3 = await ctx.createThreeStage({
    cameraPos: [3.2, 9.6, 4.2],
    target: [0.55, 0.72, 1.15],
    fov: 35,
  })

  const O = [0, 0, 0]
  const A = [1, 0, 0]
  const B = [0, 2, 0]
  const C = [0, 0, 3]
  const G = [1 / 3, 2 / 3, 1]

  const AB = [-1, 2, 0]
  const AC = [-1, 0, 3]

  const OPTIONS = [
    { key: 'A', vec: [1, 2, 3], tex: '(1,2,3)' },
    { key: 'B', vec: [3, 2, 1], tex: '(3,2,1)' },
    { key: 'C', vec: [2, 3, 6], tex: '(2,3,6)' },
    { key: 'D', vec: [6, 3, 2], tex: '(6,3,2)' },
  ]

  // 1. Neutral textbook coordinate axes
  const axes = g3.addAxes(3.35, { origin: O, xLabel: '$x$', yLabel: '$y$', zLabel: '$z$' })

  // Subtle dashed reference edges along coordinate axes
  g3.addSegment(O, A, { color: 'muted', dashed: true, opacity: 0.7 })
  g3.addSegment(O, B, { color: 'muted', dashed: true, opacity: 0.7 })
  g3.addSegment(O, C, { color: 'muted', dashed: true, opacity: 0.7 })

  // 2. Teaching Blue: Plane ABC and in-plane direction vectors AB, AC
  g3.addPolygon([A, B, C], {
    color: 'blue',
    opacity: 0.16,
    borderColor: 'blue',
    borderRadius: 0.022,
  })

  g3.addPoint(O, { color: 'ink', radius: 0.04, label: '$O$', offsetX: -14, offsetY: -6 })
  g3.addPoint(A, { color: 'ink', radius: 0.055, label: '$A$', offsetX: -15, offsetY: 12 })
  g3.addPoint(B, { color: 'ink', radius: 0.055, label: '$B$', offsetX: 12, offsetY: 12 })
  g3.addPoint(C, { color: 'ink', radius: 0.055, label: '$C$', offsetX: -16, offsetY: 2 })

  const basisGroup = new g3.THREE.Group()
  g3.scene.add(basisGroup)
  g3.addArrow(A, B, { parent: basisGroup, color: 'blue', radius: 0.024, headLength: 0.2, headRadius: 0.06 })
  g3.addArrow(A, C, { parent: basisGroup, color: 'blue', radius: 0.024, headLength: 0.2, headRadius: 0.06 })
  const abLabel = g3.addLabel([0.45, 1.08, -0.18], '$\\overrightarrow{AB}$', { color: 'blue', offsetY: 10 })
  const acLabel = g3.addLabel([0.52, -0.16, 1.55], '$\\overrightarrow{AC}$', { color: 'blue', offsetX: -14 })

  // 3. Focus Red: Candidate vector anchored at centroid G
  g3.addPoint(G, { color: 'blue', radius: 0.042 })
  const dynGroup = new g3.THREE.Group()
  g3.scene.add(dynGroup)
  const vecLabel = g3.addLabel([1.8, 1.5, 1.6], '$\\vec{n}$', { color: 'red' })

  let optIdx = 3

  function clearDyn() {
    while (dynGroup.children.length > 0) {
      dynGroup.remove(dynGroup.children[dynGroup.children.length - 1])
    }
  }

  function dot(u, v) {
    return u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
  }

  function norm(u) {
    return Math.hypot(u[0], u[1], u[2])
  }

  function addRightAngleMarker(origin, uDir, vDir, size) {
    const u = uDir.map((x) => (x / norm(uDir)) * size)
    const v = vDir.map((x) => (x / norm(vDir)) * size)
    const p1 = [origin[0] + u[0], origin[1] + u[1], origin[2] + u[2]]
    const p2 = [origin[0] + u[0] + v[0], origin[1] + u[1] + v[1], origin[2] + u[2] + v[2]]
    const p3 = [origin[0] + v[0], origin[1] + v[1], origin[2] + v[2]]
    g3.addSegment(p1, p2, { parent: dynGroup, color: 'red', radius: 0.013 })
    g3.addSegment(p2, p3, { parent: dynGroup, color: 'red', radius: 0.013 })
  }

  function updateCandidate(idx) {
    optIdx = Math.max(0, Math.min(OPTIONS.length - 1, Math.round(idx)))
    const opt = OPTIONS[optIdx]
    const v = opt.vec
    const len = norm(v)
    const arrowLen = 1.9
    const tip = [
      G[0] + (v[0] / len) * arrowLen,
      G[1] + (v[1] / len) * arrowLen,
      G[2] + (v[2] / len) * arrowLen,
    ]

    clearDyn()
    g3.addArrow(G, tip, {
      parent: dynGroup,
      color: 'red',
      radius: 0.028,
      headLength: 0.22,
      headRadius: 0.068,
    })

    const dAB = dot(v, AB)
    const dAC = dot(v, AC)
    const isOrtho = dAB === 0 && dAC === 0

    if (isOrtho) {
      addRightAngleMarker(G, v, AB, 0.28)
      addRightAngleMarker(G, v, AC, 0.28)
    }

    vecLabel.setPosition([tip[0] + 0.14, tip[1] + 0.16, tip[2] + 0.12])
    vecLabel.setText(`$\\vec{n}_{\\text{${opt.key}}}=${opt.tex}$`)

    ctx.setReadouts([
      { label: '候选向量', value: `$${opt.tex}$`, color: isOrtho ? 'red' : undefined },
      { label: '$\\vec{n}\\cdot\\overrightarrow{AB}$', value: String(dAB), color: dAB === 0 ? 'blue' : 'red' },
      { label: '$\\vec{n}\\cdot\\overrightarrow{AC}$', value: String(dAC), color: dAC === 0 ? 'blue' : 'red' },
      { label: '垂直判定', value: isOrtho ? '垂直（法向量）' : '不垂直', color: isOrtho ? 'red' : undefined },
    ])
    g3.renderNow()
  }

  const sliderOpt = ctx.addSlider({
    id: 'opt',
    label: '切换候选向量（A → D）',
    min: 0,
    max: 3,
    step: 1,
    value: 3,
    format: (v) => {
      const o = OPTIONS[Math.round(v)] || OPTIONS[0]
      return `${o.key} ${o.tex}`
    },
    onChange: (v) => updateCandidate(v),
  })

  const tgBasis = ctx.addToggle({
    id: 'basis',
    label: '面内向量 AB, AC',
    checked: true,
    onChange: (v) => {
      basisGroup.visible = v
      abLabel.setVisible(v)
      acLabel.setVisible(v)
      g3.renderNow()
    },
  })

  const tgAxes = ctx.addToggle({
    id: 'axes',
    label: '坐标系',
    checked: true,
    onChange: (v) => {
      axes.setVisible(v)
      g3.renderNow()
    },
  })

  const animCam = !ctx.captureMode
  ctx.addViewButtons([
    { label: '侧斜视', active: true, onClick: () => g3.setCamera([3.2, 9.6, 4.2], [0.55, 0.72, 1.15], animCam) },
    { label: '正面', onClick: () => g3.setCamera([8.6, 5.4, 4.8], [0.45, 0.72, 1.05], animCam) },
    { label: '俯视', onClick: () => g3.setCamera([3.2, 2.2, 9.4], [0.45, 0.72, 0.85], animCam) },
  ])

  function applyStep(idx) {
    if (idx === 0) {
      tgAxes.setChecked(true, true)
      tgBasis.setChecked(true, true)
      sliderOpt.setValue(0, true)
      g3.setCamera([3.2, 9.6, 4.2], [0.55, 0.72, 1.15], !ctx.captureMode)
    } else if (idx === 1) {
      tgAxes.setChecked(true, true)
      tgBasis.setChecked(true, true)
      sliderOpt.setValue(2, true)
      g3.setCamera([3.2, 9.6, 4.2], [0.55, 0.72, 1.15], !ctx.captureMode)
    } else {
      tgAxes.setChecked(true, true)
      tgBasis.setChecked(true, true)
      sliderOpt.setValue(3, true)
      g3.setCamera([3.0, 9.8, 4.0], [0.55, 0.72, 1.15], !ctx.captureMode)
    }
  }

  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => g3.renderNow(),
    destroy: () => g3.destroy(),
  }
}
