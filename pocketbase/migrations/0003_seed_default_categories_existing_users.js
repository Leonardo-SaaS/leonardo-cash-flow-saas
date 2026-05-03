migrate(
  (app) => {
    const users = app.findRecordsByFilter('users', '1=1', '', 10000, 0)
    const categoriesCol = app.findCollectionByNameOrId('categories')

    const defaultCategories = [
      { name: 'Food', type: 'expense', color: '#f43f5e' },
      { name: 'Housing', type: 'expense', color: '#8b5cf6' },
      { name: 'Transport', type: 'expense', color: '#3b82f6' },
      { name: 'Health', type: 'expense', color: '#ec4899' },
      { name: 'Education', type: 'expense', color: '#eab308' },
      { name: 'Leisure', type: 'expense', color: '#f97316' },
      { name: 'Salary', type: 'income', color: '#10b981' },
      { name: 'Investments', type: 'income', color: '#0ea5e9' },
      { name: 'Yields', type: 'income', color: '#14b8a6' },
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
