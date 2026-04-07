export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export const parseCurrencyInput = (formattedValue: string): number => {
  const digits = formattedValue.replace(/\D/g, '')
  if (!digits) return 0
  return parseInt(digits, 10) / 100
}

export const formatCurrencyInput = (value: string): string => {
  const digits = value.replace(/\D/g, '')
  if (!digits) return ''
  const number = parseInt(digits, 10) / 100
  return formatCurrency(number)
}
