import pb from '@/lib/pocketbase/client'
import { Method } from '@/types'

export const getMethods = () => pb.collection('methods').getFullList<Method>({ sort: 'name' })

export const createMethod = (data: Partial<Method>) =>
  pb.collection('methods').create<Method>({ ...data, user_id: pb.authStore.record?.id })

export const updateMethod = (id: string, data: Partial<Method>) =>
  pb.collection('methods').update<Method>(id, data)

export const deleteMethod = (id: string) => pb.collection('methods').delete(id)
