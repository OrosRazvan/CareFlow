
import { publicApi } from '../../../api/axiosInstance';
import type { AuthResponse } from '../../../types/authTypes';
import type { LoginRequest } from '../types/loginTypes';

export const loginApi = async (
  request: LoginRequest,
): Promise<AuthResponse> => {
  const { data } = await publicApi.post<AuthResponse>(
    '/auth/login',
    request,
  );

  return data;
};
