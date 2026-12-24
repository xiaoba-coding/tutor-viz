export function mountScene(ctx) {
  const plane = ctx.createPlane2D({
    view: [-4.4, 6.8, -1.6, 13.0],
    preserveAspect: false,
    pad: { top: 44, right: 24, bottom: 38, left: 26 },
    grid: true,
    gridStepX: 1,
    gridStepY: 2,
    axes: true,
    xLabel: 'x',
    yLabel: 'y',
  })

  let kVal = 10
  let showWrongBranch = true

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    // Subtle textbook axis ticks
    for (const tx of [-3, -2, -1, 1, 2, 3, 4, 5, 6]) {
      plane.segment(plane.gStatic, [tx, -0.15], [tx, 0.15], { color: c.axis, width: 1 })
    }
    for (const ty of [2, 4, 6, 8, 10, 12]) {
      plane.segment(plane.gStatic, [-0.1, ty], [0.1, ty], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [-0.18, ty], String(ty), { color: c.muted, size: 10, anchor: 'end', dy: 3 })
    }

    // Both valid branches of f(x) unified in ONE Teaching Blue
    plane.curve(plane.gStatic, (x) => x * x + 1, -3.45, 0, { color: c.primary, width: 2.5 })
    plane.curve(plane.gStatic, (x) => 2 * x, 0.02, 6.4, { color: c.primary, width: 2.5 })

    // Invalid extension in restrained gray dashed curve
    if (showWrongBranch) {
      plane.curve(plane.gStatic, (x) => x * x + 1, 0, 3.45, { color: c.muted, width: 1.3, dash: '4 4', opacity: 0.6 })
      plane.label(plane.gStatic, [3.35, 11.7], '无效延伸 (x>0)', { color: c.muted, size: 10.5, anchor: 'middle' })
    }

    // Boundary points at x = 0: solid (0,1) and hollow (0,0)
    plane.point(plane.gStatic, [0, 1], { color: c.primary, r: 4, label: '(0, 1)', dx: -8, dy: -7, anchor: 'end', labelSize: 11 })
    plane.point(plane.gStatic, [0, 0], { color: c.primary, r: 4, hollow: true })

    // Clean curve equations in ink/blue
    plane.label(plane.gStatic, [-2.25, 4.2], 'y = x² + 1  (x ≤ 0)', { color: c.primary, size: 11, anchor: 'end' })
    plane.label(plane.gStatic, [4.25, 7.6], 'y = 2x  (x > 0)', { color: c.primary, size: 11, anchor: 'start' })
  }

  function drawDynamic(k) {
    kVal = k
    plane.clearDynamic()
    const c = ctx.colors

    // Focus Red: horizontal scan line y = k and real roots
    plane.segment(plane.gDyn, [-4.3, k], [6.6, k], { color: c.red, width: 1.8, dash: '6 4' })
    plane.label(plane.gDyn, [6.5, k], `y = ${k.toFixed(1).replace(/\.0$/, '')}`, {
      color: c.red,
      size: 11.5,
      anchor: 'end',
      dy: -8,
    })

    const roots = []
    if (k >= 1) {
      const xL = -Math.sqrt(k - 1)
      roots.push(xL)
      plane.segment(plane.gDyn, [xL, k], [xL, 0], { color: c.muted, width: 1.2, dash: '3 3' })
      plane.point(plane.gDyn, [xL, k], { color: c.red, r: 5 })
      plane.point(plane.gDyn, [xL, 0], {
        color: c.red,
        r: 3.5,
        label: `a₁ = ${xL.toFixed(2).replace(/\.00$/, '')}`,
        dx: 0,
        dy: 16,
        anchor: 'middle',
        labelSize: 11.5,
      })
    }

    if (k > 0) {
      const xR = k / 2
      roots.push(xR)
      plane.segment(plane.gDyn, [xR, k], [xR, 0], { color: c.muted, width: 1.2, dash: '3 3' })
      plane.point(plane.gDyn, [xR, k], { color: c.red, r: 5 })
      plane.point(plane.gDyn, [xR, 0], {
        color: c.red,
        r: 3.5,
        label: `a₂ = ${xR.toFixed(2).replace(/\.00$/, '')}`,
        dx: xR < 0.85 ? 20 : 0,
        dy: 16,
        anchor: xR < 0.85 ? 'start' : 'middle',
        labelSize: 11.5,
      })
    }

    // False root marked unobtrusively in neutral gray hollow dot
    if (showWrongBranch && k > 1.05) {
      const xFake = Math.sqrt(k - 1)
      const tooCloseToRight = Math.abs(xFake - k / 2) < 1.15
      plane.point(plane.gDyn, [xFake, k], {
        color: c.muted,
        r: 4,
        hollow: true,
        label: `舍去 x=+${xFake.toFixed(1).replace(/\.0$/, '')}`,
        dx: tooCloseToRight ? -6 : 6,
        dy: tooCloseToRight ? -11 : -9,
        anchor: tooCloseToRight ? 'end' : 'start',
        labelSize: 10.5,
      })
    }

    const hitTarget = Math.abs(k - 10) < 0.05
    ctx.setReadouts([
      { label: '$y=k$', value: k.toFixed(1).replace(/\.0$/, ''), color: hitTarget ? 'red' : undefined },
      { label: '左支根', value: k >= 1 ? (-Math.sqrt(k - 1)).toFixed(2).replace(/\.00$/, '') : '无', color: hitTarget ? 'red' : 'blue' },
      { label: '右支根', value: k > 0 ? (k / 2).toFixed(2).replace(/\.00$/, '') : '无', color: hitTarget ? 'red' : 'blue' },
      { label: '解数', value: `${roots.length}` },
    ])
  }

  const sliderK = ctx.addSlider({
    id: 'k',
    label: '扫描线 $y=k$',
    min: 0.2,
    max: 12,
    step: 0.2,
    value: 10,
    format: (v) => v.toFixed(1),
    onChange: (v) => drawDynamic(v),
  })

  ctx.addToggle({
    id: 'ghost',
    label: '显示无效延伸段（增根警示）',
    checked: true,
    onChange: (v) => {
      showWrongBranch = v
      drawStatic()
      drawDynamic(kVal)
    },
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderK.setValue(0.6, true)
    } else if (idx === 1) {
      sliderK.setValue(5.0, true)
    } else {
      sliderK.setValue(10.0, true)
    }
  }

  drawStatic()
  applyStep(2)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(kVal)
    },
  }
}
