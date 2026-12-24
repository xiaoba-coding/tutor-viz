export function mountScene(ctx) {
  // Classic SSA circle-ray construction: B(0,0), ray BA along +x, C(√3, 1), a=2, h=a*sin30°=1
  const plane = ctx.createPlane2D({
    view: [-0.85, 4.15, -0.68, 2.38],
    preserveAspect: true,
    pad: { top: 44, right: 16, bottom: 26, left: 16 },
    grid: false,
    axes: false,
  })

  const B = [0, 0]
  const Cx = Math.sqrt(3)
  const Cy = 1.0
  const C = [Cx, Cy]
  const H = [Cx, 0]
  const TARGET_B = Math.SQRT2
  let bVal = TARGET_B

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    // Ray BA along +x
    plane.arrow(plane.gStatic, [-0.5, 0], [3.95, 0], { color: c.ink, width: 1.8, headLen: 8, headWidth: 3.6 })
    plane.label(plane.gStatic, [3.95, 0], '射线 BA', { color: c.muted, size: 10.5, anchor: 'end', dy: -11 })

    // Fixed side BC (a = 2)
    plane.segment(plane.gStatic, B, C, { color: c.ink, width: 2.3 })
    plane.label(plane.gStatic, [Cx * 0.46 - 0.14, Cy * 0.56 + 0.14], 'a = 2', { color: c.ink, size: 11.5 })

    // Altitude CH (h = a sin30° = 1) + right-angle square at H
    plane.segment(plane.gStatic, C, H, { color: c.muted, width: 1.3, dash: '4 4' })
    plane.segment(plane.gStatic, [Cx - 0.14, 0], [Cx - 0.14, 0.14], { color: c.muted, width: 1.1 })
    plane.segment(plane.gStatic, [Cx - 0.14, 0.14], [Cx, 0.14], { color: c.muted, width: 1.1 })
    plane.label(plane.gStatic, [Cx + 0.08, 0.52], 'h = 1', { color: c.muted, size: 10.5, anchor: 'start' })

    // Angle B = 30° arc
    const rB = 0.45
    plane.parametric(plane.gStatic, (t) => [rB * Math.cos(t), rB * Math.sin(t)], 0, Math.PI / 6, {
      color: c.primary,
      width: 1.7,
      steps: 24,
    })
    plane.label(plane.gStatic, [0.58, 0.16], '30°', { color: c.primary, size: 10.5, anchor: 'start' })

    // Vertices B, C, H
    plane.point(plane.gStatic, B, { color: c.ink, r: 4.2, label: 'B', dx: -10, dy: 14, anchor: 'end', labelSize: 12 })
    plane.point(plane.gStatic, C, { color: c.primary, r: 4.8, label: 'C', dx: 0, dy: -12, anchor: 'middle', labelSize: 12 })
    plane.point(plane.gStatic, H, { color: c.muted, r: 3.2, label: 'H', dx: 0, dy: 15, anchor: 'middle', labelSize: 10.5 })
  }

  function drawDynamic(bRaw) {
    const snappedTarget = Math.abs(bRaw - TARGET_B) < 0.025
    const b = snappedTarget ? TARGET_B : bRaw
    bVal = b
    plane.clearDynamic()
    const c = ctx.colors

    // Draw lower compass arc centered at C with radius b
    plane.parametric(
      plane.gDyn,
      (t) => [Cx + b * Math.cos(t), Cy + b * Math.sin(t)],
      -Math.PI * 0.92,
      -Math.PI * 0.08,
      { color: c.primary, width: 1.7, dash: '5 4', steps: 100 },
    )

    const sols = []
    if (b >= 1 - 1e-4) {
      const dx = Math.sqrt(Math.max(0, b * b - 1))
      const x1 = Cx + dx // acute A1
      const x2 = Cx - dx // obtuse A2 (valid iff x2 > 0, i.e., b < a = 2)

      // Solution 1: A1 (always valid on ray BA for b >= 1)
      const sinA = Math.min(1, 1 / b)
      const deg1 = (Math.asin(sinA) * 180) / Math.PI
      sols.push({ x: x1, deg: deg1, name: dx < 0.04 ? 'A' : 'A₁' })

      if (dx >= 0.04 && x2 > 0.02) {
        const deg2 = 180 - deg1
        sols.push({ x: x2, deg: deg2, name: 'A₂' })
      } else if (dx >= 0.04 && x2 <= 0.02) {
        // Show invalid intersection behind B in muted gray
        plane.segment(plane.gDyn, C, [x2, 0], { color: c.muted, width: 1.2, dash: '3 3', opacity: 0.55 })
        plane.point(plane.gDyn, [x2, 0], {
          color: c.muted,
          r: 3.8,
          hollow: true,
          label: '左侧越界(舍)',
          dx: -2,
          dy: -24,
          anchor: 'start',
          labelSize: 9.8,
        })
      }
    }

    // Highlight valid triangle sides CA1, CA2 in Focus Red
    for (const s of sols) {
      plane.segment(plane.gDyn, C, [s.x, 0], { color: c.red, width: 2.5 })
      const isRight = Math.abs(s.deg - 90) < 0.8
      const degTxt = snappedTarget
        ? s.deg < 90
          ? '45° (π/4)'
          : '135° (3π/4)'
        : `${s.deg.toFixed(1)}°`
      plane.point(plane.gDyn, [s.x, 0], {
        color: c.red,
        r: 5,
        haloRing: snappedTarget,
        label: `${s.name}: ${degTxt}`,
        dx: s.deg < 90 ? 4 : -4,
        dy: isRight ? -18 : 16,
        anchor: 'middle',
        labelSize: 10.5,
      })

      // Subtle interior angle arc at A
      const angToC = Math.atan2(Cy, Cx - s.x)
      const rA = 0.28
      plane.parametric(plane.gDyn, (t) => [s.x + rA * Math.cos(t), rA * Math.sin(t)], angToC, Math.PI, {
        color: c.red,
        width: 1.5,
        steps: 24,
      })
    }

    const condTxt =
      b < 0.995 ? 'b < h（无解）' : Math.abs(b - 1) < 0.015 ? 'b = h（唯一解 90°）' : b < 1.995 ? 'h < b < a（两解）' : 'b ≥ a（仅一解）'

    ctx.setReadouts([
      { label: '$b$', value: snappedTarget ? '$\\sqrt{2}\\approx 1.41$' : b.toFixed(2), color: snappedTarget ? 'red' : 'blue' },
      { label: '判别关系', value: condTxt, color: sols.length === 2 ? 'red' : undefined },
      {
        label: '角 $A$',
        value: snappedTarget
          ? '$\\frac{\\pi}{4}$ 或 $\\frac{3\\pi}{4}$'
          : sols.length === 0
            ? '无解'
            : sols.map((s) => `${s.deg.toFixed(0)}°`).join(' / '),
        color: sols.length === 2 ? 'red' : 'blue',
      },
    ])
  }

  const sliderB = ctx.addSlider({
    id: 'b',
    label: '圆弧半径 $b$',
    min: 0.75,
    max: 2.3,
    step: 0.01,
    value: 1.41,
    format: (v) => (Math.abs(v - TARGET_B) < 0.025 ? '√2 ≈ 1.41' : v.toFixed(2)),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderB.setValue(1.0, true)
    } else if (idx === 1) {
      sliderB.setValue(1.41, true)
    } else {
      sliderB.setValue(2.15, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(bVal)
    },
  }
}
