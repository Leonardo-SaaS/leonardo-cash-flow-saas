import pb from '@/lib/pocketbase/client'
import { Receivable } from '@/types'

export const getReceivables = () =>
  pb.collection('receivables').getFullList<Receivable>({
    sort: '-due_date',
    expand: 'client_id',
  })

export const createReceivable = (data: Partial<Receivable>) =>
  pb.collection('receivables').create<Receivable>({
    ...data,
    user_id: pb.authStore.record?.id,
    status: data.status || 'Pendente',
  })

export const updateReceivable = (id: string, data: Partial<Receivable>) =>
  pb.collection('receivables').update<Receivable>(id, data)

export const deleteReceivable = (id: string) => pb.collection('receivables').delete(id)
