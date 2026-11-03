import { publicApi } from '../../../api/axiosInstance';
import type { ForgotPasswordRequest } from '../types/forgotPasswordTypes';

export const forgotPasswordApi = async (
  request: ForgotPasswordRequest,
): Promise<void> => {
  await publicApi.post('/auth/forgot-password', request);
};
