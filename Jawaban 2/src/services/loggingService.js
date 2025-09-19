const fs = require('fs').promises;
const path = require('path');
const { LogEntry } = require('../models/logModel');
const config = require('../config/loggerConfig');
const monitoringService = require('./monitoringService');

class LoggingService {
  constructor() {
    this.ensureLogDirectory();
  }

  async ensureLogDirectory() {
    const logDir = path.dirname(config.logFile.path);
    try {
      await fs.access(logDir);
    } catch (error) {
      await fs.mkdir(logDir, { recursive: true });
    }
  }

  async writeToFile(logEntry) {
    if (!config.logFile.enabled) return;

    try {
      const logLine = JSON.stringify(logEntry) + '\n';
      await fs.appendFile(config.logFile.path, logLine);
    } catch (error) {
      console.error('Failed to write log to file:', error);
    }
  }

  async log(level, data) {
    const logEntry = new LogEntry({ level, ...data });

    await this.writeToFile(logEntry);

   if (config.monitoring.enabled) {
      await monitoringService.sendLog(logEntry);
    }

   if (process.env.NODE_ENV === 'development') {
      console[level](JSON.stringify(logEntry, null, 2));
    }
  }

  async info(data) {
    await this.log('info', data);
  }

  async warn(data) {
    await this.log('warn', data);
  }

  async error(data) {
    await this.log('error', data);
  }

  async debug(data) {
    if (config.logLevel === 'debug') {
      await this.log('debug', data);
    }
  }
}

module.exports = new LoggingService();