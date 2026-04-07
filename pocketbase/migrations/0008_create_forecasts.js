migrate(
  (app) => {
    const forecasts = new Collection({
      name: 'forecasts',
      type: 'base',
      listRule: "@request.auth.id != '' && user_id = @request.auth.id",
      viewRule: "@request.auth.id != '' && user_id = @request.auth.id",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != '' && user_id = @request.auth.id",
      deleteRule: "@request.auth.id != '' && user_id = @request.auth.id",
      fields: [
        {
          name: 'user_id',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'type', type: 'select', required: true, values: ['income', 'expense'] },
        {
          name: 'category_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('categories').id,
          maxSelect: 1,
        },
        { name: 'value', type: 'number', required: true, min: 0 },
        { name: 'forecast_date', type: 'date', required: true },
        {
          name: 'recurrence',
          type: 'select',
          required: true,
          values: ['única', 'mensal', 'trimestral', 'anual'],
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_forecasts_user_date ON forecasts (user_id, forecast_date)'],
    })
    app.save(forecasts)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('forecasts'))
  },
)
