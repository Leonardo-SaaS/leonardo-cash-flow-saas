export const downloadStructuredCSV = (filename: string, data: any) => {
  const { summary, maxIncome, maxExpense, categories, transactions, periodLabel } = data

  const lines: string[] = []

  // Block 1: Summary
  lines.push('RESUMO DO PERÍODO')
  lines.push(`Período;${periodLabel}`)
  lines.push(`Total de Entradas;${summary.income}`)
  lines.push(`Total de Saídas;${summary.expense}`)
  lines.push(`Saldo Líquido;${summary.net}`)
  lines.push('')

  // Block 2: Records
  lines.push('DESTAQUES')
  lines.push(`Maior Receita;"${maxIncome.name}";${maxIncome.amount}`)
  lines.push(`Maior Despesa;"${maxExpense.name}";${maxExpense.amount}`)
  lines.push('')

  // Block 3: Categories
  lines.push('RESUMO POR CATEGORIA')
  lines.push('Categoria;Tipo;Total')
  categories.forEach((c: any) => {
    lines.push(`"${c.name}";${c.type};${c.value}`)
  })
  lines.push('')

  // Block 4: Detail
  lines.push('TRANSAÇÕES DETALHADAS')
  lines.push('Data;Categoria;Tipo;Método;Valor')
  transactions.forEach((t: any) => {
    lines.push(
      `${t.dateStr};"${t.category}";${
        t.type === 'income' ? 'Entrada' : 'Saída'
      };"${t.method}";${t.amount}`,
    )
  })

  const csvContent = lines.join('\n')
  // Add BOM for Excel UTF-8 compatibility
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
