export function mountScene(ctx) {
  const plane = ctx.createPlane2D({
    view: [-0.25, 5.45, -3.9, 9.2],
    preserveAspect: false,
    pad: { top: 44, right: 18, bottom: 34, left: 30 },
    grid: true,
    gridStepX: 1,
    gridStepY: 2,
    axes: true,
    xLabel: 'n (x)',
    yLabel: 'aₙ',
  })

  let kVal = -2.5

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    for (const tx of [1, 2, 3, 4, 5]) {
      plane.segment(plane.gStatic, [tx, -0.18], [tx, 0.18], { color: c.axis, width: 1.1 })
      plane.label(plane.gStatic, [tx, 0], String(tx), { color: c.muted, size: 10.5, dy: 15 })
    }
    for (const ty of [-2, 2, 4, 6, 8]) {
      plane.segment(plane.gStatic, [-0.08, ty], [0.08, ty], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [-0.14, ty], String(ty), { color: c.muted, size: 10, anchor: 'end', dy: 3 })
    }

    // Critical midpoint vertical reference x = 1.5 (between n=1 and n=2)
    plane.segment(plane.gStatic, [1.5, -3.7], [1.5, 8.8], { color: c.muted, width: 1.2, dash: '4 4', opacity: 0.7 })
    plane.label(plane.gStatic, [1.5, 8.5], '中点线 x = 1.5', { color: c.muted, size: 10, anchor: 'start', dx: 5 })
  }

  function drawDynamic(k) {
    kVal = k
    plane.clearDynamic()
    const c = ctx.colors

    const f = (x) => x * x + k * x
    const axisX = -k / 2
    const vertexY = f(axisX)
    const isInc = k > -3 + 1e-4
    const isTie = Math.abs(k + 3) < 0.03
    const isHiddenBonus = k > -3 + 1e-4 && k < -2 - 1e-4

    // Continuous parabola y = x^2 + kx in muted dashed (clipped to viewport)
    plane.curve(plane.gDyn, (x) => {
      const y = f(x)
      return y >= -3.8 && y <= 9.0 ? y : NaN
    }, 0.1, 5.2, { color: c.muted, width: 1.5, dash: '5 4', steps: 200 })

    // Symmetry axis x = -k/2 in Teaching Blue dashed
    if (axisX >= -0.1 && axisX <= 5.2) {
      plane.segment(plane.gDyn, [axisX, -3.7], [axisX, Math.min(8.0, Math.max(2.2, vertexY + 3.2))], {
        color: c.primary,
        width: 1.4,
        dash: '4 3',
        opacity: 0.8,
      })
      plane.label(plane.gDyn, [axisX, -3.35], `轴 x=${axisX.toFixed(2).replace(/\.00$/, '')}`, {
        color: c.primary,
        size: 10.5,
        anchor: axisX > 2.2 ? 'end' : 'start',
        dx: axisX > 2.2 ? -5 : 5,
      })
    }

    // Discrete sequence points (n, a_n) for n=1..5
    const pts = [1, 2, 3, 4, 5].map((n) => [n, f(n)])

    // Polygonal segments between consecutive integer terms
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p1 = pts[i]
      const p2 = pts[i + 1]
      const col = i === 0 ? c.red : c.primary
      if (p1[1] <= 9.1 && p2[1] <= 9.1) {
        plane.segment(plane.gDyn, p1, p2, { color: col, width: i === 0 ? 2.6 : 1.8 })
      }
    }

    // Plot points
    for (let i = 0; i < pts.length; i += 1) {
      const [n, y] = pts[i]
      if (y < -3.8 || y > 9.1) continue
      const isKey = n === 1 || n === 2
      plane.point(plane.gDyn, [n, y], {
        color: isKey ? c.red : c.primary,
        r: isKey ? 5.2 : 4.2,
        haloRing: isKey && (isTie || isHiddenBonus),
        label: n === 1 ? `a₁=${y.toFixed(1).replace(/\.0$/, '')}` : n === 2 ? `a₂=${y.toFixed(1).replace(/\.0$/, '')}` : `a${n}`,
        dx: n === 1 ? -8 : 8,
        dy: n === 1 ? -11 : n === 2 ? (y <= pts[0][1] + 0.3 ? 16 : -11) : -10,
        anchor: n === 1 ? 'end' : 'start',
        labelSize: isKey ? 10.8 : 10,
      })
    }

    // Highlight note when k in (-3, -2): continuous dips yet discrete strictly increases
    if (isHiddenBonus) {
      plane.label(plane.gDyn, [3.35, -1.6], '连续曲线先降后升，但离散点 a₁ < a₂ < a₃ 仍递增', {
        color: c.red,
        size: 10.5,
        anchor: 'middle',
      })
    } else if (isTie) {
      plane.label(plane.gDyn, [3.4, -1.6], 'k = -3 时对称轴过 1.5，a₁ = a₂ = -2 不递增', {
        color: c.red,
        size: 10.5,
        anchor: 'middle',
      })
    }

    const diff12 = k + 3
    ctx.setReadouts([
      { label: '$k$', value: k.toFixed(1), color: isInc ? 'blue' : 'red' },
      { label: '对称轴 $-\\frac{k}{2}$', value: axisX.toFixed(2) },
      { label: '$a_2-a_1=k+3$', value: diff12.toFixed(1), color: diff12 > 0 ? 'blue' : 'red' },
      { label: '数列递增', value: isInc ? '严格递增' : isTie ? '相等（否）' : '递减段（否）', color: isInc ? 'blue' : 'red' },
    ])
  }

  const sliderK = ctx.addSlider({
    id: 'k',
    label: '参数 $k$',
    min: -4.5,
    max: 0.5,
    step: 0.1,
    value: -2.5,
    format: (v) => v.toFixed(1),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderK.setValue(-2.0, true)
    } else if (idx === 1) {
      sliderK.setValue(-2.5, true)
    } else {
      sliderK.setValue(-3.0, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(kVal)
    },
  }
}
