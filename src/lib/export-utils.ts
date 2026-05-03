export const downloadExcel = (filename: string, data: any) => {
  const { summary, transactions, categories, periodLabel } = data

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Bottom"/>
   <Borders/>
   <Font ss:FontName="Calibri" x:Family="Swiss" ss:Size="11" ss:Color="#000000"/>
   <Interior/>
   <NumberFormat/>
   <Protection/>
  </Style>
  <Style ss:ID="s62">
   <Font ss:FontName="Calibri" x:Family="Swiss" ss:Size="14" ss:Color="#000000" ss:Bold="1"/>
  </Style>
  <Style ss:ID="s63">
   <Font ss:FontName="Calibri" x:Family="Swiss" ss:Size="11" ss:Color="#000000" ss:Bold="1"/>
  </Style>
  <Style ss:ID="s64">
   <NumberFormat ss:Format="&quot;R$&quot;\\ #,##0.00"/>
  </Style>
  <Style ss:ID="s65">
   <NumberFormat ss:Format="Short Date"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Resumo">
  <Table>
   <Column ss:Width="150"/>
   <Column ss:Width="100"/>
   <Row><Cell ss:StyleID="s62"><Data ss:Type="String">Relatório de Fluxo de Caixa</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Período: ${periodLabel}</Data></Cell></Row>
   <Row></Row>
   <Row>
    <Cell ss:StyleID="s63"><Data ss:Type="String">Total de Entradas</Data></Cell>
    <Cell ss:StyleID="s64"><Data ss:Type="Number">${summary.income}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="s63"><Data ss:Type="String">Total de Saídas</Data></Cell>
    <Cell ss:StyleID="s64"><Data ss:Type="Number">${summary.expense}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="s63"><Data ss:Type="String">Saldo Líquido</Data></Cell>
    <Cell ss:StyleID="s64"><Data ss:Type="Number">${summary.net}</Data></Cell>
   </Row>
  </Table>
 </Worksheet>
 <Worksheet ss:Name="Transações Detalhadas">
  <Table>
   <Column ss:Width="80"/>
   <Column ss:Width="150"/>
   <Column ss:Width="80"/>
   <Column ss:Width="120"/>
   <Column ss:Width="100"/>
   <Row ss:StyleID="s63">
    <Cell><Data ss:Type="String">Data</Data></Cell>
    <Cell><Data ss:Type="String">Categoria</Data></Cell>
    <Cell><Data ss:Type="String">Tipo</Data></Cell>
    <Cell><Data ss:Type="String">Método</Data></Cell>
    <Cell><Data ss:Type="String">Valor</Data></Cell>
   </Row>
   ${transactions
     .map(
       (t: any) => `
   <Row>
    <Cell ss:StyleID="s65"><Data ss:Type="String">${t.dateStr}</Data></Cell>
    <Cell><Data ss:Type="String">${t.category}</Data></Cell>
    <Cell><Data ss:Type="String">${t.type}</Data></Cell>
    <Cell><Data ss:Type="String">${t.method}</Data></Cell>
    <Cell ss:StyleID="s64"><Data ss:Type="Number">${t.amount}</Data></Cell>
   </Row>
   `,
     )
     .join('')}
  </Table>
 </Worksheet>
 <Worksheet ss:Name="Análise por Categoria">
  <Table>
   <Column ss:Width="150"/>
   <Column ss:Width="80"/>
   <Column ss:Width="100"/>
   <Row ss:StyleID="s63">
    <Cell><Data ss:Type="String">Categoria</Data></Cell>
    <Cell><Data ss:Type="String">Tipo</Data></Cell>
    <Cell><Data ss:Type="String">Total</Data></Cell>
   </Row>
   ${categories
     .map(
       (c: any) => `
   <Row>
    <Cell><Data ss:Type="String">${c.name}</Data></Cell>
    <Cell><Data ss:Type="String">${c.type}</Data></Cell>
    <Cell ss:StyleID="s64"><Data ss:Type="Number">${c.value}</Data></Cell>
   </Row>
   `,
     )
     .join('')}
  </Table>
 </Worksheet>
</Workbook>`

  const blob = new Blob(['\uFEFF' + xml], { type: 'application/vnd.ms-excel' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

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
