onRecordAfterDeleteSuccess((e) => {
  const name = e.record.get('name')
  const userId = e.record.get('user_id')
  try {
    const method = $app.findFirstRecordByFilter(
      'methods',
      'user_id = {:userId} && name = {:name}',
      {
        userId: userId,
        name: name,
      },
    )
    $app.delete(method)
  } catch (_) {}
  e.next()
}, 'cards')
