export function mountScene(ctx) {
  // Custom dual-axis layout: upper = x number line (-1..19), lower = parameter a strip (0..4)
  const plane = ctx.createPlane2D({
    view: [-1.4, 19.6, -5.0, 5.2],
    preserveAspect: false,
    pad: { top: 44, right: 16, bottom: 24, left: 16 },
    grid: false,
    axes: false,
  })

  const yX = 1.2
  const yA = -2.8
  const mapA = (a) => 0.4 + a * 4.35 // a=0 -> 0.4, a=4 -> 17.8

  let aVal = 1.2

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    // --- Upper number line: x ---
    plane.arrow(plane.gStatic, [-0.8, yX], [19.0, yX], { color: c.axis, width: 1.5, headLen: 8, headWidth: 3.6 })
    plane.label(plane.gStatic, [19.0, yX], 'x', { color: c.axis, size: 12, italic: true, anchor: 'end', dy: 15 })

    for (const tx of [0, 5, 10, 15]) {
      plane.segment(plane.gStatic, [tx, yX - 0.22], [tx, yX + 0.22], { color: c.axis, width: 1.1 })
      plane.label(plane.gStatic, [tx, yX], String(tx), { color: c.muted, size: 10.5, dy: 16 })
    }

    // Set A = {x | x > 5} in Teaching Blue
    plane.polygon(
      plane.gStatic,
      [[5, yX], [18.4, yX], [18.4, yX + 2.3], [5, yX + 2.3]],
      { fill: c.primary, fillOpacity: 0.08, stroke: 'none' },
    )
    plane.segment(plane.gStatic, [5, yX], [5, yX + 2.3], { color: c.primary, width: 2 })
    plane.segment(plane.gStatic, [5, yX + 2.3], [18.4, yX + 2.3], { color: c.primary, width: 2.3 })
    plane.point(plane.gStatic, [5, yX], { color: c.primary, r: 4.5, hollow: true })
    plane.label(plane.gStatic, [11.8, yX + 2.75], '集合 A = { x | x > 5 }', {
      color: c.primary,
      size: 11.5,
      anchor: 'middle',
    })

    // Divider line
    plane.segment(plane.gStatic, [-0.6, -0.9], [18.8, -0.9], { color: c.grid, width: 1.2, dash: '4 4' })

    // --- Lower parameter axis: a ---
    plane.label(plane.gStatic, [0.4, yA + 1.15], '参数 a 取值区间（B ⊆ A ⇔ a ≥ 6/5）', {
      color: c.ink2,
      size: 11,
      anchor: 'start',
    })
    plane.arrow(plane.gStatic, [-0.4, yA], [18.9, yA], { color: c.axis, width: 1.4, headLen: 8, headWidth: 3.5 })
    plane.label(plane.gStatic, [18.9, yA], 'a', { color: c.axis, size: 12, italic: true, anchor: 'end', dy: 15 })

    for (const ta of [0, 1, 2, 3, 4]) {
      const px = mapA(ta)
      plane.segment(plane.gStatic, [px, yA - 0.2], [px, yA + 0.2], { color: c.axis, width: 1.1 })
      plane.label(plane.gStatic, [px, yA], String(ta), { color: c.muted, size: 10.5, dy: 15 })
    }

    // Solution ray a >= 1.2 in Teaching Blue
    const xCrit = mapA(1.2)
    const xEmpty = mapA(3.0)
    plane.segment(plane.gStatic, [xCrit, yA], [18.3, yA], { color: c.primary, width: 4.5, opacity: 0.35 })
    plane.point(plane.gStatic, [xCrit, yA], { color: c.primary, r: 4.5 })
    plane.label(plane.gStatic, [xCrit - 0.15, yA + 0.55], 'a = 6/5', { color: c.primary, size: 10.2, anchor: 'end' })
    plane.segment(plane.gStatic, [xEmpty, yA - 0.55], [xEmpty, yA + 0.65], { color: c.primary, width: 1.3, dash: '3 3' })
    plane.label(plane.gStatic, [(xCrit + xEmpty) * 0.5, yA + 0.55], '非空包含', { color: c.primary, size: 10, anchor: 'middle' })
    plane.label(plane.gStatic, [(xEmpty + 18.2) * 0.5, yA + 0.55], 'B = ∅ 自动成立', { color: c.primary, size: 10, anchor: 'middle' })
  }

  function drawDynamic(a) {
    aVal = a
    plane.clearDynamic()
    const c = ctx.colors

    const L = 5 * a - 1
    const R = a + 11
    const isEmpty = L >= R - 1e-6
    const isSubset = isEmpty || L >= 5 - 1e-6

    const clampX = (v) => Math.max(-0.6, Math.min(18.6, v))

    if (!isEmpty) {
      const xL = clampX(L)
      const xR = clampX(R)

      // Overhanging violation zone when L < 5
      if (L < 5 - 1e-6) {
        const xBadEnd = Math.min(xR, 5)
        plane.polygon(
          plane.gDyn,
          [[xL, yX], [xBadEnd, yX], [xBadEnd, yX + 1.35], [xL, yX + 1.35]],
          { fill: c.red, fillOpacity: 0.18, stroke: 'none' },
        )
        plane.label(plane.gDyn, [(xL + xBadEnd) * 0.5, yX + 0.68], '越界', {
          color: c.red,
          size: 10.5,
          anchor: 'middle',
          baseline: 'middle',
        })
      }

      // Set B bracket in Focus Red
      plane.segment(plane.gDyn, [xL, yX], [xL, yX + 1.35], { color: c.red, width: 2.2 })
      plane.segment(plane.gDyn, [xL, yX + 1.35], [xR, yX + 1.35], { color: c.red, width: 2.4 })
      plane.segment(plane.gDyn, [xR, yX + 1.35], [xR, yX], { color: c.red, width: 2.2 })
      plane.point(plane.gDyn, [xL, yX], { color: c.red, r: 4.5, hollow: true })
      plane.point(plane.gDyn, [xR, yX], { color: c.red, r: 4.5, hollow: true })

      const midB = (Math.max(xL, 5.2) + xR) * 0.5
      plane.label(plane.gDyn, [midB, yX + 1.72], 'B = (5a-1, a+11)', {
        color: c.red,
        size: 11,
        anchor: 'middle',
      })

      const close = Math.abs(xR - xL) < 3.4
      plane.label(plane.gDyn, [xL, yX - 0.58], `5a-1=${L.toFixed(1)}`, {
        color: c.red,
        size: 10,
        anchor: close ? 'end' : 'middle',
        dx: close ? -4 : 0,
      })
      plane.label(plane.gDyn, [xR, yX - 0.58], `a+11=${R.toFixed(1)}`, {
        color: c.red,
        size: 10,
        anchor: close ? 'start' : 'middle',
        dx: close ? 4 : 0,
      })
    } else {
      // B = empty set: endpoints inverted!
      const xR = clampX(R)
      const xL = clampX(L)
      plane.segment(plane.gDyn, [xR, yX + 0.9], [xL, yX + 0.9], { color: c.red, width: 1.6, dash: '4 4' })
      plane.point(plane.gDyn, [xR, yX], { color: c.muted, r: 4, hollow: true })
      plane.point(plane.gDyn, [xL, yX], { color: c.red, r: 4, hollow: true })
      plane.label(plane.gDyn, [xR, yX - 0.62], `a+11=${R.toFixed(1)}`, { color: c.muted, size: 10, anchor: 'end', dx: -4 })
      plane.label(plane.gDyn, [xL, yX - 0.62], `5a-1=${L.toFixed(1)}`, { color: c.red, size: 10, anchor: 'start', dx: 4 })
      plane.label(plane.gDyn, [(xR + xL) * 0.5, yX + 1.48], '左端点 ≥ 右端点 ⇒ B = ∅ ⊆ A', {
        color: c.red,
        size: 11.5,
        anchor: 'middle',
      })
    }

    // Current parameter marker on lower axis
    const ax = mapA(a)
    plane.point(plane.gDyn, [ax, yA], { color: c.red, r: 5.2, haloRing: true })
    plane.label(plane.gDyn, [ax, yA - 1.15], `a=${a.toFixed(2).replace(/\.00$/, '')}`, {
      color: c.red,
      size: 10.5,
      anchor: 'middle',
    })

    ctx.setReadouts([
      { label: '$a$', value: a.toFixed(2).replace(/\.00$/, ''), color: 'red' },
      { label: '区间 $B$', value: isEmpty ? '$\\varnothing$' : `$(${L.toFixed(1)},\\,${R.toFixed(1)})$`, color: isEmpty ? 'red' : 'blue' },
      { label: '$B\\subseteq A$', value: isSubset ? '成立' : '不成立', color: isSubset ? 'blue' : 'red' },
    ])
  }

  const sliderA = ctx.addSlider({
    id: 'a',
    label: '参数 $a$',
    min: 0.4,
    max: 4.0,
    step: 0.05,
    value: 1.2,
    format: (v) => v.toFixed(2),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderA.setValue(0.8, true)
    } else if (idx === 1) {
      sliderA.setValue(1.2, true)
    } else {
      sliderA.setValue(3.4, true)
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
