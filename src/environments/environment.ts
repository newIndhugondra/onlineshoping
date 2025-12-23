export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  appName: 'OSS - Online Shopping System',
  version: '1.0.0',
  features: {
    enableTwoFactor: true,
    enableSocialAuth: true,
    enableAnalytics: false,
    enablePushNotifications: false
  },
  storage: {
    tokenKey: 'oss_access_token',
    refreshTokenKey: 'oss_refresh_token',
    userKey: 'oss_user',
    cartKey: 'oss_cart'
  },
  pagination: {
    defaultPageSize: 12,
    pageSizeOptions: [6, 12, 24, 48]
  },
  validation: {
    passwordMinLength: 8,
    phoneRegex: '^[+]?[1-9]\\d{1,14}$',
    postalCodeRegex: '^[0-9]{5}(?:-[0-9]{4})?$'
  }
};

