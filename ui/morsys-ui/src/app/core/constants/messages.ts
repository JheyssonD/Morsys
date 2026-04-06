export const MESSAGES = {
  ORDERS: {
    LOAD_ERROR: 'Error al cargar las órdenes.',
    CREATE_SUCCESS: (productName: string) => `Nueva orden (${productName}) creada.`,
    CREATE_ERROR: 'Error al intentar crear la orden.',
    RECEIVE_SUCCESS: (shortId: string, locationCode: string) => `Orden ${shortId} recibida correctamente en ${locationCode}.`,
    RECEIVE_ERROR: 'Error inesperado al recibir la orden.'
  },
  LOCATIONS: {
    LOAD_ERROR: 'No se pudieron procesar las localizaciones de base de datos.'
  }
};
