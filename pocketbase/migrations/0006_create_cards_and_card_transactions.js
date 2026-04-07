migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')

    const cards = new Collection({
      name: 'cards',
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
          collectionId: users.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'name', type: 'text', required: true },
        { name: 'bank', type: 'text', required: true },
        { name: 'tax_percentage', type: 'number', required: true },
        { name: 'type', type: 'select', required: true, values: ['debit', 'credit'], maxSelect: 1 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_cards_user ON cards (user_id)'],
    })
    app.save(cards)

    const cardTransactions = new Collection({
      name: 'card_transactions',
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
          collectionId: users.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'card_id',
          type: 'relation',
          required: true,
          collectionId: cards.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'gross_value', type: 'number', required: true },
        { name: 'tax_percentage', type: 'number', required: true },
        { name: 'net_value', type: 'number', required: true },
        { name: 'transaction_date', type: 'date', required: true },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_card_tx_user ON card_transactions (user_id)'],
    })
    app.save(cardTransactions)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('card_transactions'))
    } catch (_) {}
    try {
      app.delete(app.findCollectionByNameOrId('cards'))
    } catch (_) {}
  },
)
