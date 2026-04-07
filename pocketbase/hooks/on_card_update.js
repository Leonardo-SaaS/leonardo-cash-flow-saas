onRecordUpdate((e) => {
  let oldName = ''
  try {
    const oldRecord = $app.findRecordById('cards', e.record.get('id'))
    oldName = oldRecord.get('name')
  } catch (_) {}

  const newName = e.record.get('name')
  if (oldName && oldName !== newName) {
    try {
      const method = $app.findFirstRecordByFilter(
        'methods',
        'user_id = {:userId} && name = {:oldName}',
        {
          userId: e.record.get('user_id'),
          oldName: oldName,
        },
      )
      method.set('name', newName)
      $app.save(method)
    } catch (_) {}
  }
  e.next()
}, 'cards')
