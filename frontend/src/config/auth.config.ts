// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
export const authConfig = {
  tokenStorageKey: 'inv_token',
  userStorageKey: 'inv_user',
  themeStorageKey: 'inv_theme',
  defaultRedirectPath: '/',
  loginPath: '/login',
  roles: ['ADMIN', 'TRADER', 'ACCOUNTANT', 'STAFF'] as const,
};
