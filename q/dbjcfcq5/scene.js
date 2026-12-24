export async function mountScene(ctx) {
  const g3 = await ctx.createThreeStage({
    cameraPos: [4.75, 2.95, 2.75],
    target: [0.42, 0.48, 0.5],
    fov: 34,
  })

  // Exact right triangular prism: AB=BC=BB1=1, ∠ABC=90°, D = mid(A1C1)
  const B = [0, 0, 0]
  const A = [1, 0, 0]
  const C = [0, 1, 0]
  const B1 = [0, 0, 1]
  const A1 = [1, 0, 1]
  const C1 = [0, 1, 1]
  const D = [0.5, 0.5, 1]
  const M = [0.5, 0.5, 0]

  const axes = g3.addAxes(1.32, { origin: B, xLabel: '$x$', yLabel: '$y$', zLabel: '$z$' })

  // Prism wireframe
  const hiddenEdges = [[B, A], [B, C], [B, B1]]
  const solidEdges = [
    [A, C], [A1, B1], [B1, C1], [A1, C1],
    [A, A1], [C, C1],
  ]
  for (const [u, v] of hiddenEdges) {
    g3.addSegment(u, v, { color: 'muted', dashed: true, dashSize: 0.08, gapSize: 0.06, opacity: 0.75 })
  }
  for (const [u, v] of solidEdges) {
    g3.addSegment(u, v, { color: 'ink', radius: 0.013, opacity: 0.95 })
  }

  g3.addPoint(B, { color: 'ink', radius: 0.032, label: '$B$', offsetX: -12, offsetY: 12 })
  g3.addPoint(A, { color: 'ink', radius: 0.032, label: '$A$', offsetX: -14, offsetY: 10 })
  g3.addPoint(C, { color: 'ink', radius: 0.032, label: '$C$', offsetX: 12, offsetY: 10 })
  g3.addPoint(B1, { color: 'ink', radius: 0.032, label: '$B_1$', offsetX: -16, offsetY: -10 })
  g3.addPoint(A1, { color: 'ink', radius: 0.032, label: '$A_1$', offsetX: -14, offsetY: -8 })
  g3.addPoint(C1, { color: 'ink', radius: 0.032, label: '$C_1$', offsetX: 14, offsetY: -10 })

  // Teaching Blue: Plane AA1C1C
  const planeGroup = new g3.THREE.Group()
  g3.scene.add(planeGroup)
  g3.addPolygon([A, C, C1, A1], {
    parent: planeGroup,
    color: 'blue',
    opacity: 0.14,
    borderColor: 'blue',
    borderRadius: 0.014,
  })

  // Midpoint D + right-angle markers for B1D ⊥ AA1C1C
  const ptD = g3.addPoint(D, { color: 'red', radius: 0.04, label: '$D$', offsetX: 8, offsetY: -17 })
  const perpGroup = new g3.THREE.Group()
  g3.scene.add(perpGroup)
  // Right angle at D between DB1=(-0.5,-0.5,0) and DC1=(-0.5,0.5,0)
  const s0 = 0.14
  const uDB1 = [-Math.SQRT1_2 * s0, -Math.SQRT1_2 * s0, 0]
  const uDC1 = [-Math.SQRT1_2 * s0, Math.SQRT1_2 * s0, 0]
  const uDown = [0, 0, -s0]
  const pR1 = [D[0] + uDB1[0], D[1] + uDB1[1], D[2]]
  const pR2 = [D[0] + uDB1[0] + uDC1[0], D[1] + uDB1[1] + uDC1[1], D[2]]
  const pR3 = [D[0] + uDC1[0], D[1] + uDC1[1], D[2]]
  g3.addSegment(pR1, pR2, { parent: perpGroup, color: 'red', radius: 0.009 })
  g3.addSegment(pR2, pR3, { parent: perpGroup, color: 'red', radius: 0.009 })
  const pZ1 = [D[0] + uDB1[0], D[1] + uDB1[1], D[2] + uDown[2]]
  const pZ2 = [D[0], D[1], D[2] + uDown[2]]
  g3.addSegment(pR1, pZ1, { parent: perpGroup, color: 'red', radius: 0.009 })
  g3.addSegment(pZ1, pZ2, { parent: perpGroup, color: 'red', radius: 0.009 })

  // Line BC1 (blue solid in Step 1/2)
  const bc1Line = g3.addSegment(B, C1, { color: 'blue', radius: 0.019 })
  const ptM = g3.addPoint(M, { color: 'red', radius: 0.036, label: '$M$', offsetX: 12, offsetY: 10 })

  // Dynamic group for B1D and its downward translation onto BM
  const dynGroup = new g3.THREE.Group()
  g3.scene.add(dynGroup)
  const angleLabel = g3.addLabel([0.16, 0.34, 0.22], '$60^\\circ$', { color: 'red' })

  let dropVal = 0
  let curStep = 0

  function clearDyn() {
    while (dynGroup.children.length > 0) {
      dynGroup.remove(dynGroup.children[dynGroup.children.length - 1])
    }
  }

  function updateDynamic(s) {
    dropVal = s
    clearDyn()

    // Original B1D
    g3.addSegment(B1, D, {
      parent: dynGroup,
      color: 'red',
      radius: 0.02,
      opacity: s > 0.05 ? 0.35 : 1,
    })

    if (s > 0.02) {
      const z = 1 - s
      const p1 = [0, 0, z]
      const p2 = [0.5, 0.5, z]
      g3.addSegment(p1, p2, { parent: dynGroup, color: 'red', radius: 0.022 })
      g3.addSegment(D, M, { parent: dynGroup, color: 'muted', dashed: true, dashSize: 0.07, gapSize: 0.05, opacity: 0.7 })
      if (s < 0.98) {
        g3.addPoint(p1, { parent: dynGroup, color: 'red', radius: 0.03 })
        g3.addPoint(p2, { parent: dynGroup, color: 'red', radius: 0.03 })
      }
    }

    const showAngle = s >= 0.92 && curStep >= 1
    ptM.label?.setVisible(s >= 0.85)
    ptM.mesh.visible = s >= 0.85
    angleLabel.setVisible(showAngle)

    if (showAngle) {
      // Draw 60° arc at B between BM direction u=(1/√2, 1/√2, 0) and BC1 direction v=(0, 1/√2, 1/√2)
      const rArc = 0.34
      const u = [Math.SQRT1_2, Math.SQRT1_2, 0]
      const v = [0, Math.SQRT1_2, Math.SQRT1_2]
      const segs = 16
      let prev = null
      for (let i = 0; i <= segs; i += 1) {
        const w = i / segs
        const raw = [
          (1 - w) * u[0] + w * v[0],
          (1 - w) * u[1] + w * v[1],
          (1 - w) * u[2] + w * v[2],
        ]
        const ln = Math.hypot(raw[0], raw[1], raw[2])
        const pt = [(raw[0] / ln) * rArc, (raw[1] / ln) * rArc, (raw[2] / ln) * rArc]
        if (prev) g3.addSegment(prev, pt, { parent: dynGroup, color: 'red', radius: 0.011 })
        prev = pt
      }
      g3.addSegment(M, C1, { parent: dynGroup, color: 'muted', dashed: true, dashSize: 0.07, gapSize: 0.05, opacity: 0.6 })
    }

    if (curStep === 0) {
      ctx.setReadouts([
        { label: '$\\overrightarrow{B_1D}$', value: '$(\\frac{1}{2},\\frac{1}{2},0)$', color: 'red' },
        { label: '$\\cdot\\overrightarrow{A_1C_1}$', value: '$0$', color: 'blue' },
        { label: '$\\cdot\\overrightarrow{AA_1}$', value: '$0$（线面垂直）', color: 'blue' },
      ])
    } else {
      ctx.setReadouts([
        { label: '$\\overrightarrow{B_1D}$', value: '$(\\frac{1}{2},\\frac{1}{2},0)$', color: 'red' },
        { label: '$\\overrightarrow{BC_1}$', value: '$(0,1,1)$', color: 'blue' },
        { label: '$\\cos\\theta$', value: '$\\frac{1}{2} \\Rightarrow 60^\\circ$', color: showAngle ? 'red' : undefined },
      ])
    }
    g3.renderNow()
  }

  const sliderDrop = ctx.addSlider({
    id: 'drop',
    label: '平移 $B_1D \\to BM$ 共点观察夹角',
    min: 0,
    max: 1,
    step: 0.05,
    value: 0,
    format: (v) => `${Math.round(v * 100)}%`,
    onChange: (v) => updateDynamic(v),
  })

  const tgPlane = ctx.addToggle({
    id: 'plane',
    label: '侧面 AA₁C₁C',
    checked: true,
    onChange: (v) => {
      planeGroup.visible = v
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
    { label: '斜视', active: true, onClick: () => g3.setCamera([4.75, 2.95, 2.75], [0.42, 0.48, 0.5], animCam) },
    { label: '俯视', onClick: () => g3.setCamera([0.8, 0.6, 4.7], [0.45, 0.45, 0.4], animCam) },
    { label: '正面', onClick: () => g3.setCamera([4.1, 1.35, 1.45], [0.4, 0.48, 0.5], animCam) },
  ])

  function applyStep(idx) {
    curStep = idx
    if (idx === 0) {
      tgAxes.setChecked(true, true)
      tgPlane.setChecked(true, true)
      perpGroup.visible = true
      bc1Line.visible = false
      sliderDrop.setValue(0, true)
      g3.setCamera([4.75, 2.95, 2.75], [0.42, 0.48, 0.5], !ctx.captureMode)
    } else if (idx === 1) {
      tgAxes.setChecked(true, true)
      tgPlane.setChecked(false, true)
      perpGroup.visible = false
      bc1Line.visible = true
      sliderDrop.setValue(0.55, true)
      g3.setCamera([4.65, 2.8, 2.55], [0.4, 0.48, 0.48], !ctx.captureMode)
    } else {
      tgAxes.setChecked(true, true)
      tgPlane.setChecked(false, true)
      perpGroup.visible = false
      bc1Line.visible = true
      sliderDrop.setValue(1.0, true)
      g3.setCamera([4.55, 2.7, 2.45], [0.38, 0.48, 0.48], !ctx.captureMode)
    }
  }

  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => g3.renderNow(),
    destroy: () => g3.destroy(),
  }
}
