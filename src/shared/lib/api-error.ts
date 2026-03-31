import type { AxiosError } from 'axios';

interface ApiErrorData {
  message?: string | string[];
  error?: string;
}

/**
 * Extracts a user-friendly error message from an API error response.
 * Returns a Russian-language string suitable for display in toasts / UI.
 */
export function extractApiError(error: unknown): string {
  const axiosError = error as AxiosError<ApiErrorData>;
  const data = axiosError?.response?.data;

  if (data) {
    if (typeof data.message === 'string' && data.message) {
      return data.message;
    }
    if (Array.isArray(data.message) && data.message.length > 0) {
      return data.message.join('. ');
    }
    if (typeof data.error === 'string' && data.error) {
      return data.error;
    }
  }

  return 'Произошла неизвестная ошибка';
}
