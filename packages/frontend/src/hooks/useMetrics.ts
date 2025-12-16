import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

export interface Metrics {
  totalTasks: number;
  tasksByStatus: Array<{
    status: string;
    count: number;
  }>;
}

export const useMetrics = (projectId?: string) => {
  return useQuery({
    queryKey: ['metrics', projectId],
    queryFn: async () => {
      const params = projectId ? `?projectId=${projectId}` : '';
      const response = await apiClient.get(`/metrics${params}`);
      return response as Metrics;
    },
  });
};