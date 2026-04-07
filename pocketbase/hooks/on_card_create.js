onRecordAfterCreateSuccess((e) => {
  const card = e.record
  const userId = card.get('user_id')
  const name = card.get('name')

  try {
    $app.findFirstRecordByFilter('methods', 'user_id = {:userId} && name = {:name}', {
      userId,
      name,
    })
  } catch (_) {
    const methods = $app.findCollectionByNameOrId('methods')
    const method = new Record(methods)
    method.set('user_id', userId)
    method.set('name', name)
    method.set('color', card.get('type') === 'credit' ? '#f43f5e' : '#10b981')
    method.set('is_custom', false)
    method.set('type', 'both')
    $app.save(method)
  }
  e.next()
}, 'cards')
