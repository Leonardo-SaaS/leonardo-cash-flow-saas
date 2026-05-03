import { Forecast } from '@/types'
import { stores } from '@/lib/mock-store'

export const getForecasts = async () => {
  return stores.forecasts
    .getAll()
    .map((f) => ({
      ...f,
      expand: {
        category_id: stores.categories.getOne(f.category_id as string),
      },
    }))
    .sort((a, b) => new Date(a.forecast_date).getTime() - new Date(b.forecast_date).getTime())
}

export const createForecast = async (data: Partial<Forecast>) => {
  return stores.forecasts.create(data)
}

export const deleteForecast = async (id: string) => {
  return stores.forecasts.delete(id)
}

export const suggestForecastValue = async (categoryId: string, date: string, type: string) => {
  return Math.floor(Math.random() * 1000) + 100
}
