onRecordAfterCreateSuccess((e) => {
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
