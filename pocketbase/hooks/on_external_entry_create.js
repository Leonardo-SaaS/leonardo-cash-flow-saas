onRecordAfterCreateSuccess((e) => {
  const record = e.record
  const userId = record.get('user_id')
  const value = record.get('value')
  const date = record.get('entry_date')

  let categoryId
  try {
    const category = $app.findFirstRecordByFilter(
      'categories',
      "user_id = {:userId} && name = 'Entrada Externa'",
      { userId: userId },
    )
    categoryId = category.id
  } catch (_) {
    const categoriesCol = $app.findCollectionByNameOrId('categories')
    const newCategory = new Record(categoriesCol)
    newCategory.set('user_id', userId)
    newCategory.set('name', 'Entrada Externa')
    newCategory.set('type', 'income')
    newCategory.set('color', '#10b981')
    newCategory.set('is_custom', true)
    $app.save(newCategory)
    categoryId = newCategory.id
  }

  const transactionsCol = $app.findCollectionByNameOrId('transactions')
  const tx = new Record(transactionsCol)
  tx.set('user_id', userId)
  tx.set('categoryId', categoryId)
  tx.set('type', 'income')
  tx.set('amount', value)
  tx.set('method', 'Entrada Externa')
  tx.set('date', date)
  tx.set('external_id', record.id)
  $app.save(tx)

  e.next()
}, 'external_entries')
