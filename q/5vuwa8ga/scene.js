export function mountScene(ctx) {
  const plane = ctx.createPlane2D({
    view: [-4.5, 4.5, -1.1, 4.3],
    preserveAspect: true,
    pad: { top: 44, right: 18, bottom: 32, left: 20 },
    grid: true,
    gridStepX: 1,
    gridStepY: 1,
    axes: true,
    xLabel: 'x',
    yLabel: 'y',
  })

  let mVal = 1.0

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    for (const tx of [-4, -3, -2, -1, 1, 2, 3, 4]) {
      plane.segment(plane.gStatic, [tx, -0.1], [tx, 0.1], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [tx, 0], String(tx), { color: c.muted, size: 10, dy: 14 })
    }
    for (const ty of [1, 2, 3, 4]) {
      plane.segment(plane.gStatic, [-0.1, ty], [0.1, ty], { color: c.axis, width: 1 })
      if (ty !== 2) {
        plane.label(plane.gStatic, [-0.16, ty], String(ty), { color: c.muted, size: 10, anchor: 'end', dy: 3 })
      }
    }

    // Locus line y = 2
    plane.segment(plane.gStatic, [-4.3, 2], [4.3, 2], { color: c.primary, width: 1.5, dash: '5 4', opacity: 0.75 })
    plane.label(plane.gStatic, [4.25, 2], '动点轨迹 y = 2', { color: c.primary, size: 10.5, anchor: 'end', dy: 15 })

    // Reference trap candidate (-1, 2)
    plane.point(plane.gStatic, [-1, 2], { color: c.muted, r: 4, hollow: true })
    plane.point(plane.gStatic, [1, 2], { color: c.primary, r: 4, hollow: true })
  }

  function drawDynamic(m) {
    mVal = m
    plane.clearDynamic()
    const c = ctx.colors

    const r = Math.hypot(m, 2)
    const cosA = m / r
    const alphaRad = Math.atan2(2, m)
    const alphaDeg = (alphaRad * 180) / Math.PI
    const isHit = Math.abs(m - 1) < 0.04
    const isTrap = Math.abs(m + 1) < 0.04

    // Ray from O through P(m, 2) extended slightly
    const ext = (r + 0.9) / r
    plane.arrow(plane.gDyn, [0, 0], [m * ext, 2 * ext], { color: c.primary, width: 2.2, headLen: 8, headWidth: 3.8 })

    // Right triangle legs (m, 0) -> (m, 2) and (0, 0) -> (m, 0)
    plane.segment(plane.gDyn, [m, 0], [m, 2], { color: c.muted, width: 1.3, dash: '4 3' })
    plane.segment(plane.gDyn, [0, 0], [m, 0], { color: c.red, width: 2.6 })

    // Angle arc alpha from +x axis to ray OP
    const rArc = 0.72
    plane.parametric(plane.gDyn, (t) => [rArc * Math.cos(t), rArc * Math.sin(t)], 0, alphaRad, {
      color: c.primary,
      width: 1.8,
      steps: 48,
    })
    const midA = alphaRad * 0.5
    plane.label(plane.gDyn, [0.98 * Math.cos(midA), 0.98 * Math.sin(midA)], 'α', {
      color: c.primary,
      size: 12,
      italic: true,
    })

    // Length label r along OP
    const nx = -2 / r
    const ny = m / r
    const sign = m >= 0 ? 1 : -1
    plane.label(plane.gDyn, [m * 0.52 + sign * nx * 0.34, 1.04 + sign * ny * 0.34], `r=${r.toFixed(2)}`, {
      color: c.primary,
      size: 10.5,
      anchor: 'middle',
    })

    // Point P(m, 2)
    const tag = isHit
      ? 'P(1, 2) ✓'
      : isTrap
        ? 'P(-1, 2) 舍去'
        : `P(${m.toFixed(2).replace(/\.00$/, '')}, 2)`

    plane.point(plane.gDyn, [m, 2], {
      color: c.red,
      r: 5.5,
      haloRing: isHit || isTrap,
      label: tag,
      dx: m > 2.8 ? -8 : m < -2.8 ? 8 : 0,
      dy: -18,
      anchor: m > 2.8 ? 'end' : m < -2.8 ? 'start' : 'middle',
      labelSize: 11.5,
    })

    ctx.setReadouts([
      { label: '$m$', value: m.toFixed(2).replace(/\.00$/, ''), color: isHit ? 'red' : undefined },
      { label: '$r=\\sqrt{m^2+4}$', value: isHit || isTrap ? '$\\sqrt{5}$' : r.toFixed(2), color: 'blue' },
      {
        label: '$\\cos\\alpha=\\frac{m}{r}$',
        value: isHit ? '$+\\frac{\\sqrt{5}}{5}$' : isTrap ? '$-\\frac{\\sqrt{5}}{5}$' : cosA.toFixed(3),
        color: isHit ? 'red' : cosA < 0 ? 'red' : 'blue',
      },
      { label: '$\\alpha$', value: `${alphaDeg.toFixed(1)}°` },
    ])
  }

  const sliderM = ctx.addSlider({
    id: 'm',
    label: '横坐标 $m$',
    min: -4,
    max: 4,
    step: 0.25,
    value: 1.0,
    format: (v) => v.toFixed(2),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderM.setValue(2.0, true)
    } else if (idx === 1) {
      sliderM.setValue(-1.0, true)
    } else {
      sliderM.setValue(1.0, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(mVal)
    },
  }
}
