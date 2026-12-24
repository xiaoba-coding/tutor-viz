export function mountScene(ctx) {
  const plane = ctx.createPlane2D({
    view: [-4.4, 2.6, -8.2, 4.2],
    preserveAspect: false,
    pad: { top: 44, right: 20, bottom: 34, left: 26 },
    grid: true,
    gridStepX: 1,
    gridStepY: 2,
    axes: true,
    xLabel: 'x',
    yLabel: 'y',
  })

  let aVal = 2.0

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    // Subtle tint for target region y < 0
    plane.polygon(
      plane.gStatic,
      [[-4.4, -8.2], [2.6, -8.2], [2.6, 0], [-4.4, 0]],
      { fill: c.primary, fillOpacity: 0.04, stroke: 'none' },
    )
    plane.label(plane.gStatic, [2.4, -7.5], '目标区域 y < 0', { color: c.primary, size: 10.5, anchor: 'end' })

    // Axis ticks
    for (const tx of [-4, -3, -2, -1, 1, 2]) {
      plane.segment(plane.gStatic, [tx, -0.14], [tx, 0.14], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [tx, 0], String(tx), { color: c.muted, size: 10, dy: 14 })
    }
    for (const ty of [-6, -4, -2, 2]) {
      plane.segment(plane.gStatic, [-0.08, ty], [0.08, ty], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [0.16, ty], String(ty), { color: c.muted, size: 10, anchor: 'start', dy: 3 })
    }

    // Fixed symmetry axis x = -1 for all a != 2
    plane.segment(plane.gStatic, [-1, -8.0], [-1, 3.8], { color: c.muted, width: 1.2, dash: '4 4', opacity: 0.65 })
    plane.label(plane.gStatic, [-1, 3.45], '对称轴 x = -1', { color: c.muted, size: 10.5, anchor: 'start', dx: 6 })
  }

  function drawDynamic(a) {
    aVal = a
    plane.clearDynamic()
    const c = ctx.colors

    const isDegenerate = Math.abs(a - 2) < 0.02
    const isAlwaysNeg = a > -2 + 1e-4 && a <= 2 + 0.02
    const f = (x) => (a - 2) * x * x + 2 * (a - 2) * x - 4
    const fClip = (x) => {
      const y = f(x)
      return y >= -8.15 && y <= 4.15 ? y : NaN
    }

    if (isDegenerate) {
      plane.segment(plane.gDyn, [-4.3, -4], [2.5, -4], { color: c.primary, width: 2.8 })
      plane.point(plane.gDyn, [-1, -4], { color: c.red, r: 4.8 })
      plane.label(plane.gDyn, [-1, -4], '退化为常函数 y = -4 < 0（恒成立）', {
        color: c.red,
        size: 11.5,
        anchor: 'middle',
        dy: -12,
      })
    } else {
      // Base curve in Teaching Blue (clipped cleanly to viewport)
      plane.curve(plane.gDyn, fClip, -4.35, 2.55, { color: c.primary, width: 2.4, steps: 260 })

      // Highlight violating segment where f(x) >= 0 in Focus Red
      if (!isAlwaysNeg) {
        plane.curve(
          plane.gDyn,
          (x) => {
            const y = f(x)
            return y >= -0.02 && y <= 4.15 ? y : NaN
          },
          -4.35,
          2.55,
          { color: c.red, width: 3.0, steps: 260 },
        )
      }

      // Vertex (-1, -(a+2))
      const vy = -(a + 2)
      if (vy >= -8.0 && vy <= 4.0) {
        const isTangent = Math.abs(a + 2) < 0.02
        plane.point(plane.gDyn, [-1, vy], {
          color: c.red,
          r: 5,
          haloRing: isTangent,
          label: isTangent ? '切点 (-1, 0) 处 f(-1)=0' : `顶点 (-1, ${vy.toFixed(1).replace(/\.0$/, '')})`,
          dx: 10,
          dy: vy > -1.2 ? -12 : 16,
          anchor: 'start',
          labelSize: 11,
        })
      }
    }

    const delta = 4 * (a - 2) * (a + 2)
    ctx.setReadouts([
      { label: '$a$', value: a.toFixed(1), color: isAlwaysNeg ? 'blue' : 'red' },
      { label: '开口', value: isDegenerate ? '常函数' : a < 2 ? '向下' : '向上' },
      { label: '$\\Delta$', value: isDegenerate ? '无二次项' : delta.toFixed(1) },
      { label: '恒成立', value: isAlwaysNeg ? '成立' : '不成立', color: isAlwaysNeg ? 'blue' : 'red' },
    ])
  }

  const sliderA = ctx.addSlider({
    id: 'a',
    label: '参数 $a$',
    min: -3.2,
    max: 3.2,
    step: 0.1,
    value: 2.0,
    format: (v) => v.toFixed(1),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderA.setValue(2.0, true)
    } else if (idx === 1) {
      sliderA.setValue(0.2, true)
    } else {
      sliderA.setValue(-2.0, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(aVal)
    },
  }
}
