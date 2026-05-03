migrate(
  (app) => {
    const receivablesCol = app.findCollectionByNameOrId('receivables')
    const statusField = receivablesCol.fields.getByName('status')
    if (statusField) {
      statusField.values = ['Pending', 'Paid']
      app.save(receivablesCol)
    }

    const receivables = app.findRecordsByFilter(
      'receivables',
      "status='Pendente' || status='Pago'",
      '',
      10000,
      0,
    )
    for (const r of receivables) {
      if (r.getString('status') === 'Pendente') r.set('status', 'Pending')
      if (r.getString('status') === 'Pago') r.set('status', 'Paid')
      app.saveNoValidate(r)
    }

    const forecastsCol = app.findCollectionByNameOrId('forecasts')
    const recurrenceField = forecastsCol.fields.getByName('recurrence')
    if (recurrenceField) {
      recurrenceField.values = ['Once', 'Monthly', 'Quarterly', 'Yearly']
      app.save(forecastsCol)
    }

    const forecasts = app.findRecordsByFilter('forecasts', '1=1', '', 10000, 0)
    for (const f of forecasts) {
      const rec = f.getString('recurrence')
      if (rec === 'única') f.set('recurrence', 'Once')
      else if (rec === 'mensal') f.set('recurrence', 'Monthly')
      else if (rec === 'trimestral') f.set('recurrence', 'Quarterly')
      else if (rec === 'anual') f.set('recurrence', 'Yearly')
      app.saveNoValidate(f)
    }

    const categoryDict = {
      salário: 'Salary',
      aluguel: 'Rent',
      alimentação: 'Food',
      moradia: 'Housing',
      transporte: 'Transport',
      saúde: 'Health',
      educação: 'Education',
      lazer: 'Leisure',
      investimentos: 'Investments',
      rendimentos: 'Yields',
      'vendas a crédito': 'Credit Sales',
      'vendas a débito': 'Debit Sales',
      'vendas em dinheiro': 'Cash Sales',
      'conta de água': 'Water Bill',
      energia: 'Electricity',
      luz: 'Electricity',
    }
    const categories = app.findRecordsByFilter('categories', '1=1', '', 10000, 0)
    for (const c of categories) {
      const name = c.getString('name').toLowerCase()
      if (categoryDict[name]) {
        const newName = categoryDict[name]
        const userId = c.getString('user_id')

        const existing = app.findRecordsByFilter(
          'categories',
          `name='${newName}' && user_id='${userId}'`,
          '',
          1,
          0,
        )
        if (existing.length === 0) {
          c.set('name', newName)
          app.saveNoValidate(c)
        }
      }
    }

    const methodDict = {
      dinheiro: 'Cash',
      'cartão de crédito': 'Credit Card',
      'cartão de débito': 'Debit Card',
      'transferência bancária': 'Bank Transfer',
      transferência: 'Transfer',
      pix: 'Pix',
      boleto: 'Invoice',
    }
    const methods = app.findRecordsByFilter('methods', '1=1', '', 10000, 0)
    for (const m of methods) {
      const name = m.getString('name').toLowerCase()
      if (methodDict[name]) {
        const newName = methodDict[name]
        const userId = m.getString('user_id')

        const existing = app.findRecordsByFilter(
          'methods',
          `name='${newName}' && user_id='${userId}'`,
          '',
          1,
          0,
        )
        if (existing.length === 0) {
          m.set('name', newName)
          app.saveNoValidate(m)
        }
      }
    }
  },
  (app) => {
    // Revert is not needed for this data translation
  },
)
