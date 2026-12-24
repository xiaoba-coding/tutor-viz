export function mountScene(ctx) {
  const PI = Math.PI
  const STEP_UNIT = PI / 12 // 1 unit = π/12
  const plane = ctx.createPlane2D({
    view: [-1.15, PI + 0.35, -2.55, 2.75],
    preserveAspect: false,
    pad: { top: 44, right: 18, bottom: 34, left: 26 },
    grid: true,
    gridStepX: PI / 4,
    gridStepY: 1,
    axes: true,
    xLabel: 'x',
    yLabel: 'y',
  })

  let shiftUnits = -1 // -1 means left by π/12

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    const xTicks = [
      [-PI / 6, '-π/6'],
      [PI / 4, 'π/4'],
      [PI / 2, 'π/2'],
      [(3 * PI) / 4, '3π/4'],
      [PI, 'π'],
    ]
    for (const [tx, lb] of xTicks) {
      plane.segment(plane.gStatic, [tx, -0.09], [tx, 0.09], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [tx, 0], lb, { color: c.muted, size: 10, dy: 16 })
    }
    for (const ty of [-2, -1, 1, 2]) {
      plane.segment(plane.gStatic, [-0.04, ty], [0.04, ty], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [-0.08, ty], String(ty), { color: c.muted, size: 10, anchor: 'end', dy: 3 })
    }

    // Original curve y = 2sin(2x) in muted dashed
    plane.curve(plane.gStatic, (x) => 2 * Math.sin(2 * x), -0.78, PI + 0.25, {
      color: c.muted,
      width: 1.6,
      dash: '5 4',
      steps: 220,
    })
    plane.label(plane.gStatic, [2.45, -2.28], '原图 y = 2sin2x', { color: c.muted, size: 10.5, anchor: 'middle' })

    // Target curve y = 2sin(2x + π/6) in Teaching Blue
    plane.curve(plane.gStatic, (x) => 2 * Math.sin(2 * x + PI / 6), -0.78, PI + 0.25, {
      color: c.primary,
      width: 2.6,
      steps: 220,
    })
    plane.label(plane.gStatic, [0.75, 2.34], '目标 y = 2sin(2x + π/6)', { color: c.primary, size: 11, anchor: 'start' })

    // Key zeros: (0,0) on original, (-π/12, 0) on target
    plane.point(plane.gStatic, [0, 0], { color: c.muted, r: 4, hollow: true })
    plane.point(plane.gStatic, [-PI / 12, 0], { color: c.primary, r: 4.2 })
  }

  function formatShiftText(u) {
    if (Math.abs(u) < 0.01) return '0'
    const dir = u < 0 ? '左移' : '右移'
    const a = Math.abs(u)
    if (Math.abs(a - 1) < 0.01) return `${dir} π/12`
    if (Math.abs(a - 2) < 0.01) return `${dir} π/6`
    if (Math.abs(a - 3) < 0.01) return `${dir} π/4`
    return `${dir} ${(a / 12).toFixed(2)}π`
  }

  function drawDynamic(u) {
    shiftUnits = u
    plane.clearDynamic()
    const c = ctx.colors

    const dx = u * STEP_UNIT // positive = right, negative = left
    const isMatch = Math.abs(u + 1) < 0.02
    const isWrongTrap = Math.abs(u + 2) < 0.02

    // Shifted curve: y = 2 sin(2(x - dx)) = 2 sin(2x - 2*dx)
    plane.curve(plane.gDyn, (x) => 2 * Math.sin(2 * (x - dx)), -0.78, PI + 0.25, {
      color: c.red,
      width: isMatch ? 2.8 : 2.3,
      dash: isMatch ? undefined : '6 3',
      steps: 220,
    })

    // Tracked characteristic zero from (0,0) to (dx, 0)
    if (Math.abs(u) > 0.05) {
      plane.arrow(plane.gDyn, [0, 0.55], [dx, 0.55], { color: c.red, width: 2.0, headLen: 7, headWidth: 3.4 })
      plane.segment(plane.gDyn, [dx, 0], [dx, 0.55], { color: c.red, width: 1.1, dash: '3 3' })
      plane.label(plane.gDyn, [dx * 0.5, 0.85], formatShiftText(u), {
        color: c.red,
        size: 10.5,
        anchor: 'middle',
      })
    }

    plane.point(plane.gDyn, [dx, 0], {
      color: c.red,
      r: 5.2,
      haloRing: isMatch,
      label: isMatch ? '(-π/12, 0) 重合' : isWrongTrap ? '(-π/6, 0) 过头' : '',
      dx: 6,
      dy: 32,
      anchor: 'start',
      labelSize: 10.5,
    })

    // Phase term -2*dx = (-2*u)/12 * pi = (-u/6) * pi
    const phaseCoeff = -u / 6
    const exprTex =
      Math.abs(u) < 0.01
        ? '$2\\sin 2x$'
        : isMatch
          ? '$2\\sin(2x+\\frac{\\pi}{6})$'
          : isWrongTrap
            ? '$2\\sin(2x+\\frac{\\pi}{3})$'
            : `$2\\sin(2x${phaseCoeff >= 0 ? '+' : ''}${phaseCoeff.toFixed(2)}\\pi)$`

    ctx.setReadouts([
      { label: '平移操作', value: formatShiftText(u), color: isMatch ? 'red' : undefined },
      { label: '当前解析式', value: exprTex, color: isMatch ? 'red' : 'blue' },
      { label: '重合判定', value: isMatch ? '完全重合' : isWrongTrap ? '相位多一倍' : '未重合', color: isMatch ? 'red' : undefined },
    ])
  }

  const sliderU = ctx.addSlider({
    id: 'shift',
    label: '平移量（负左正右）',
    min: -3,
    max: 3,
    step: 0.25,
    value: -1,
    format: (v) => formatShiftText(v),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderU.setValue(0, true)
    } else if (idx === 1) {
      sliderU.setValue(-2, true)
    } else {
      sliderU.setValue(-1, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(shiftUnits)
    },
  }
}
