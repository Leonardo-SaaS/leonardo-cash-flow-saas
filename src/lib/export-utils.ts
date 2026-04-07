import { format, parseISO } from 'date-fns'

export const generateExcelXML = (sheets: { name: string; data: any[][] }[]) => {
  let xml = `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\n xmlns:o="urn:schemas-microsoft-com:office:office"\n xmlns:x="urn:schemas-microsoft-com:office:excel"\n xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"\n xmlns:html="http://www.w3.org/TR/REC-html40">`

  sheets.forEach((sheet) => {
    xml += `\n <Worksheet ss:Name="${sheet.name}">\n  <Table>`
    sheet.data.forEach((row) => {
      xml += `\n   <Row>`
      row.forEach((cell) => {
        const value =
          cell !== null && cell !== undefined
            ? String(cell).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            : ''
        const type = typeof cell === 'number' ? 'Number' : 'String'
        xml += `\n    <Cell><Data ss:Type="${type}">${value}</Data></Cell>`
      })
      xml += `\n   </Row>`
    })
    xml += `\n  </Table>\n </Worksheet>`
  })

  xml += `\n</Workbook>`
  return xml
}

export const downloadExcel = (xml: string, filename: string) => {
  const blob = new Blob([xml], { type: 'application/vnd.ms-excel' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export const buildExcelSheets = (
  filteredTransactions: any[],
  filteredCardTx: any[],
  filteredReceivables: any[],
  filteredExternalEntries: any[],
  filteredForecasts: any[],
) => {
  return [
    {
      name: 'Transações',
      data: [
        ['ID', 'Data', 'Tipo', 'Categoria', 'Valor', 'Método'],
        ...filteredTransactions.map((t) => [
          t.id,
          format(parseISO(t.date), 'dd/MM/yyyy'),
          t.type === 'income' ? 'Entrada' : 'Saída',
          t.expand?.categoryId?.name || 'Sem Categoria',
          t.amount,
          t.method,
        ]),
      ],
    },
    {
      name: 'Cartões',
      data: [
        ['ID', 'Data', 'Cartão', 'Valor Bruto', 'Taxa (%)', 'Valor Líquido'],
        ...filteredCardTx.map((t) => [
          t.id,
          format(parseISO(t.transaction_date), 'dd/MM/yyyy'),
          t.expand?.card_id?.name || 'Desconhecido',
          t.gross_value,
          t.tax_percentage,
          t.net_value,
        ]),
      ],
    },
    {
      name: 'Contas a Receber',
      data: [
        ['ID', 'Vencimento', 'Cliente', 'Descrição', 'Valor', 'Status'],
        ...filteredReceivables.map((r) => [
          r.id,
          format(parseISO(r.due_date), 'dd/MM/yyyy'),
          r.expand?.client_id?.name || 'Desconhecido',
          r.description,
          r.original_value,
          r.status,
        ]),
      ],
    },
    {
      name: 'Poupança',
      data: [
        ['ID', 'Data', 'Origem', 'Descrição', 'Valor'],
        ...filteredExternalEntries.map((e) => [
          e.id,
          format(parseISO(e.entry_date), 'dd/MM/yyyy'),
          e.source,
          e.description,
          e.value,
        ]),
      ],
    },
    {
      name: 'Previsões',
      data: [
        ['ID', 'Data', 'Tipo', 'Categoria', 'Valor', 'Recorrência'],
        ...filteredForecasts.map((f) => [
          f.id,
          format(parseISO(f.forecast_date), 'dd/MM/yyyy'),
          f.type === 'income' ? 'Entrada' : 'Saída',
          f.expand?.category_id?.name || 'Sem Categoria',
          f.value,
          f.recurrence,
        ]),
      ],
    },
  ]
}
