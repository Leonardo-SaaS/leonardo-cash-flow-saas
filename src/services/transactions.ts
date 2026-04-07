import pb from '@/lib/pocketbase/client'

export const getTransactions = () =>
  pb.collection('transactions').getFullList({
    expand: 'categoryId',
    sort: '-date',
  })
