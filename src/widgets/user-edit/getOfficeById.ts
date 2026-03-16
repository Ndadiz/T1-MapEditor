import { useQuery } from "@tanstack/react-query";
import { fetchOneOffice, type createResponse } from "@shared/api/maps";

export const useGetOfficeById = (id: string, enabled: boolean) => {
  return useQuery<createResponse, Error>({
    queryKey: ['office', id],
    queryFn: () => fetchOneOffice(id),
    enabled
  });
};