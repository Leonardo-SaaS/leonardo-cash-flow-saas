migrate((app) => {
  const categories = [
    { pt: 'Salário', en: 'Salary' },
    { pt: 'Venda', en: 'Sales' },
    { pt: 'Vendas', en: 'Sales' },
    { pt: 'Investimento', en: 'Investment' },
    { pt: 'Investimentos', en: 'Investment' },
    { pt: 'Aluguel', en: 'Rent' },
    { pt: 'Alimentação', en: 'Food & Dining' },
    { pt: 'Transporte', en: 'Transportation' },
    { pt: 'Lazer', en: 'Entertainment' },
    { pt: 'Saúde', en: 'Health' },
    { pt: 'Educação', en: 'Education' },
    { pt: 'Outros', en: 'Others' },
  ]

  for (const c of categories) {
    app
      .db()
      .newQuery('UPDATE categories SET name = {:en} WHERE name = {:pt}')
      .bind({ en: c.en, pt: c.pt })
      .execute()
  }

  const methods = [
    { pt: 'Dinheiro', en: 'Cash' },
    { pt: 'Cartão de Crédito', en: 'Credit Card' },
    { pt: 'Cartão de Débito', en: 'Debit Card' },
    { pt: 'Pix', en: 'Instant Transfer (Pix)' },
    { pt: 'Boleto', en: 'Bank Slip' },
    { pt: 'Transferência', en: 'Bank Transfer' },
  ]

  for (const m of methods) {
    app
      .db()
      .newQuery('UPDATE methods SET name = {:en} WHERE name = {:pt}')
      .bind({ en: m.en, pt: m.pt })
      .execute()

    app
      .db()
      .newQuery('UPDATE transactions SET method = {:en} WHERE method = {:pt}')
      .bind({ en: m.en, pt: m.pt })
      .execute()
  }
})
