export async function mountScene(ctx) {
  const g3 = await ctx.createThreeStage({
    cameraPos: [6.4, 5.8, 4.2],
    target: [0.75, 0.98, 0.78],
    fov: 35,
  })

  // Exact right-trapezoid pyramid: PA ⊥ ABCD, AD ⊥ AB, AB // DC, AD=DC=AP=2, AB=1
  const A = [0, 0, 0]
  const B = [1, 0, 0]
  const D = [0, 2, 0]
  const C = [2, 2, 0]
  const P = [0, 0, 2]
  const E = [1, 1, 1] // midpoint of PC
  const F = [0, 1, 1] // midpoint of PD

  const axes = g3.addAxes(2.45, { origin: A, xLabel: '$x$', yLabel: '$y$', zLabel: '$z$' })

  // Base trapezoid subtle shading + pyramid edges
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

  g3.addPoint(A, { color: 'ink', radius: 0.045, label: '$A$', offsetX: -12, offsetY: 12 })
  g3.addPoint(B, { color: 'ink', radius: 0.048, label: '$B$', offsetX: -14, offsetY: 12 })
  g3.addPoint(C, { color: 'ink', radius: 0.048, label: '$C$', offsetX: 12, offsetY: 12 })
  g3.addPoint(D, { color: 'ink', radius: 0.048, label: '$D$', offsetX: 14, offsetY: -8 })
  g3.addPoint(P, { color: 'ink', radius: 0.05, label: '$P$', offsetX: 0, offsetY: -15 })

  // Teaching Blue: Plane PAD + midpoint F + line AF
  const padGroup = new g3.THREE.Group()
  g3.scene.add(padGroup)
  g3.addPolygon([P, A, D], {
    parent: padGroup,
    color: 'blue',
    opacity: 0.16,
    borderColor: 'blue',
    borderRadius: 0.02,
  })
  g3.addSegment(A, F, { parent: padGroup, color: 'blue', radius: 0.018, dashed: true })
  const ptF = g3.addPoint(F, { parent: padGroup, color: 'blue', radius: 0.052, label: '$F$', offsetX: 14, offsetY: -8 })

  // Plane PCD (shown in Step 2 for face perpendicularity)
  const pcdGroup = new g3.THREE.Group()
  g3.scene.add(pcdGroup)
  g3.addPolygon([P, C, D], {
    parent: pcdGroup,
    color: 'red',
    opacity: 0.12,
    borderColor: 'red',
    borderRadius: 0.02,
  })

  // Normal vectors n1=(1,0,0) for PAD (blue), n2=(0,1,1) for PCD (red)
  const n1Group = new g3.THREE.Group()
  g3.scene.add(n1Group)
  const n1Start = [0, 0.45, 0.55]
  const n1End = [1.05, 0.45, 0.55]
  g3.addArrow(n1Start, n1End, { parent: n1Group, color: 'blue', radius: 0.022, headLength: 0.18, headRadius: 0.055 })
  const n1Label = g3.addLabel([1.22, 0.25, 0.42], '$\\vec{n}_1=(1,0,0)$', { color: 'blue', offsetX: -22, offsetY: 14 })

  const n2Group = new g3.THREE.Group()
  g3.scene.add(n2Group)
  const n2Start = [0.75, 1.35, 0.65]
  const n2End = [0.75, 2.08, 1.38]
  g3.addArrow(n2Start, n2End, { parent: n2Group, color: 'red', radius: 0.024, headLength: 0.19, headRadius: 0.058 })
  const n2Label = g3.addLabel([0.75, 2.24, 1.52], '$\\vec{n}_2=(0,1,1)$', { color: 'red', offsetX: 8, offsetY: -4 })

  // Dynamic group: BE and its parallel shift along -x toward AF
  const dynGroup = new g3.THREE.Group()
  g3.scene.add(dynGroup)
  const ptE = g3.addPoint(E, { color: 'red', radius: 0.06, label: '$E$', offsetX: 14, offsetY: -6 })

  let slideVal = 0
  let curStep = 0

  function clearDyn() {
    while (dynGroup.children.length > 0) {
      dynGroup.remove(dynGroup.children[dynGroup.children.length - 1])
    }
  }

  function updateDynamic(s) {
    slideVal = s
    clearDyn()

    // Fixed BE segment
    g3.addSegment(B, E, {
      parent: dynGroup,
      color: curStep === 2 ? 'blue' : 'red',
      radius: curStep === 2 ? 0.02 : 0.026,
      opacity: s > 0.05 && curStep !== 2 ? 0.4 : 0.95,
    })

    if (s > 0.02 && curStep !== 2) {
      const Bs = [1 - s, 0, 0]
      const Es = [1 - s, 1, 1]
      g3.addSegment(Bs, Es, { parent: dynGroup, color: 'red', radius: 0.028 })
      g3.addPoint(Bs, { parent: dynGroup, color: 'red', radius: 0.048 })
      g3.addPoint(Es, { parent: dynGroup, color: 'red', radius: 0.048 })
      g3.addSegment(E, F, { parent: dynGroup, color: 'muted', dashed: true, opacity: 0.75 })
    }

    if (curStep === 2) {
      ctx.setReadouts([
        { label: '$\\vec{n}_1$ (PAD)', value: '$(1,0,0)$', color: 'blue' },
        { label: '$\\vec{n}_2$ (PCD)', value: '$(0,1,1)$', color: 'red' },
        { label: '$\\vec{n}_1\\cdot\\vec{n}_2$', value: '$0$（面面垂直）', color: 'red' },
      ])
    } else {
      ctx.setReadouts([
        { label: '$\\overrightarrow{BE}$', value: '$(0,1,1)$', color: 'red' },
        { label: '$\\vec{n}_1$ (PAD)', value: '$(1,0,0)$', color: 'blue' },
        { label: '$\\overrightarrow{BE}\\cdot\\vec{n}_1$', value: '$0$（平行）', color: s > 0.92 ? 'red' : 'blue' },
      ])
    }
    g3.renderNow()
  }

  const sliderShift = ctx.addSlider({
    id: 'shift',
    label: '平移 $BE \\to AF$ 验证平行',
    min: 0,
    max: 1,
    step: 0.05,
    value: 0,
    format: (v) => `${Math.round(v * 100)}%`,
    onChange: (v) => updateDynamic(v),
  })

  const tgPcd = ctx.addToggle({
    id: 'pcd',
    label: '显示平面 PCD 与法向量 n₂',
    checked: false,
    onChange: (v) => {
      pcdGroup.visible = v
      n2Group.visible = v
      n2Label.setVisible(v)
      g3.renderNow()
    },
  })

  const tgN1 = ctx.addToggle({
    id: 'n1',
    label: '平面 PAD 法向量 n₁',
    checked: true,
    onChange: (v) => {
      n1Group.visible = v
      n1Label.setVisible(v)
      g3.renderNow()
    },
  })

  const animCam = !ctx.captureMode
  ctx.addViewButtons([
    { label: '斜视', active: true, onClick: () => g3.setCamera([6.4, 5.8, 4.2], [0.75, 0.98, 0.78], animCam) },
    { label: '正对 PAD', onClick: () => g3.setCamera([8.0, 1.0, 1.3], [0.5, 1.0, 0.8], animCam) },
    { label: '俯视', onClick: () => g3.setCamera([1.6, 1.0, 8.2], [0.8, 1.0, 0.3], animCam) },
  ])

  function applyStep(idx) {
    curStep = idx
    if (idx === 0) {
      tgN1.setChecked(false, true)
      tgPcd.setChecked(false, true)
      ptF.label?.setVisible(false)
      ptE.label?.setVisible(true)
      sliderShift.setValue(0, true)
      g3.setCamera([6.4, 5.8, 4.2], [0.75, 0.98, 0.78], !ctx.captureMode)
    } else if (idx === 1) {
      tgN1.setChecked(true, true)
      tgPcd.setChecked(false, true)
      ptF.label?.setVisible(true)
      ptE.label?.setVisible(true)
      sliderShift.setValue(0.65, true)
      g3.setCamera([6.2, 5.9, 4.0], [0.72, 0.98, 0.78], !ctx.captureMode)
    } else {
      tgN1.setChecked(true, true)
      tgPcd.setChecked(true, true)
      ptF.label?.setVisible(false)
      ptE.label?.setVisible(true)
      sliderShift.setValue(0, true)
      g3.setCamera([6.4, 5.9, 4.1], [0.78, 1.05, 0.85], !ctx.captureMode)
    }
  }

  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => g3.renderNow(),
    destroy: () => g3.destroy(),
  }
}
