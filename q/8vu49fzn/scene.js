export function mountScene(ctx) {
  const PI = Math.PI
  const plane = ctx.createPlane2D({
    view: [-0.45, 2 * PI + 0.45, -0.65, 1.65],
    preserveAspect: false,
    pad: { top: 44, right: 18, bottom: 34, left: 32 },
    grid: true,
    gridStepX: PI / 2,
    gridStepY: 0.5,
    axes: true,
    xLabel: 'x',
    yLabel: 'y',
  })

  const f = (x) => 0.5 - (Math.SQRT2 / 2) * Math.sin(x + PI / 4)
  const Y_MAX = (1 + Math.SQRT2) / 2
  const Y_MIN = (1 - Math.SQRT2) / 2
  let xVal = (5 * PI) / 4

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    // Custom pi ticks on x-axis
    const xTicks = [
      [PI / 2, 'π/2'],
      [PI, 'π'],
      [(3 * PI) / 2, '3π/2'],
      [2 * PI, '2π'],
    ]
    for (const [tx, lb] of xTicks) {
      plane.segment(plane.gStatic, [tx, -0.04], [tx, 0.04], { color: c.axis, width: 1.1 })
      plane.label(plane.gStatic, [tx, 0], lb, { color: c.muted, size: 10.5, dy: 15 })
    }
    for (const ty of [0.5, 1.0, 1.5]) {
      plane.segment(plane.gStatic, [-0.07, ty], [0.07, ty], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [-0.12, ty], ty.toFixed(1), { color: c.muted, size: 10, anchor: 'end', dy: 3 })
    }

    // Midline y = 1/2
    plane.segment(plane.gStatic, [0, 0.5], [2 * PI, 0.5], { color: c.muted, width: 1.3, dash: '5 4' })
    plane.label(plane.gStatic, [0.18, 0.5], '中线 y = 1/2', { color: c.muted, size: 10.5, anchor: 'start', dy: -8 })

    // Peak bound y = (1 + √2)/2
    plane.segment(plane.gStatic, [0, Y_MAX], [2 * PI, Y_MAX], { color: c.red, width: 1.2, dash: '5 4', opacity: 0.7 })
    plane.label(plane.gStatic, [0.18, Y_MAX], '最大值 (1+√2)/2 ≈ 1.21', { color: c.red, size: 10.5, anchor: 'start', dy: -8 })

    // Valley bound y = (1 - √2)/2
    plane.segment(plane.gStatic, [0, Y_MIN], [2 * PI, Y_MIN], { color: c.muted, width: 1, dash: '3 4', opacity: 0.55 })

    // Main curve in Teaching Blue
    plane.curve(plane.gStatic, f, -0.25, 2 * PI + 0.25, { color: c.primary, width: 2.6, steps: 220 })
    plane.label(plane.gStatic, [2.35, 0.96], 'y = 1/2 - (√2/2)sin(x + π/4)', {
      color: c.primary,
      size: 11,
      anchor: 'middle',
    })

    // Reference peak marker at x = 5π/4
    plane.point(plane.gStatic, [(5 * PI) / 4, Y_MAX], { color: c.primary, r: 4, hollow: true })
  }

  function drawDynamic(x) {
    xVal = x
    plane.clearDynamic()
    const c = ctx.colors

    const y = f(x)
    const phase = x + PI / 4
    const sinP = Math.sin(phase)
    const isPeak = Math.abs(x - (5 * PI) / 4) < 0.08
    const isValley = Math.abs(x - PI / 4) < 0.08

    // Vertical deviation segment from midline y=0.5 to curve point (x, y)
    plane.segment(plane.gDyn, [x, 0.5], [x, y], { color: c.red, width: 3.2 })
    plane.segment(plane.gDyn, [x, 0], [x, 0.5], { color: c.muted, width: 1.2, dash: '3 3' })

    if (Math.abs(y - 0.5) > 0.22) {
      const sign = y >= 0.5 ? '+' : ''
      plane.label(plane.gDyn, [x, (0.5 + y) * 0.5], isPeak ? '+√2/2' : `${sign}${(y - 0.5).toFixed(2)}`, {
        color: c.red,
        size: 10.5,
        anchor: x > 4.6 ? 'end' : 'start',
        dx: x > 4.6 ? -8 : 8,
      })
    }

    const ptLabel = isPeak
      ? '波峰 x = 5π/4'
      : isValley
        ? '波谷 (π/4, (1-√2)/2)'
        : `(${(x / PI).toFixed(2)}π, ${y.toFixed(2)})`

    plane.point(plane.gDyn, [x, y], {
      color: c.red,
      r: 5.5,
      haloRing: isPeak,
      label: ptLabel,
      dx: x > 4.6 ? -10 : 10,
      dy: y > 0.5 ? -14 : 16,
      anchor: x > 4.6 ? 'end' : 'start',
      labelSize: 11,
    })

    ctx.setReadouts([
      { label: '$x$', value: isPeak ? '$\\frac{5\\pi}{4}$' : isValley ? '$\\frac{\\pi}{4}$' : `$${(x / PI).toFixed(2)}\\pi$` },
      { label: '$\\sin(x+\\frac{\\pi}{4})$', value: isPeak ? '$-1$' : isValley ? '$+1$' : sinP.toFixed(2), color: isPeak ? 'red' : 'blue' },
      { label: '$y$', value: isPeak ? '$\\frac{1+\\sqrt{2}}{2}\\approx 1.21$' : y.toFixed(3), color: isPeak ? 'red' : undefined },
    ])
  }

  const sliderX = ctx.addSlider({
    id: 'x',
    label: '扫描自变量 $x\\in[0,2\\pi]$',
    min: 0,
    max: 2 * PI,
    step: PI / 24,
    value: (5 * PI) / 4,
    format: (v) => `${(v / PI).toFixed(2)}π`,
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderX.setValue(PI / 4, true)
    } else if (idx === 1) {
      sliderX.setValue((3 * PI) / 4, true)
    } else {
      sliderX.setValue((5 * PI) / 4, true)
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
