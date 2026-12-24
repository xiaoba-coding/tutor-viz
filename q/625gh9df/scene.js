export function mountScene(ctx) {
  const PI = Math.PI
  const plane = ctx.createPlane2D({
    view: [-2.55, 5.2, -2.55, 2.75],
    preserveAspect: false,
    pad: { top: 44, right: 18, bottom: 34, left: 28 },
    grid: true,
    gridStepX: PI / 3,
    gridStepY: 1,
    axes: true,
    xLabel: 'x',
    yLabel: 'y',
  })

  let progVal = 1.0 // 0..1 shift, 1..2 x-stretch, 2..3 y-stretch

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    const xTicks = [
      [(-2 * PI) / 3, '-2π/3'],
      [-PI / 3, '-π/3'],
      [PI / 3, 'π/3'],
      [PI, 'π'],
      [(4 * PI) / 3, '4π/3'],
    ]
    for (const [tx, lb] of xTicks) {
      plane.segment(plane.gStatic, [tx, -0.09], [tx, 0.09], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [tx, 0], lb, { color: c.muted, size: 10, dy: 16 })
    }
    for (const ty of [-2, -1, 1, 2]) {
      plane.segment(plane.gStatic, [-0.08, ty], [0.08, ty], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [-0.14, ty], String(ty), { color: c.muted, size: 10, anchor: 'end', dy: 3 })
    }

    // Original y = sin x in muted dashed
    plane.curve(plane.gStatic, (x) => Math.sin(x), -2.4, 5.05, {
      color: c.muted,
      width: 1.5,
      dash: '5 4',
      steps: 220,
    })
    plane.label(plane.gStatic, [3.95, -1.25], '原图 y = sin x', { color: c.muted, size: 10.5, anchor: 'middle' })
  }

  function drawDynamic(p) {
    progVal = p
    plane.clearDynamic()
    const c = ctx.colors

    // Stage 1: p ∈ [0,1], shift left by p * π/3
    // Stage 2: p ∈ [1,2], x-stretch factor sx = 1 + (p-1), so ω = 1/sx, φ stays π/3!
    // Stage 3: p ∈ [2,3], y-stretch factor A = 1 + (p-2)
    const phi = p <= 1 ? (PI / 3) * p : PI / 3
    const sx = p <= 1 ? 1 : p <= 2 ? 1 + (p - 1) : 2
    const amp = p <= 2 ? 1 : 1 + (p - 2)
    const omega = 1 / sx

    // Draw current transformed curve in Teaching Blue
    plane.curve(plane.gDyn, (x) => amp * Math.sin(omega * x + phi), -2.4, 5.05, {
      color: c.primary,
      width: 2.6,
      steps: 240,
    })

    // Tracked zero P(-phi * sx, 0) and peak Q((π/2 - phi) * sx, amp)
    const px = -phi * sx
    const qx = (PI / 2 - phi) * sx
    const qy = amp

    // Motion guide arrow for current stage
    if (p > 0.05 && p <= 1.02) {
      plane.arrow(plane.gDyn, [0, 0.35], [px, 0.35], { color: c.red, width: 1.8, headLen: 7, headWidth: 3.3 })
      plane.label(plane.gDyn, [px * 0.5, 0.65], '左移 π/3', { color: c.red, size: 10.5 })
    } else if (p > 1.02 && p <= 2.02) {
      plane.arrow(plane.gDyn, [-PI / 3, -0.45], [px, -0.45], { color: c.red, width: 1.8, headLen: 7, headWidth: 3.3 })
      plane.label(plane.gDyn, [(-PI / 3 + px) * 0.5, -0.78], '横坐标×2', { color: c.red, size: 10.5 })
    } else if (p > 2.02) {
      plane.arrow(plane.gDyn, [qx, 1], [qx, qy], { color: c.red, width: 2.0, headLen: 7, headWidth: 3.4 })
      plane.label(plane.gDyn, [qx + 0.18, (1 + qy) * 0.5], '纵坐标×2', { color: c.red, size: 10.5, anchor: 'start' })
    }

    const pLbl =
      Math.abs(p - 1) < 0.05
        ? '零点 (-π/3, 0)'
        : p >= 1.95
          ? '零点 (-2π/3, 0)'
          : ''
    plane.point(plane.gDyn, [px, 0], {
      color: c.red,
      r: 5,
      label: pLbl,
      dx: -4,
      dy: -14,
      anchor: 'middle',
      labelSize: 10.5,
    })

    const qLbl =
      Math.abs(p - 1) < 0.05
        ? '峰 (π/6, 1)'
        : Math.abs(p - 2) < 0.05
          ? '峰 (π/3, 1)'
          : p >= 2.95
            ? '峰 (π/3, 2)'
            : ''
    plane.point(plane.gDyn, [qx, qy], {
      color: c.red,
      r: 5,
      haloRing: p >= 2.95,
      label: qLbl,
      dx: 10,
      dy: -10,
      anchor: 'start',
      labelSize: 10.5,
    })

    let stageLabel = '原函数'
    let expr = '$\\sin x$'
    if (p <= 0.04) {
      stageLabel = '初始'
      expr = '$\\sin x$'
    } else if (p <= 1.02) {
      stageLabel = '① 左移 π/3'
      expr = Math.abs(p - 1) < 0.04 ? '$\\sin(x+\\frac{\\pi}{3})$' : `$\\sin(x+${(p / 3).toFixed(2)}\\pi)$`
    } else if (p <= 2.02) {
      stageLabel = '② 横伸 2 倍'
      expr = Math.abs(p - 2) < 0.04 ? '$\\sin(\\frac{x}{2}+\\frac{\\pi}{3})$' : `$\\sin(${omega.toFixed(2)}x+\\frac{\\pi}{3})$`
    } else {
      stageLabel = '③ 纵伸 2 倍'
      expr = Math.abs(p - 3) < 0.04 ? '$2\\sin(\\frac{x}{2}+\\frac{\\pi}{3})$' : `$${amp.toFixed(2)}\\sin(\\frac{x}{2}+\\frac{\\pi}{3})$`
    }

    ctx.setReadouts([
      { label: '当前阶段', value: stageLabel, color: 'red' },
      { label: '解析式', value: expr, color: 'blue' },
      { label: '周期 $T$', value: `${(2 * sx).toFixed(1).replace(/\.0$/, '')}π` },
    ])
  }

  const sliderP = ctx.addSlider({
    id: 'prog',
    label: '变换进度',
    min: 0,
    max: 3,
    step: 0.05,
    value: 1.0,
    format: (v) => (v <= 1 ? `① ${Math.round(v * 100)}%` : v <= 2 ? `② ${Math.round((v - 1) * 100)}%` : `③ ${Math.round((v - 2) * 100)}%`),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderP.setValue(1.0, true)
    } else if (idx === 1) {
      sliderP.setValue(2.0, true)
    } else {
      sliderP.setValue(3.0, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(progVal)
    },
  }
}
