migrate(
  (app) => {
    try {
      const cardTransactions = app.findCollectionByNameOrId('card_transactions')
      app.delete(cardTransactions)
    } catch (e) {
      // ignore if already deleted
    }

    try {
      const cards = app.findCollectionByNameOrId('cards')
      app.delete(cards)
    } catch (e) {
      // ignore if already deleted
    }
  },
  (app) => {
    // Revert not provided as the module is permanently removed
  },
)
