export function mountScene(ctx) {
  const plane = ctx.createPlane2D({
    view: [-0.35, 5.55, -0.45, 7.6],
    preserveAspect: false,
    pad: { top: 44, right: 20, bottom: 34, left: 28 },
    grid: true,
    gridStepX: 1,
    gridStepY: 1,
    axes: true,
    xLabel: 'x',
    yLabel: 'y',
  })

  let xVal = 2.0
  let showDecomp = true

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    // Ticks
    for (const tx of [1, 2, 3, 4, 5]) {
      plane.segment(plane.gStatic, [tx, -0.1], [tx, 0.1], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [tx, 0], String(tx), { color: c.muted, size: 10.5, dy: 15 })
    }
    for (const ty of [1, 2, 3, 4, 5, 6, 7]) {
      plane.segment(plane.gStatic, [-0.07, ty], [0.07, ty], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [-0.14, ty], String(ty), { color: c.muted, size: 10, anchor: 'end', dy: 3 })
    }

    // Asymptotes x = 1, y = x, and offset baseline y = 1
    plane.segment(plane.gStatic, [1, -0.3], [1, 7.4], { color: c.muted, width: 1.3, dash: '5 4', opacity: 0.75 })
    plane.label(plane.gStatic, [1, 7.15], '渐近线 x = 1', { color: c.muted, size: 10.5, anchor: 'start', dx: 6 })

    plane.segment(plane.gStatic, [0, 0], [5.4, 5.4], { color: c.muted, width: 1.2, dash: '4 4', opacity: 0.65 })
    plane.label(plane.gStatic, [4.85, 4.75], 'y = x', { color: c.muted, size: 10.5, anchor: 'start', dy: 11 })

    plane.segment(plane.gStatic, [1, 1], [5.4, 1], { color: c.muted, width: 1, dash: '3 4', opacity: 0.5 })

    // Horizontal tangent at minimum y = 3
    plane.segment(plane.gStatic, [1, 3], [5.3, 3], { color: c.primary, width: 1.2, dash: '5 4', opacity: 0.55 })

    // Main curve f(x) = x + 1/(x-1) for x > 1 in Teaching Blue
    plane.curve(plane.gStatic, (x) => x + 1 / (x - 1), 1.155, 5.4, { color: c.primary, width: 2.6 })
    plane.label(plane.gStatic, [3.95, 5.8], 'y = x + 1/(x-1)', { color: c.primary, size: 11.5, anchor: 'middle' })

    // Reference minimum point (2, 3)
    plane.point(plane.gStatic, [2, 3], { color: c.primary, r: 4, hollow: true })
  }

  function drawDynamic(x) {
    xVal = x
    plane.clearDynamic()
    const c = ctx.colors

    const t = x - 1
    const invT = 1 / t
    const y = x + invT
    const isMin = Math.abs(x - 2) < 0.03

    if (showDecomp) {
      // Three stacked vertical decomposition bars at abscissa x
      plane.segment(plane.gDyn, [x, 0], [x, 1], { color: c.muted, width: 4.2, opacity: 0.65 })
      plane.segment(plane.gDyn, [x, 1], [x, x], { color: c.primary, width: 4.2, opacity: 0.85 })
      plane.segment(plane.gDyn, [x, x], [x, y], { color: c.red, width: 4.2, opacity: 0.9 })

      const sideRight = x < 3.9
      const dx = sideRight ? 10 : -10
      const anchor = sideRight ? 'start' : 'end'

      plane.label(plane.gDyn, [x, 0.5], '+1', { color: c.muted, size: 10, anchor, dx })
      if (t >= 0.45) {
        plane.label(plane.gDyn, [x, 1 + t * 0.5], `x-1 = ${t.toFixed(2).replace(/\.00$/, '')}`, {
          color: c.primary,
          size: 10.5,
          anchor,
          dx,
        })
      }
      if (invT >= 0.45 && y <= 7.4) {
        plane.label(plane.gDyn, [x, x + invT * 0.5], `1/(x-1) = ${invT.toFixed(2).replace(/\.00$/, '')}`, {
          color: c.red,
          size: 10.5,
          anchor,
          dx,
        })
      }
    } else {
      plane.segment(plane.gDyn, [x, 0], [x, y], { color: c.muted, width: 1.2, dash: '3 3' })
    }

    // Dynamic point P(x, f(x))
    plane.point(plane.gDyn, [x, y], {
      color: c.red,
      r: 5.5,
      haloRing: isMin,
      label: isMin ? '最小值点 (2, 3)' : `P(${x.toFixed(2).replace(/\.00$/, '')}, ${y.toFixed(2)})`,
      dx: x > 3.6 ? -10 : 10,
      dy: -12,
      anchor: x > 3.6 ? 'end' : 'start',
      labelSize: 11.5,
    })

    ctx.setReadouts([
      { label: '$x-1$', value: t.toFixed(2), color: 'blue' },
      { label: '$\\frac{1}{x-1}$', value: invT.toFixed(2), color: 'red' },
      { label: '$f(x)$', value: isMin ? '$3$（取等）' : y.toFixed(2), color: isMin ? 'red' : undefined },
    ])
  }

  const sliderX = ctx.addSlider({
    id: 'x',
    label: '自变量 $x\\,(x>1)$',
    min: 1.2,
    max: 5.0,
    step: 0.05,
    value: 2.0,
    format: (v) => v.toFixed(2),
    onChange: (v) => drawDynamic(v),
  })

  ctx.addToggle({
    id: 'decomp',
    label: '显示三段凑项拆解',
    checked: true,
    onChange: (v) => {
      showDecomp = v
      drawDynamic(xVal)
    },
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderX.setValue(3.8, true)
    } else if (idx === 1) {
      sliderX.setValue(1.4, true)
    } else {
      sliderX.setValue(2.0, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(xVal)
    },
  }
}
