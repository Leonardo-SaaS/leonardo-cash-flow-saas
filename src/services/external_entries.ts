import pb from '@/lib/pocketbase/client'
import { ExternalEntry } from '@/types'

export const getExternalEntries = async () => {
  return pb.collection('external_entries').getFullList<ExternalEntry>({ sort: '-entry_date' })
}

export const createExternalEntry = async (data: Partial<ExternalEntry>) => {
  return pb
    .collection('external_entries')
    .create<ExternalEntry>({ ...data, user_id: pb.authStore.record?.id })
}

export const deleteExternalEntry = async (id: string) => {
  return pb.collection('external_entries').delete(id)
}
