export const downloadCSV = (filename: string, rows: any[][]) => {
  const csvContent = rows
    .map((row) =>
      row
        .map((cell) => {
          const cellStr = cell !== null && cell !== undefined ? String(cell) : ''
          return `"${cellStr.replace(/"/g, '""')}"`
        })
        .join(';'),
    )
    .join('\n')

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
