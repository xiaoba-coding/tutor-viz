export async function mountScene(ctx) {
  const g3 = await ctx.createThreeStage({
    cameraPos: [7.6, 4.2, 4.4],
    target: [0.85, 0.95, 0.85],
    fov: 36,
  })

  // Exact geometry: A(0,0,0), B(2,0,0), C(2,2,0), D(0,2,0), P(0,0,2), E(1,0,1), F(0,1,1)
  const A = [0, 0, 0]
  const B = [2, 0, 0]
  const C = [2, 2, 0]
  const D = [0, 2, 0]
  const P = [0, 0, 2]
  const E = [1, 0, 1]
  const F = [0, 1, 1]

  // 1. Neutral slate coordinate axes (no rainbow colors)
  const axes = g3.addAxes(2.75, { origin: A, xLabel: '$x$', yLabel: '$y$', zLabel: '$z$' })

  // 2. Pyramid wireframe: crisp textbook ink solid & hidden dashed edges
  g3.addPolygon([A, B, C, D], { color: 'muted', opacity: 0.04, border: false })
  const edges = [
    [A, B], [B, C], [C, D], [D, A],
    [P, A], [P, B], [P, C], [P, D],
  ]
  for (const [u, v] of edges) {
    const isHidden = (u === A && v === B) || (u === D && v === A) || (u === P && v === A)
    g3.addSegment(u, v, {
      color: isHidden ? 'muted' : 'ink',
      radius: isHidden ? 0.014 : 0.02,
      dashed: isHidden,
      opacity: isHidden ? 0.72 : 0.95,
    })
  }

  // Clean concise vertex letters only (coordinates live in teaching notes)
  g3.addPoint(A, { color: 'ink', radius: 0.045, label: '$A$', offsetX: -12, offsetY: 12 })
  g3.addPoint(B, { color: 'ink', radius: 0.045, label: '$B$', offsetX: -14, offsetY: 12 })
  g3.addPoint(C, { color: 'ink', radius: 0.045, label: '$C$', offsetX: 12, offsetY: 12 })
  g3.addPoint(D, { color: 'ink', radius: 0.045, label: '$D$', offsetX: 14, offsetY: -8 })
  g3.addPoint(P, { color: 'ink', radius: 0.05, label: '$P$', offsetX: 0, offsetY: -15 })

  // 3. Teaching Blue: Plane AEF, midpoints E, F, and auxiliary BD // EF
  const planeGroup = new g3.THREE.Group()
  g3.scene.add(planeGroup)
  g3.addPolygon([A, E, F], {
    parent: planeGroup,
    color: 'blue',
    opacity: 0.16,
    borderColor: 'blue',
    borderRadius: 0.022,
  })
  const ptE = g3.addPoint(E, { parent: planeGroup, color: 'blue', radius: 0.06, label: '$E$', offsetX: -16, offsetY: -6 })
  const ptF = g3.addPoint(F, { parent: planeGroup, color: 'blue', radius: 0.06, label: '$F$', offsetX: 16, offsetY: -6 })

  const bdLine = g3.addSegment(B, D, { color: 'blue', radius: 0.02, dashed: true })
  const bdLabel = g3.addLabel([1.02, 1.02, 0.05], '$BD \\parallel EF$', { color: 'blue', offsetY: 12 })

  // 4. Teaching Blue: Normal vector n = (1, 1, -1) anchored at centroid G(1/3, 1/3, 2/3)
  const G = [1 / 3, 1 / 3, 2 / 3]
  const nScale = 0.72
  const nEnd = [G[0] + nScale, G[1] + nScale, G[2] - nScale]
  const normalGroup = new g3.THREE.Group()
  g3.scene.add(normalGroup)
  g3.addArrow(G, nEnd, { parent: normalGroup, color: 'blue', radius: 0.022, headLength: 0.18, headRadius: 0.058 })
  const nLabel = g3.addLabel([nEnd[0] + 0.14, nEnd[1] + 0.22, nEnd[2] - 0.12], '$\\vec{n}=(1,1,-1)$', { color: 'blue' })

  // 5. Focus Red (SINGLE focal highlight): Moving point M(0, 0, t) and line CM
  let tVal = 1.0
  let showPlane = true

  const dynGroup = new g3.THREE.Group()
  g3.scene.add(dynGroup)
  const ptM = g3.addPoint([0, 0, tVal], { color: 'red', radius: 0.075, label: '$M$', offsetX: -34, offsetY: -6 })

  function clearDynMeshes() {
    while (dynGroup.children.length > 0) {
      dynGroup.remove(dynGroup.children[dynGroup.children.length - 1])
    }
  }

  function updateDynamic(t) {
    tVal = t
    const M = [0, 0, t]
    ptM.setPosition(M)
    ptM.label?.setText(`$M(0,0,${t.toFixed(2).replace(/\.00$/, '')})$`)

    clearDynMeshes()
    g3.addSegment(C, M, { parent: dynGroup, color: 'red', radius: 0.028 })

    // Orthogonal projection onto plane AEF (muted gray dashed drop-line)
    const uHit = 4 / (4 + t)
    const Hit = [2 - 2 * uHit, 2 - 2 * uHit, uHit * t]
    const HM = [t / 3, t / 3, (2 * t) / 3]
    if (showPlane) {
      g3.addSegment(M, HM, { parent: dynGroup, color: 'muted', dashed: true })
      g3.addSegment(Hit, HM, { parent: dynGroup, color: 'blue', radius: 0.016, opacity: 0.7 })
      g3.addPoint(HM, { parent: dynGroup, color: 'blue', radius: 0.04 })
    }

    const sinTheta = (t + 4) / Math.sqrt(3 * (8 + t * t))
    const thetaDeg = (Math.asin(Math.min(1, sinTheta)) * 180) / Math.PI
    const isHit = Math.abs(t - 1.0) < 0.025

    ctx.setReadouts([
      { label: '$AM=t$', value: t.toFixed(2), color: isHit ? 'red' : undefined },
      {
        label: '$\\sin\\theta$',
        value: isHit ? '$\\frac{5\\sqrt{3}}{9} \\approx 0.962$' : sinTheta.toFixed(3),
        color: isHit ? 'red' : 'blue',
      },
      { label: '$\\theta$', value: `${thetaDeg.toFixed(1)}°` },
    ])
    g3.renderNow()
  }

  const sliderM = ctx.addSlider({
    id: 't',
    label: '动点 $AM=t$',
    min: 0,
    max: 2,
    step: 0.05,
    value: 1.0,
    format: (v) => v.toFixed(2),
    onChange: (v) => updateDynamic(v),
  })

  const tgPlane = ctx.addToggle({
    id: 'plane',
    label: '平面 AEF',
    checked: true,
    onChange: (v) => {
      showPlane = v
      planeGroup.visible = v
      ptE.label?.setVisible(v)
      ptF.label?.setVisible(v)
      updateDynamic(tVal)
    },
  })

  const tgNormal = ctx.addToggle({
    id: 'normal',
    label: '法向量 n',
    checked: true,
    onChange: (v) => {
      normalGroup.visible = v
      nLabel.setVisible(v)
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
    { label: '斜视', active: true, onClick: () => g3.setCamera([7.6, 4.2, 4.4], [0.85, 0.95, 0.85], animCam) },
    { label: '俯视', onClick: () => g3.setCamera([1.3, 0.9, 8.2], [1.0, 1.0, 0.4], animCam) },
    { label: '侧视', onClick: () => g3.setCamera([6.8, -1.8, 3.6], [0.9, 0.9, 0.85], animCam) },
  ])

  function applyStep(idx) {
    if (idx === 0) {
      tgAxes.setChecked(true, true)
      tgPlane.setChecked(true, true)
      tgNormal.setChecked(false, true)
      bdLine.visible = true
      bdLabel.setVisible(true)
      sliderM.setValue(0.4, true)
      g3.setCamera([7.6, 4.2, 4.4], [0.85, 0.95, 0.85], !ctx.captureMode)
    } else if (idx === 1) {
      tgAxes.setChecked(true, true)
      tgPlane.setChecked(true, true)
      tgNormal.setChecked(true, true)
      bdLine.visible = false
      bdLabel.setVisible(false)
      sliderM.setValue(1.6, true)
      g3.setCamera([7.5, 3.9, 4.1], [0.85, 0.95, 0.85], !ctx.captureMode)
    } else {
      tgAxes.setChecked(true, true)
      tgPlane.setChecked(true, true)
      tgNormal.setChecked(true, true)
      bdLine.visible = false
      bdLabel.setVisible(false)
      sliderM.setValue(1.0, true)
      g3.setCamera([7.4, 3.8, 4.0], [0.85, 0.95, 0.85], !ctx.captureMode)
    }
  }

  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => g3.renderNow(),
    destroy: () => g3.destroy(),
  }
}
