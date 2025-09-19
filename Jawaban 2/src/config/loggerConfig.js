const path = require('path');

module.exports = {
  logLevel: process.env.LOG_LEVEL || 'info',
  logFile: {
    enabled: true,
    path: path.join(__dirname, '../logs/app.log'),
    maxSize: '10m',
    maxFiles: '14d'
  },
  monitoring: {
    enabled: process.env.MONITORING_ENABLED === 'true',
    endpoint: process.env.MONITORING_ENDPOINT,
    apiKey: process.env.MONITORING_API_KEY
  },
  sensitiveFields: [
    'password',
    'token',
    'access_token',
    'refresh_token',
    'credit_card',
    'creditCard',
    'cvv',
    'security_code',
    'ssn',
    'social_security'
  ]
};