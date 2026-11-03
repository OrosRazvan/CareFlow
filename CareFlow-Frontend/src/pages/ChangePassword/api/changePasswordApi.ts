import { api } from '../../../api/axiosInstance';
import type { ChangePasswordRequest } from '../types/changePasswordTypes';

export const changePasswordApi = async (
  request: ChangePasswordRequest,
): Promise<void> => {
  await api.put('/auth/change-password', request);
};
