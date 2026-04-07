onRecordAfterCreateSuccess((e) => {
  const record = e.record
  const methodsCol = $app.findCollectionByNameOrId('methods')

  const defaultMethods = [
    { name: 'Dinheiro', color: '#808080' },
    { name: 'Cartão de Crédito', color: '#3b82f6' },
    { name: 'Cartão de Débito', color: '#06b6d4' },
    { name: 'PIX', color: '#14b8a6' },
    { name: 'Boleto', color: '#f59e0b' },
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
