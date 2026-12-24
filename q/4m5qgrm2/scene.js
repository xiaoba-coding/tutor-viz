export function mountScene(ctx) {
  const plane = ctx.createPlane2D({
    view: [-1.52, 1.52, -1.25, 1.48],
    preserveAspect: true,
    pad: { top: 44, right: 18, bottom: 28, left: 18 },
    grid: true,
    gridStepX: 0.5,
    gridStepY: 0.5,
    axes: true,
    xLabel: 'x (cosθ)',
    yLabel: 'y (sinθ)',
  })

  const TARGET_DEG = (Math.atan2(4, -3) * 180) / Math.PI // 126.8699°
  let degVal = TARGET_DEG

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    // Unit circle ticks ±1
    for (const t of [-1, 1]) {
      plane.label(plane.gStatic, [t, 0], String(t), { color: c.muted, size: 10, dy: 14, dx: t > 0 ? 8 : -8 })
      plane.label(plane.gStatic, [0, t], String(t), { color: c.muted, size: 10, anchor: 'end', dx: -6, dy: t > 0 ? -6 : 12 })
    }

    // Lower semicircle (invalid since θ ∈ (0, π)) in muted dashed
    plane.parametric(plane.gStatic, (t) => [Math.cos(t), Math.sin(t)], Math.PI, Math.PI * 2, {
      color: c.muted,
      width: 1.4,
      dash: '4 4',
      steps: 90,
    })

    // Upper semicircle θ ∈ (0, π) in Teaching Blue
    plane.parametric(plane.gStatic, (t) => [Math.cos(t), Math.sin(t)], 0, Math.PI, {
      color: c.primary,
      width: 2.5,
      steps: 100,
    })
    plane.point(plane.gStatic, [1, 0], { color: c.primary, r: 3.5, hollow: true })
    plane.point(plane.gStatic, [-1, 0], { color: c.primary, r: 3.5, hollow: true })

    // Line x + y = 1/5
    plane.segment(plane.gStatic, [-1.1, 1.3], [1.3, -1.1], { color: c.primary, width: 1.7, dash: '6 4' })
    plane.label(plane.gStatic, [-1.05, 1.3], 'x + y = 1/5', { color: c.primary, size: 11, anchor: 'start', dx: 4, dy: -4 })

    // Invalid lower-half intersection (4/5, -3/5)
    plane.point(plane.gStatic, [0.8, -0.6], {
      color: c.muted,
      r: 4,
      hollow: true,
      label: '(4/5, -3/5) 舍',
      dx: 6,
      dy: 12,
      anchor: 'start',
      labelSize: 10,
    })
  }

  function drawDynamic(deg) {
    degVal = deg
    const snapped = Math.abs(deg - TARGET_DEG) < 1.2
    const rad = snapped ? Math.atan2(4, -3) : (deg * Math.PI) / 180
    const cx = snapped ? -0.6 : Math.cos(rad)
    const sy = snapped ? 0.8 : Math.sin(rad)
    const sum = cx + sy
    const prod = cx * sy
    const diff = sy - cx
    const tanv = sy / cx

    plane.clearDynamic()
    const c = ctx.colors

    // Angle arc θ
    const rArc = 0.28
    plane.parametric(plane.gDyn, (t) => [rArc * Math.cos(t), rArc * Math.sin(t)], 0, rad, {
      color: c.primary,
      width: 1.8,
      steps: 40,
    })
    plane.label(plane.gDyn, [0.4 * Math.cos(rad * 0.5), 0.4 * Math.sin(rad * 0.5)], 'θ', {
      color: c.primary,
      size: 11.5,
      italic: true,
    })

    // Radius OP + projections
    plane.segment(plane.gDyn, [0, 0], [cx, sy], { color: c.red, width: 2.3 })
    plane.segment(plane.gDyn, [cx, sy], [cx, 0], { color: c.muted, width: 1.2, dash: '3 3' })
    plane.segment(plane.gDyn, [cx, sy], [0, sy], { color: c.muted, width: 1.2, dash: '3 3' })
    plane.segment(plane.gDyn, [0, 0], [cx, 0], { color: c.red, width: 2.6, opacity: 0.75 })
    plane.segment(plane.gDyn, [0, 0], [0, sy], { color: c.primary, width: 2.6, opacity: 0.75 })

    // Point P(cosθ, sinθ)
    plane.point(plane.gDyn, [cx, sy], {
      color: c.red,
      r: 5.5,
      haloRing: snapped,
      label: snapped ? 'P(-3/5, 4/5)' : `P(${cx.toFixed(2)}, ${sy.toFixed(2)})`,
      dx: cx < 0 ? -10 : 10,
      dy: -12,
      anchor: cx < 0 ? 'end' : 'start',
      labelSize: 11.5,
    })

    ctx.setReadouts([
      { label: '$\\sin\\theta+\\cos\\theta$', value: snapped ? '$\\frac{1}{5}$' : sum.toFixed(2), color: snapped ? 'red' : undefined },
      { label: '$\\sin\\theta\\cos\\theta$', value: snapped ? '$-\\frac{12}{25}$' : prod.toFixed(2), color: snapped ? 'blue' : undefined },
      { label: '$\\sin\\theta-\\cos\\theta$', value: snapped ? '$+\\frac{7}{5}$' : diff.toFixed(2), color: snapped ? 'red' : undefined },
      { label: '$\\tan\\theta$', value: snapped ? '$-\\frac{4}{3}$' : Math.abs(cx) < 0.03 ? '不存在' : tanv.toFixed(2) },
    ])
  }

  const sliderDeg = ctx.addSlider({
    id: 'deg',
    label: '旋转角 $\\theta\\in(0^\\circ,180^\\circ)$',
    min: 10,
    max: 170,
    step: 1,
    value: 127,
    format: (v) => (Math.abs(v - TARGET_DEG) < 1.2 ? '126.9°' : `${Math.round(v)}°`),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderDeg.setValue(50, true)
    } else if (idx === 1) {
      sliderDeg.setValue(127, true)
    } else {
      sliderDeg.setValue(127, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(degVal)
    },
  }
}
