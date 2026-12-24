export function mountScene(ctx) {
  const plane = ctx.createPlane2D({
    view: [0.3, 12.6, -9.5, 10.3],
    preserveAspect: false,
    pad: { top: 44, right: 16, bottom: 34, left: 32 },
    grid: true,
    gridStepX: 1,
    gridStepY: 2,
    axes: true,
    xLabel: 'n',
    yLabel: 'aₙ / Sₙ',
  })

  const aVal = (n) => (2 * n - 7) / (2 * n - 15)
  const N_MAX = 12
  const A_ARR = []
  const S_ARR = []
  const T_ARR = []
  let sAcc = 0
  let tAcc = 1
  for (let n = 1; n <= N_MAX; n += 1) {
    const a = aVal(n)
    sAcc += a
    tAcc *= a
    A_ARR.push(a)
    S_ARR.push(sAcc)
    T_ARR.push(tAcc)
  }

  let curN = 7
  let showSn = false

  function drawStatic() {
    plane.clearStatic()
    const c = ctx.colors

    // Highlight negative-term strip n = 4..7 below x-axis
    plane.polygon(
      plane.gStatic,
      [[3.6, -9.2], [7.4, -9.2], [7.4, 0], [3.6, 0]],
      { fill: c.red, fillOpacity: 0.05, stroke: 'none' },
    )
    plane.label(plane.gStatic, [5.4, -4.6], '负项区 n=4..7', { color: c.red, size: 10, anchor: 'middle' })

    for (let tx = 1; tx <= 12; tx += 1) {
      plane.segment(plane.gStatic, [tx, -0.22], [tx, 0.22], { color: c.axis, width: 1 })
      if (tx % 2 === 1 || tx === 4 || tx === 8 || tx === 12) {
        plane.label(plane.gStatic, [tx, 0], String(tx), { color: c.muted, size: 9.5, dy: 14 })
      }
    }
    for (const ty of [-8, -6, -4, -2, 2, 4, 6, 8]) {
      plane.segment(plane.gStatic, [0.3, ty], [0.48, ty], { color: c.axis, width: 1 })
      plane.label(plane.gStatic, [0.22, ty], String(ty), { color: c.muted, size: 9.5, anchor: 'end', dy: 3 })
    }

    // Asymptotes x = 7.5 and y = 1
    plane.segment(plane.gStatic, [7.5, -9.2], [7.5, 9.9], { color: c.muted, width: 1.3, dash: '5 4', opacity: 0.75 })
    plane.label(plane.gStatic, [7.5, 9.6], 'n = 7.5', { color: c.muted, size: 10, anchor: 'end', dx: -5 })

    plane.segment(plane.gStatic, [0.4, 1], [12.4, 1], { color: c.muted, width: 1.1, dash: '4 4', opacity: 0.65 })
    plane.label(plane.gStatic, [12.3, 1], 'y = 1', { color: c.muted, size: 10, anchor: 'end', dy: -7 })

    // Reference hyperbola branches
    plane.curve(plane.gStatic, (x) => 1 + 8 / (2 * x - 15), 0.7, 7.05, { color: c.muted, width: 1.2, dash: '3 3', opacity: 0.65 })
    plane.curve(plane.gStatic, (x) => 1 + 8 / (2 * x - 15), 7.95, 12.3, { color: c.muted, width: 1.2, dash: '3 3', opacity: 0.65 })

    // Discrete stems & points for a_n
    for (let n = 1; n <= N_MAX; n += 1) {
      const y = A_ARR[n - 1]
      const col = y < 0 ? c.red : c.primary
      plane.segment(plane.gStatic, [n, 0], [n, y], { color: col, width: 1.6, opacity: 0.45 })
      plane.point(plane.gStatic, [n, y], { color: col, r: n === 7 || n === 8 ? 4.6 : 3.6 })
    }

    plane.label(plane.gStatic, [7, -7], 'a₇ = -7 (最小)', { color: c.red, size: 10.5, anchor: 'end', dx: -8, dy: 4 })
    plane.label(plane.gStatic, [8, 9], 'a₈ = 9 (最大)', { color: c.primary, size: 10.5, anchor: 'start', dx: 8, dy: 4 })
  }

  function drawDynamic(n) {
    curN = Math.round(n)
    plane.clearDynamic()
    const c = ctx.colors

    // Optional S_n polyline overlay (fits natively on [-9.5, 10.3]!)
    if (showSn) {
      for (let i = 1; i < N_MAX; i += 1) {
        const y1 = S_ARR[i - 1]
        const y2 = S_ARR[i]
        if (Math.abs(y1) <= 10.2 && Math.abs(y2) <= 10.2) {
          plane.segment(plane.gDyn, [i, y1], [i + 1, y2], { color: c.ink, width: 1.8, dash: '4 3', opacity: 0.8 })
        }
      }
      for (let i = 1; i <= N_MAX; i += 1) {
        const ys = S_ARR[i - 1]
        if (Math.abs(ys) <= 10.1) {
          plane.point(plane.gDyn, [i, ys], { color: i === 7 ? c.red : c.ink, r: i === 7 ? 4.8 : 3.0, hollow: i !== 7 })
        }
      }
      plane.label(plane.gDyn, [7, S_ARR[6]], 'S₇ ≈ -8.64 (最小)', {
        color: c.red,
        size: 10.5,
        anchor: 'start',
        dx: 8,
        dy: 4,
      })
    }

    const an = A_ARR[curN - 1]
    const sn = S_ARR[curN - 1]
    const tn = T_ARR[curN - 1]

    // Highlight active point (n, a_n)
    plane.point(plane.gDyn, [curN, an], {
      color: c.red,
      r: 5.8,
      haloRing: true,
    })

    const num = 2 * curN - 7
    const den = 2 * curN - 15
    const signStr = an < 0 ? '负项' : '正项'

    const tStr = Math.abs(tn) > 99 ? tn.toFixed(0) : Math.abs(tn) < 0.05 ? tn.toFixed(3) : tn.toFixed(2)
    ctx.setReadouts([
      { label: `$a_{${curN}}$`, value: `${an.toFixed(2)} (${signStr})`, color: an < 0 ? 'red' : 'blue' },
      { label: `$S_{${curN}}$`, value: sn.toFixed(2), color: curN === 7 ? 'red' : undefined },
      { label: `$T_{${curN}}$`, value: tStr, color: curN === 6 ? 'red' : 'blue' },
    ])
  }

  const sliderN = ctx.addSlider({
    id: 'n',
    label: '检查第 $n$ 项（$n=1\\dots 12$）',
    min: 1,
    max: 12,
    step: 1,
    value: 7,
    format: (v) => `n = ${Math.round(v)}`,
    onChange: (v) => drawDynamic(v),
  })

  const tgSn = ctx.addToggle({
    id: 'sn',
    label: '叠加显示前 n 项和 Sₙ 折线',
    checked: false,
    onChange: (v) => {
      showSn = v
      drawDynamic(curN)
    },
  })

  function applyStep(idx) {
    if (idx === 0) {
      tgSn.setChecked(false, true)
      sliderN.setValue(8, true)
    } else if (idx === 1) {
      tgSn.setChecked(false, true)
      sliderN.setValue(4, true)
    } else {
      tgSn.setChecked(true, true)
      sliderN.setValue(7, true)
    }
  }

  drawStatic()
  applyStep(0)

  return {
    onStep: applyStep,
    onTheme: () => {
      plane.resize()
      drawStatic()
      drawDynamic(curN)
    },
  }
}
