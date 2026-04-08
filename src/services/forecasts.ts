import pb from '@/lib/pocketbase/client'
import type { Forecast } from '@/types'

export const getForecasts = async () => {
  return await pb.collection('forecasts').getFullList<Forecast>({
    sort: 'forecast_date',
    expand: 'category_id',
  })
}

export const createForecast = async (data: Partial<Forecast>) => {
  return await pb.collection('forecasts').create<Forecast>(data)
}

export const deleteForecast = async (id: string) => {
  return await pb.collection('forecasts').delete(id)
}

export const suggestForecastValue = async (categoryId: string, date: string, type: string) => {
  try {
    const query = new URLSearchParams({ categoryId, date, type }).toString()
    const res = await pb.send(`/backend/v1/forecast-suggest?${query}`, {
      method: 'GET',
    })
    return res.suggestedValue
  } catch (error: any) {
    if (error.status === 404) {
      throw new Error('Not enough data for a suggestion')
    }
    throw error
  }
}
