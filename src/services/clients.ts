import pb from '@/lib/pocketbase/client'
import { Client } from '@/types'

export const getClients = () => pb.collection('clients').getFullList<Client>({ sort: 'name' })

export const createClient = (data: Partial<Client>) =>
  pb.collection('clients').create<Client>({
    ...data,
    user_id: pb.authStore.record?.id,
  })
