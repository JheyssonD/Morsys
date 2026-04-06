import { OrderPriority } from '../models/order.model';

export const MESSAGES = {
  ORDERS: {
    LOAD_ERROR: 'Error al cargar las órdenes.',
    CREATE_SUCCESS: (product: string) => `Órden para ${product} creada correctamente.`,
    CREATE_ERROR: 'No se pudo crear la órden.',
    FIELDS: {
      PRODUCT: 'Producto',
      QUANTITY: 'Cantidad',
      PRIORITY: 'Prioridad',
      LOT: 'Lote',
      VENDOR: 'Proveedor',
      WEIGHT: 'Peso (kg)',
      CUSTOMER: 'Cliente',
      ESTIMATED_DATE: 'Fecha Estimada'
    },
    RECEIVE_SUCCESS: (shortId: string, locationCode: string) => `Orden ${shortId} recibida correctamente en ${locationCode}.`,
    RECEIVE_ERROR: 'Error inesperado al recibir la orden.'
  },
  LOCATIONS: {
    LOAD_ERROR: 'No se pudieron procesar las localizaciones de base de datos.'
  }
};
