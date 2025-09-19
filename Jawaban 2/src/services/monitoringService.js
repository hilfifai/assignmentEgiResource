const axios = require('axios');
const config = require('../config/loggerConfig');

class MonitoringService {
  async sendLog(logEntry) {
    if (!config.monitoring.enabled || !config.monitoring.endpoint) {
      return;
    }

    try {
      await axios.post(config.monitoring.endpoint, logEntry, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.monitoring.apiKey}`
        },
        timeout: 5000
      });
    } catch (error) {
      console.error('Failed to send log to monitoring system:', error.message);
    }
  }
}

module.exports = new MonitoringService();