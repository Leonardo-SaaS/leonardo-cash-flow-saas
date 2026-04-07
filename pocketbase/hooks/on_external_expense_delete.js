onRecordAfterDeleteSuccess((e) => {
  const record = e.record
  try {
    const txs = $app.findRecordsByFilter(
      'transactions',
      'external_id = {:id}',
      '-created',
      100,
      0,
      { id: record.id },
    )
    for (const tx of txs) {
      $app.delete(tx)
    }
  } catch (err) {
    // silently ignore if not found
  }
  e.next()
}, 'external_expenses')
