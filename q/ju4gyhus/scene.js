export function mountScene(ctx) {
  // Pure textbook Probability Tree (top) + Bayesian Renormalization Strip (bottom)
  const plane = ctx.createPlane2D({
    view: [0, 10, 0, 10],
    preserveAspect: false,
    pad: { top: 44, right: 10, bottom: 16, left: 10 },
    grid: false,
    axes: false,
  })

  let focusVal = 0 // 0 = prior & total prob, 0.5 = highlight event B, 1.0 = renormalized posterior

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors
    // Subtle divider between tree and Bayes bar
    plane.segment(plane.gStatic, [0.3, 3.65], [9.7, 3.65], { color: c.grid, width: 1.2, dash: '4 4' })
  }

  function drawBox(parent, x, y, w, h, fill, fillOpacity, stroke, dash) {
    const x1 = plane.sx(x)
    const y1 = plane.sy(y + h)
    const x2 = plane.sx(x + w)
    const y2 = plane.sy(y)
    return plane.svgEl(
      'rect',
      {
        x: x1.toFixed(1),
        y: y1.toFixed(1),
        width: Math.max(0, x2 - x1).toFixed(1),
        height: Math.max(0, y2 - y1).toFixed(1),
        rx: 3,
        fill,
        'fill-opacity': fillOpacity,
        stroke: stroke || 'none',
        'stroke-width': stroke ? 1.4 : 0,
        'stroke-dasharray': dash || undefined,
      },
      parent,
    )
  }

  function drawDynamic(f) {
    focusVal = f
    plane.clearDynamic()
    const c = ctx.colors

    const condActive = f >= 0.3
    const dimOpacity = condActive ? 0.25 : 0.72

    // --- PART 1: Probability Tree (y = 4.1..9.5) ---
    const root = [0.75, 6.85]
    const nA1 = [3.55, 8.75]
    const nA2 = [3.55, 6.85]
    const nA3 = [3.55, 4.75]

    // Stage 1 branches (Prior 1/3 each)
    plane.segment(plane.gDyn, root, nA1, { color: c.primary, width: 2.0 })
    plane.segment(plane.gDyn, root, nA2, { color: c.red, width: 2.2 })
    plane.segment(plane.gDyn, root, nA3, { color: c.muted, width: 1.5, opacity: dimOpacity })

    plane.label(plane.gDyn, [2.05, 8.15], '1/3', { color: c.primary, size: 10.5 })
    plane.label(plane.gDyn, [2.05, 7.18], '1/3', { color: c.red, size: 10.5 })
    plane.label(plane.gDyn, [2.05, 5.55], '1/3', { color: c.muted, size: 10.5, opacity: dimOpacity })

    // Stage 2 branches (Host opens empty box; player picked Box 1)
    const nA1_2 = [6.95, 9.35] // host opens 2 (not B)
    const nA1_3 = [6.95, 8.15] // host opens 3 (B!) -> 1/6
    const nA2_3 = [6.95, 6.85] // host MUST open 3 (B!) -> 1/3
    const nA3_2 = [6.95, 4.75] // host MUST open 2 (not B) -> 0 for B

    // A1 -> open 2 (excluded when B occurs)
    plane.segment(plane.gDyn, nA1, nA1_2, { color: c.muted, width: 1.4, dash: '4 3', opacity: dimOpacity })
    plane.label(plane.gDyn, [5.2, 9.3], '1/2', { color: c.muted, size: 9.5 })
    plane.label(plane.gDyn, [7.12, 9.35], '开2号 (非B)', { color: c.muted, size: 9.8, anchor: 'start' })

    // A1 -> open 3 (Event B! joint = 1/6)
    plane.segment(plane.gDyn, nA1, nA1_3, { color: c.primary, width: 2.4 })
    plane.label(plane.gDyn, [5.2, 8.18], '1/2', { color: c.primary, size: 10 })
    plane.label(plane.gDyn, [7.12, 8.15], '开3号 B：1/6', { color: c.primary, size: 10.5, anchor: 'start' })

    // A2 -> open 3 (Event B! forced prob 1, joint = 1/3 = 2/6)
    plane.segment(plane.gDyn, nA2, nA2_3, { color: c.red, width: 2.8 })
    plane.label(plane.gDyn, [5.2, 7.18], '必然 = 1', { color: c.red, size: 10 })
    plane.label(plane.gDyn, [7.12, 6.85], '开3号 B：1/3', { color: c.red, size: 10.8, anchor: 'start' })

    // A3 -> open 2 (cannot open 3 -> P(B|A3)=0)
    plane.segment(plane.gDyn, nA3, nA3_2, { color: c.muted, width: 1.4, dash: '4 3', opacity: dimOpacity })
    plane.label(plane.gDyn, [5.2, 5.1], '只能开2号', { color: c.muted, size: 9.5 })
    plane.label(plane.gDyn, [7.12, 4.75], '开3号概率 0', { color: c.muted, size: 9.8, anchor: 'start' })

    // Nodes
    plane.point(plane.gDyn, root, { color: c.ink, r: 4.5 })
    plane.label(plane.gDyn, [0.75, 6.18], '初选1号', { color: c.ink, size: 10 })

    plane.point(plane.gDyn, nA1, { color: c.primary, r: 4.5 })
    plane.label(plane.gDyn, [3.55, 9.25], 'A₁ 奖在1号', { color: c.primary, size: 10.2 })

    plane.point(plane.gDyn, nA2, { color: c.red, r: 4.8 })
    plane.label(plane.gDyn, [3.55, 6.28], 'A₂ 奖在2号', { color: c.red, size: 10.2 })

    plane.point(plane.gDyn, nA3, { color: c.muted, r: 4 })
    plane.label(plane.gDyn, [3.55, 4.22], 'A₃ 奖在3号', { color: c.muted, size: 10 })

    plane.point(plane.gDyn, nA1_3, { color: c.primary, r: 4.5 })
    plane.point(plane.gDyn, nA2_3, { color: c.red, r: 5.0, haloRing: f >= 0.85 })

    // --- PART 2: Morphing Bayesian Sample-Space Bar (y = 0.7..3.1) ---
    // Total width W = 8.8 from x = 0.6 to 9.4
    // Morph parameter m = clamp((f - 0.5) * 2, 0, 1) expands event B (1/6 + 2/6 = 1/2) to full bar!
    const W = 8.8
    const x0 = 0.6
    const yBar = 1.05
    const hBar = 1.45
    const m = Math.max(0, Math.min(1, (f - 0.45) / 0.55))

    const wA1B = W * ((1 / 6) * (1 - m) + (1 / 3) * m)
    const wA2B = W * ((2 / 6) * (1 - m) + (2 / 3) * m)
    const wRest1 = W * (1 / 6) * (1 - m)
    const wRest3 = W * (2 / 6) * (1 - m)

    const barTitle =
      m > 0.85
        ? '已知 B 发生（样本空间缩至事件 B）：坚持 1 号占 1/3，改选 2 号占 2/3'
        : condActive
          ? '筛除“开 2 号”分支后，仅剩 A₁B (1/6) 与 A₂B (2/6)，比例 1 : 2'
          : '全样本空间面积对照：事件 B 占总面积 1/6 + 1/3 = 1/2'
    plane.label(plane.gDyn, [5.0, 3.05], barTitle, { color: c.ink2, size: 10.2, anchor: 'middle' })

    let curX = x0
    // Block 1: A1 & B (Blue)
    drawBox(plane.gDyn, curX, yBar, wA1B, hBar, c.primary, 0.22, c.primary)
    plane.label(
      plane.gDyn,
      [curX + wA1B * 0.5, yBar + hBar * 0.52],
      m > 0.7 ? '留1号 1/3' : 'A₁B 1/6',
      { color: c.primary, size: 10.5, anchor: 'middle', baseline: 'middle' },
    )
    curX += wA1B

    // Block 2: A2 & B (Red)
    drawBox(plane.gDyn, curX, yBar, wA2B, hBar, c.red, 0.22, c.red)
    plane.label(
      plane.gDyn,
      [curX + wA2B * 0.5, yBar + hBar * 0.52],
      m > 0.7 ? '改选2号 2/3（更优）' : 'A₂B 1/3',
      { color: c.red, size: 10.8, anchor: 'middle', baseline: 'middle' },
    )
    curX += wA2B

    // Block 3: Excluded events (A1 open 2 + A3 open 2)
    if (wRest1 + wRest3 > 0.25) {
      drawBox(plane.gDyn, curX, yBar, wRest1 + wRest3, hBar, c.muted, condActive ? 0.06 : 0.12, c.muted, '4 3')
      if (wRest1 + wRest3 > 1.8) {
        plane.label(plane.gDyn, [curX + (wRest1 + wRest3) * 0.5, yBar + hBar * 0.52], '开2号 (非B) 共 1/2', {
          color: c.muted,
          size: 10,
          anchor: 'middle',
          baseline: 'middle',
        })
      }
    }

    // Bottom axis annotation
    plane.label(plane.gDyn, [5.0, 0.48], m > 0.85 ? '后验概率归一化：P(A₁|B) + P(A₂|B) = 1/3 + 2/3 = 1' : '先验总概率 = 1（事件 B 占比 P(B) = 1/2）', {
      color: c.muted,
      size: 9.8,
      anchor: 'middle',
    })

    ctx.setReadouts([
      { label: '$P(B)$', value: '$\\frac{1}{6}+\\frac{1}{3}=\\frac{1}{2}$', color: 'blue' },
      { label: '坚持1号 $P(A_1\\mid B)$', value: '$\\frac{1}{3}$', color: 'blue' },
      { label: '改选2号 $P(A_2\\mid B)$', value: '$\\frac{2}{3}$', color: 'red' },
    ])
  }

  const sliderF = ctx.addSlider({
    id: 'focus',
    label: '条件聚焦',
    min: 0,
    max: 1,
    step: 0.05,
    value: 0,
    format: (v) => (v < 0.3 ? '全样本空间' : v < 0.85 ? '筛选事件 B' : '后验归一化'),
    onChange: (v) => drawDynamic(v),
  })

  function applyStep(idx) {
    if (idx === 0) {
      sliderF.setValue(0, true)
    } else if (idx === 1) {
      sliderF.setValue(0.45, true)
    } else {
      sliderF.setValue(1.0, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(focusVal)
    },
  }
}
