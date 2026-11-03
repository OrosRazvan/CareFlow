import { publicApi } from '../../../api/axiosInstance';
import type { RegisterRequest } from '../types/registerTypes';

export const registerApi = async (
  request: RegisterRequest,
): Promise<void> => {
  await publicApi.post('/auth/register', request);
};