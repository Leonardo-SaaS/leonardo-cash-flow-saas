routerAdd(
  'GET',
  '/backend/v1/forecast-suggest',
  (e) => {
    const categoryId = e.request.url.query().get('categoryId')
    const dateStr = e.request.url.query().get('date')
    const type = e.request.url.query().get('type')

    if (!categoryId || !dateStr || !type) {
      throw new BadRequestError('Missing required parameters')
    }

    const userId = e.auth.id
    const targetDate = new Date(dateStr)
    const targetMonth = targetDate.getMonth()
    const targetYear = targetDate.getFullYear()

    // Fetch all transactions for this user, category, and type
    const records = $app.findRecordsByFilter(
      'transactions',
      'user_id = {:userId} && categoryId = {:categoryId} && type = {:type}',
      '-date',
      10000,
      0,
      { userId: userId, categoryId: categoryId, type: type },
    )

    if (!records || records.length === 0) {
      return e.json(404, { message: 'Not enough data for a suggestion' })
    }

    // Group by year and month
    const monthlyTotals = {}
    let grandTotal = 0
    let monthsCount = 0

    records.forEach((r) => {
      const dStr = r.get('date')
      if (!dStr) return
      const d = new Date(dStr)
      const key = d.getFullYear() + '-' + d.getMonth()
      if (!monthlyTotals[key]) {
        monthlyTotals[key] = 0
        monthsCount++
      }
      const amount = r.get('amount')
      monthlyTotals[key] += amount
      grandTotal += amount
    })

    // 1. Primary (Seasonality)
    let primarySum = 0
    let primaryWeightSum = 0
    for (let y = targetYear - 1; y >= targetYear - 5; y--) {
      const key = y + '-' + targetMonth
      if (monthlyTotals[key] !== undefined) {
        const decay = 1 / (targetYear - y)
        primarySum += monthlyTotals[key] * decay
        primaryWeightSum += decay
      }
    }
    const primaryAvg = primaryWeightSum > 0 ? primarySum / primaryWeightSum : 0

    // 2. Secondary (Trend)
    let secondarySum = 0
    let secondaryWeightSum = 0
    for (let i = 1; i <= 3; i++) {
      let m = targetMonth - i
      let y = targetYear
      if (m < 0) {
        m += 12
        y -= 1
      }
      const key = y + '-' + m
      if (monthlyTotals[key] !== undefined) {
        const decay = 1 / i
        secondarySum += monthlyTotals[key] * decay
        secondaryWeightSum += decay
      }
    }
    const secondaryAvg = secondaryWeightSum > 0 ? secondarySum / secondaryWeightSum : 0

    // 3. Tertiary (Global)
    const tertiaryAvg = monthsCount > 0 ? grandTotal / monthsCount : 0

    // Combine
    let finalValue = 0
    let totalWeight = 0

    if (primaryWeightSum > 0) {
      finalValue += primaryAvg * 0.5
      totalWeight += 0.5
    }
    if (secondaryWeightSum > 0) {
      finalValue += secondaryAvg * 0.3
      totalWeight += 0.3
    }
    if (monthsCount > 0) {
      finalValue += tertiaryAvg * 0.2
      totalWeight += 0.2
    }

    if (totalWeight === 0) {
      return e.json(404, { message: 'Not enough data for a suggestion' })
    }

    finalValue = finalValue / totalWeight

    return e.json(200, { suggestedValue: Math.round(finalValue * 100) / 100 })
  },
  $apis.requireAuth(),
)
