export const downloadStructuredCSV = (filename: string, data: any) => {
  const { summary, maxIncome, maxExpense, categories, transactions, periodLabel } = data

  const lines: string[] = []

  // Block 1: Summary
  lines.push('PERIOD SUMMARY')
  lines.push(`Period;${periodLabel}`)
  lines.push(`Total Income;${summary.income}`)
  lines.push(`Total Expenses;${summary.expense}`)
  lines.push(`Net Balance;${summary.net}`)
  lines.push('')

  // Block 2: Records
  lines.push('HIGHLIGHTS')
  lines.push(`Top Income;"${maxIncome.name}";${maxIncome.amount}`)
  lines.push(`Top Expense;"${maxExpense.name}";${maxExpense.amount}`)
  lines.push('')

  // Block 3: Categories
  lines.push('SUMMARY BY CATEGORY')
  lines.push('Category;Type;Total')
  categories.forEach((c: any) => {
    lines.push(`"${c.name}";${c.type};${c.value}`)
  })
  lines.push('')

  // Block 4: Detail
  lines.push('DETAILED TRANSACTIONS')
  lines.push('Date;Category;Type;Method;Amount')
  transactions.forEach((t: any) => {
    lines.push(
      `${t.dateStr};"${t.category}";${
        t.type === 'income' ? 'Income' : 'Expense'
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
