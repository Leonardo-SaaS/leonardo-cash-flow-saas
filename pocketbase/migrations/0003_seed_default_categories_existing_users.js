migrate(
  (app) => {
    const users = app.findRecordsByFilter('users', '1=1', '', 10000, 0)
    const categoriesCol = app.findCollectionByNameOrId('categories')

    const defaultCategories = [
      { name: 'Alimentação', type: 'expense', color: '#f43f5e' },
      { name: 'Moradia', type: 'expense', color: '#8b5cf6' },
      { name: 'Transporte', type: 'expense', color: '#3b82f6' },
      { name: 'Saúde', type: 'expense', color: '#ec4899' },
      { name: 'Educação', type: 'expense', color: '#eab308' },
      { name: 'Lazer', type: 'expense', color: '#f97316' },
      { name: 'Salário', type: 'income', color: '#10b981' },
      { name: 'Investimentos', type: 'income', color: '#0ea5e9' },
      { name: 'Rendimentos', type: 'income', color: '#14b8a6' },
    ]

    for (const user of users) {
      const userCats = app.findRecordsByFilter('categories', `user_id = '${user.id}'`, '', 1, 0)

      // Only insert if the user has NO categories at all
      if (userCats.length === 0) {
        for (const cat of defaultCategories) {
          const record = new Record(categoriesCol)
          record.set('user_id', user.id)
          record.set('name', cat.name)
          record.set('type', cat.type)
          record.set('color', cat.color)
          record.set('is_custom', false)
          app.save(record)
        }
      }
    }
  },
  (app) => {
    // Data migration down is not strictly necessary for this seed
  },
)
