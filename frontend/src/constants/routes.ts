// free signals: https://194-242-56-10.sslip.io/m/gh
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/',
  INVENTORY: '/inventory',
  PURCHASES: {
    ROOT: '/purchases',
    NEW: '/purchases/new',
  },
  PROCESSING: {
    ROOT: '/processing',
    NEW: '/processing/new',
  },
  RESALES: {
    ROOT: '/resales',
    NEW: '/resales/new',
  },
  COLLECTIONS: {
    ROOT: '/collections',
    NEW: '/collections/new',
  },
  REPORTS: '/reports',
  MASTERS: {
    CATEGORIES: '/masters/categories',
    SUPPLIERS: '/masters/suppliers',
    TRADERS: '/masters/traders',
  },
  AUTH: {
    LOGIN: '/login',
    REGISTER: '/register',
  },
  PORTAL: '/portal',
} as const;
