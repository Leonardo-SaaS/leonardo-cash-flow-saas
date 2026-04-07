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
