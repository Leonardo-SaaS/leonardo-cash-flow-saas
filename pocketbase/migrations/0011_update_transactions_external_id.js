migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('transactions')
    col.fields.add(new TextField({ name: 'external_id' }))
    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('transactions')
    col.fields.removeByName('external_id')
    app.save(col)
  },
)
