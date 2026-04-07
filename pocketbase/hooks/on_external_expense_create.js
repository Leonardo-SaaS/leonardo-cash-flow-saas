onRecordAfterCreateSuccess((e) => {
  const record = e.record
  const userId = record.get('user_id')
  const value = record.get('value')
  const date = record.get('entry_date')

  let categoryId
  try {
    const category = $app.findFirstRecordByFilter(
      'categories',
      "user_id = {:userId} && name = 'Saída Externa'",
      { userId: userId },
    )
    categoryId = category.id
  } catch (_) {
    const categoriesCol = $app.findCollectionByNameOrId('categories')
    const newCategory = new Record(categoriesCol)
    newCategory.set('user_id', userId)
    newCategory.set('name', 'Saída Externa')
    newCategory.set('type', 'expense')
    newCategory.set('color', '#ef4444')
    newCategory.set('is_custom', true)
    $app.save(newCategory)
    categoryId = newCategory.id
  }

  const transactionsCol = $app.findCollectionByNameOrId('transactions')
  const tx = new Record(transactionsCol)
  tx.set('user_id', userId)
  tx.set('categoryId', categoryId)
  tx.set('type', 'expense')
  tx.set('amount', value)
  tx.set('method', 'Saída Externa')
  tx.set('date', date)
  tx.set('external_id', record.id)
  $app.save(tx)

  e.next()
}, 'external_expenses')
