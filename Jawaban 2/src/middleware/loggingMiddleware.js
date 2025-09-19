const loggingService = require('../services/loggingService');
const { sanitizeData, filterSensitiveHeaders } = require('./sensitiveDataFilter');
const asyncDiagnostics = require('../utils/asyncDiagnostics');

function loggingMiddleware(req, res, next) {
  asyncDiagnostics.runWithContext(req, res, () => {
    const startTime = Date.now();
    const requestId = asyncDiagnostics.getCurrentContext()?.requestId;

    const requestData = {
      method: req.method,
      url: req.url,
      headers: filterSensitiveHeaders(req.headers),
      query: sanitizeData(req.query),
      params: sanitizeData(req.params),
      body: sanitizeData(req.body),
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent')
    };

     loggingService.info({
      message: 'Request received',
      requestId,
      ...requestData
    });

    const originalSend = res.send;
    const originalJson = res.json;
    const originalEnd = res.end;

    let responseBody = null;

    res.send = function(body) {
      responseBody = body;
      return originalSend.call(this, body);
    };

    res.json = function(body) {
      responseBody = body;
      return originalJson.call(this, body);
    };

    res.end = function(chunk, encoding) {
      if (chunk) {
        responseBody = responseBody || chunk.toString();
      }
      return originalEnd.call(this, chunk, encoding);
    };

    res.on('finish', async () => {
      const duration = asyncDiagnostics.getRequestDuration();
      const statusCode = res.statusCode;

      const responseData = {
        statusCode,
        headers: filterSensitiveHeaders(res.getHeaders()),
        body: sanitizeData(
          typeof responseBody === 'string' 
            ? safeJsonParse(responseBody) 
            : responseBody
        )
      };

     const logData = {
        message: 'Request completed',
        requestId,
        duration,
        method: req.method,
        url: req.url,
        statusCode,
        userAgent: req.get('User-Agent'),
        ip: req.ip || req.connection.remoteAddress,
        response: responseData
      };

      if (duration > 1000) { 
        logData.message = 'Slow request detected';
        await loggingService.warn(logData);
      } else if (statusCode >= 400) {
        logData.message = 'Request error';
        await loggingService.error(logData);
      } else {
        await loggingService.info(logData);
      }
    });

    res.on('error', async (error) => {
      const duration = asyncDiagnostics.getRequestDuration();
      
      await loggingService.error({
        message: 'Response error',
        requestId,
        duration,
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        error: {
          name: error.name,
          message: error.message,
          stack: process.env.NODE_ENV === 'production' ? undefined : error.stack
        }
      });
    });

    next();
  });
}

function safeJsonParse(str) {
  try {
    return JSON.parse(str);
  } catch (error) {
    return str;
  }
}

module.exports = loggingMiddleware;