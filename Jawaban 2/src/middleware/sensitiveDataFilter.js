const config = require('../config/loggerConfig');

function sanitizeData(data) {
  if (!data || typeof data !== 'object') return data;

  const sanitized = Array.isArray(data) ? [] : {};

  for (const [key, value] of Object.entries(data)) {
    const lowerKey = key.toLowerCase();
    
    const isSensitive = config.sensitiveFields.some(field => 
      lowerKey.includes(field.toLowerCase())
    );

    if (isSensitive) {
      sanitized[key] = '***REDACTED***';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeData(value);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

function filterSensitiveHeaders(headers) {
  const sensitiveHeaders = [
    'authorization',
    'cookie',
    'set-cookie',
    'x-api-key',
    'x-access-token'
  ];

  const filtered = { ...headers };
  
  sensitiveHeaders.forEach(header => {
    if (filtered[header]) {
      filtered[header] = '***REDACTED***';
    }
    if (filtered[header.toLowerCase()]) {
      filtered[header.toLowerCase()] = '***REDACTED***';
    }
  });

  return filtered;
}

module.exports = {
  sanitizeData,
  filterSensitiveHeaders
};