import axios from 'axios';

interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export function getApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiErrorResponse | undefined;

    if (apiError?.message) {
      const msg = Array.isArray(apiError.message) ? apiError.message.join(', ') : apiError.message;
      if (msg) return msg;
    }

    if (apiError?.error) {
      return apiError.error;
    }

    switch (error.response?.status) {
      case 400:
        return 'Solicitud incorrecta. Verifique los datos ingresados.';
      case 401:
        return 'No autorizado. Inicie sesión nuevamente.';
      case 403:
        return 'No tiene permisos para realizar esta acción.';
      case 404:
        return 'Recurso no encontrado.';
      case 409:
        return 'Conflicto con un recurso existente.';
      case 422:
        return 'Datos de entrada inválidos.';
      case 429:
        return 'Demasiadas solicitudes. Intente más tarde.';
      case 500:
        return 'Error interno del servidor. Intente más tarde.';
      case 503:
        return 'Servicio no disponible. Intente más tarde.';
      default:
        return error.message || 'Error de conexión con el servidor';
    }
  }

  if (error instanceof Error) {
    return error.message || 'Error desconocido';
  }

  if (typeof error === 'string') {
    return error;
  }

  return 'Ha ocurrido un error inesperado.';
}
