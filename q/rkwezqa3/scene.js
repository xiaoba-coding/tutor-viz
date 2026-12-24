export function mountScene(ctx) {
  // Circumcircle O(0,0), R=3; chord BC at y=-1, B(-2√2, -1), C(2√2, -1), a=4√2
  const plane = ctx.createPlane2D({
    view: [-3.75, 3.75, -3.45, 3.85],
    preserveAspect: true,
    pad: { top: 44, right: 16, bottom: 26, left: 16 },
    grid: false,
    axes: false,
  })

  const R = 3
  const A_LEN = 4 * Math.SQRT2
  const B = [-2 * Math.SQRT2, -1]
  const C = [2 * Math.SQRT2, -1]
  const O = [0, 0]
  let phiDeg = 90

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    // Circumcircle in Teaching Blue
    plane.circle(plane.gStatic, O, R, { color: c.primary, width: 2.1 })

    // Symmetry axis x = 0 (dashed)
    plane.segment(plane.gStatic, [0, -1.6], [0, 3.45], { color: c.muted, width: 1.1, dash: '4 4', opacity: 0.65 })

    // Radius OC and perpendicular OM to chord BC
    plane.segment(plane.gStatic, O, C, { color: c.primary, width: 1.5, dash: '5 4' })
    plane.label(plane.gStatic, [1.55, -0.32], 'R = 3', { color: c.primary, size: 11 })

    // Fixed chord BC = 4√2
    plane.segment(plane.gStatic, B, C, { color: c.ink, width: 2.5 })
    plane.label(plane.gStatic, [0, -1.42], 'a = BC = 4√2', { color: c.ink, size: 11.5 })

    // Points O, B, C and reference apex (0, 3)
    plane.point(plane.gStatic, O, { color: c.primary, r: 3.6, label: 'O', dx: -10, dy: -4, anchor: 'end', labelSize: 11 })
    plane.point(plane.gStatic, B, { color: c.ink, r: 4.2, label: 'B', dx: -10, dy: 12, anchor: 'end', labelSize: 12 })
    plane.point(plane.gStatic, C, { color: c.ink, r: 4.2, label: 'C', dx: 10, dy: 12, anchor: 'start', labelSize: 12 })
    plane.point(plane.gStatic, [0, 3], { color: c.primary, r: 3.8, hollow: true })
  }

  function drawDynamic(deg) {
    const snappedApex = Math.abs(deg - 90) < 2
    const d = snappedApex ? 90 : deg
    phiDeg = d
    const rad = (d * Math.PI) / 180
    const A = [R * Math.cos(rad), R * Math.sin(rad)]

    plane.clearDynamic()
    const c = ctx.colors

    const sideC = Math.hypot(A[0] - B[0], A[1] - B[1]) // AB = c
    const sideB = Math.hypot(A[0] - C[0], A[1] - C[1]) // AC = b
    const perim = A_LEN + sideB + sideC

    // Subtle triangle fill + red sides AB, AC
    plane.polygon(plane.gDyn, [A, B, C], { fill: c.red, fillOpacity: 0.06, stroke: 'none' })
    plane.segment(plane.gDyn, A, B, { color: c.red, width: 2.4 })
    plane.segment(plane.gDyn, A, C, { color: c.red, width: 2.4 })

    // Constant inscribed angle arc at A
    const angB = Math.atan2(B[1] - A[1], B[0] - A[0])
    const angC = Math.atan2(C[1] - A[1], C[0] - A[0])
    let startA = angB
    let endA = angC
    if (endA < startA) endA += Math.PI * 2
    if (endA - startA > Math.PI) {
      startA = angC
      endA = angB
      if (endA < startA) endA += Math.PI * 2
    }
    const rA = 0.52
    plane.parametric(plane.gDyn, (t) => [A[0] + rA * Math.cos(t), A[1] + rA * Math.sin(t)], startA, endA, {
      color: c.primary,
      width: 1.7,
      steps: 24,
    })

    // Side length labels b, c
    plane.label(plane.gDyn, [(A[0] + B[0]) * 0.5 - 0.35, (A[1] + B[1]) * 0.5 + 0.15], `c=${sideC.toFixed(2)}`, {
      color: c.red,
      size: 10.5,
      anchor: 'end',
    })
    plane.label(plane.gDyn, [(A[0] + C[0]) * 0.5 + 0.35, (A[1] + C[1]) * 0.5 + 0.15], `b=${sideB.toFixed(2)}`, {
      color: c.red,
      size: 10.5,
      anchor: 'start',
    })

    // Moving vertex A
    plane.point(plane.gDyn, A, {
      color: c.red,
      r: 5.5,
      haloRing: snappedApex,
      label: snappedApex ? 'A（等腰顶点 b=c=2√6）' : 'A（∠A 恒定）',
      dx: d < 75 ? -6 : d > 105 ? 6 : 0,
      dy: -15,
      anchor: d < 75 ? 'end' : d > 105 ? 'start' : 'middle',
      labelSize: 11,
    })

    ctx.setReadouts([
      { label: '$b+c$', value: snappedApex ? '$4\\sqrt{6}\\approx 9.80$' : (sideB + sideC).toFixed(2), color: snappedApex ? 'red' : 'blue' },
      { label: '周长 $a+b+c$', value: snappedApex ? '$4\\sqrt{2}+4\\sqrt{6}\\approx 15.46$' : perim.toFixed(2), color: snappedApex ? 'red' : undefined },
      { label: '$|b-c|$', value: snappedApex ? '$0$（取等）' : Math.abs(sideB - sideC).toFixed(2) },
    ])
  }

  const sliderPhi = ctx.addSlider({
    id: 'phi',
    label: '拖动顶点 $A$ 沿优弧滑行',
    min: 5,
    max: 175,
    step: 1,
    value: 90,
    format: (v) => (Math.abs(v - 90) < 2 ? '90°（等腰）' : `${Math.round(v)}°`),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderPhi.setValue(58, true)
    } else if (idx === 1) {
      sliderPhi.setValue(28, true)
    } else {
      sliderPhi.setValue(90, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(phiDeg)
    },
  }
}
