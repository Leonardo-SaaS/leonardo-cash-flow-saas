onRecordAfterCreateSuccess((e) => {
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

  const collection = $app.findCollectionByNameOrId('categories')

  for (const cat of defaultCategories) {
    const record = new Record(collection)
    record.set('user_id', e.record.id)
    record.set('name', cat.name)
    record.set('type', cat.type)
    record.set('color', cat.color)
    record.set('is_custom', false)
    $app.save(record)
  }

  e.next()
}, 'users')
