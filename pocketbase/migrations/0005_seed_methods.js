migrate(
  (app) => {
    let admin
    try {
      admin = app.findAuthRecordByEmail('_pb_users_auth_', 'leonardo.hilgert@gmail.com')
    } catch (_) {
      return
    }

    const methodsCol = app.findCollectionByNameOrId('methods')
    const defaultMethods = [
      { name: 'Dinheiro', color: '#808080' },
      { name: 'Cartão de Crédito', color: '#3b82f6' },
      { name: 'Cartão de Débito', color: '#06b6d4' },
      { name: 'PIX', color: '#14b8a6' },
      { name: 'Boleto', color: '#f59e0b' },
    ]

    for (const m of defaultMethods) {
      try {
        app.findFirstRecordByFilter('methods', 'name = {:name} && user_id = {:userId}', {
          name: m.name,
          userId: admin.id,
        })
      } catch (_) {
        const record = new Record(methodsCol)
        record.set('user_id', admin.id)
        record.set('name', m.name)
        record.set('color', m.color)
        record.set('is_custom', false)
        app.save(record)
      }
    }
  },
  (app) => {
    let admin
    try {
      admin = app.findAuthRecordByEmail('_pb_users_auth_', 'leonardo.hilgert@gmail.com')
    } catch (_) {
      return
    }
    try {
      const methods = app.findRecordsByFilter(
        'methods',
        'user_id = {:userId} && is_custom = false',
        '-created',
        100,
        0,
        { userId: admin.id },
      )
      for (const m of methods) {
        app.delete(m)
      }
    } catch (_) {}
  },
)
