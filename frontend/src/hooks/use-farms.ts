import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { farmApi } from '@/lib/api'
import { DEMO_FARMS } from '@/lib/mock-data'

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export function useFarms(params?: { q?: string; status?: string }) {
  return useQuery({
    queryKey: ['farms', params],
    queryFn: async () => {
      if (USE_MOCK) {
        let farms = DEMO_FARMS
        if (params?.q) {
          const q = params.q.toLowerCase()
          farms = farms.filter(
            (f) =>
              f.name.toLowerCase().includes(q) ||
              f.district.toLowerCase().includes(q) ||
              f.village.toLowerCase().includes(q),
          )
        }
        if (params?.status) {
          farms = farms.filter((f) => f.status === params.status)
        }
        return farms
      }
      return farmApi.list(params)
    },
  })
}

export function useFarm(farmId: string | undefined) {
  return useQuery({
    queryKey: ['farm', farmId],
    queryFn: async () => {
      if (!farmId) throw new Error('Farm ID required')
      if (USE_MOCK) {
        const farm = DEMO_FARMS.find((f) => f.id === farmId)
        if (!farm) throw new Error('Farm not found')
        return farm
      }
      return farmApi.get(farmId)
    },
    enabled: Boolean(farmId),
  })
}

export function useCreateFarm() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: farmApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['farms'] }),
  })
}

export function useUpdateFarm() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof farmApi.update>[1] }) =>
      farmApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['farms'] })
      queryClient.invalidateQueries({ queryKey: ['farm', id] })
    },
  })
}

export function useDeleteFarm() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: farmApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['farms'] }),
  })
}
