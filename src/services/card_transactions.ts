import pb from '@/lib/pocketbase/client'
import { CardTransaction } from '@/types'

export const getCardTransactions = () =>
  pb.collection('card_transactions').getFullList<CardTransaction>({
    sort: '-transaction_date',
    expand: 'card_id',
  })
export const createCardTransaction = (data: Partial<CardTransaction>) =>
  pb.collection('card_transactions').create<CardTransaction>(data)
export const deleteCardTransaction = (id: string) => pb.collection('card_transactions').delete(id)
