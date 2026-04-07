import pb from '@/lib/pocketbase/client'
import { Card } from '@/types'

export const getCards = () => pb.collection('cards').getFullList<Card>({ sort: '-created' })
export const createCard = (data: Partial<Card>) => pb.collection('cards').create<Card>(data)
export const deleteCard = (id: string) => pb.collection('cards').delete(id)
