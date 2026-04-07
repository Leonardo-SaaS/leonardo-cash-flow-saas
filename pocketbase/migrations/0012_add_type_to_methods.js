migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('methods')

    col.fields.add(
      new SelectField({
        name: 'type',
        values: ['income', 'expense', 'both'],
        required: false,
      }),
    )

    app.save(col)

    const records = app.findRecordsByFilter('methods', "id != ''", '', 10000, 0)
    for (let record of records) {
      record.set('type', 'both')
      app.saveNoValidate(record)
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('methods')
    col.fields.removeByName('type')
    app.save(col)
  },
)
