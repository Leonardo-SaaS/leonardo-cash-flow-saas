onRecordAfterCreateSuccess((e) => {
  const record = e.record
  const methodsCol = $app.findCollectionByNameOrId('methods')

  const defaultMethods = [
    { name: 'Cash', color: '#808080' },
    { name: 'Credit Card', color: '#3b82f6' },
    { name: 'Debit Card', color: '#06b6d4' },
    { name: 'Bank Transfer', color: '#14b8a6' },
    { name: 'Bank Slip', color: '#f59e0b' },
    { name: 'Instant Transfer (Pix)', color: '#10b981' },
  ]

  for (const m of defaultMethods) {
    const methodRecord = new Record(methodsCol)
    methodRecord.set('user_id', record.id)
    methodRecord.set('name', m.name)
    methodRecord.set('color', m.color)
    methodRecord.set('is_custom', false)
    $app.save(methodRecord)
  }
  e.next()
}, 'users')
