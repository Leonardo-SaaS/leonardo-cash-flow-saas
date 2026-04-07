migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')

    let user
    try {
      user = app.findAuthRecordByEmail('users', 'leonardo.hilgert@gmail.com')
    } catch (_) {
      user = new Record(users)
      user.setEmail('leonardo.hilgert@gmail.com')
      user.setPassword('Skip@Pass')
      user.setVerified(true)
      user.set('name', 'Admin')
      app.save(user)
    }

    const categories = app.findCollectionByNameOrId('categories')

    const defaultCategories = [
      { name: 'Venda a Crédito', type: 'income', is_custom: false, color: '#10b981' },
      { name: 'Venda a Débito', type: 'income', is_custom: false, color: '#34d399' },
      { name: 'Venda a Dinheiro', type: 'income', is_custom: false, color: '#059669' },
      { name: 'Salário', type: 'income', is_custom: false, color: '#047857' },
      { name: 'Água', type: 'expense', is_custom: false, color: '#3b82f6' },
      { name: 'Aluguel', type: 'expense', is_custom: false, color: '#f43f5e' },
      { name: 'Energia Elétrica', type: 'expense', is_custom: false, color: '#eab308' },
    ]

    defaultCategories.forEach((cat) => {
      try {
        app.findFirstRecordByFilter('categories', `name = '${cat.name}' && user_id = '${user.id}'`)
      } catch (_) {
        const record = new Record(categories)
        record.set('name', cat.name)
        record.set('type', cat.type)
        record.set('is_custom', cat.is_custom)
        record.set('color', cat.color)
        record.set('user_id', user.id)
        app.save(record)
      }
    })
  },
  (app) => {
    try {
      const user = app.findAuthRecordByEmail('users', 'leonardo.hilgert@gmail.com')
      app.delete(user)
    } catch (_) {}
  },
)
