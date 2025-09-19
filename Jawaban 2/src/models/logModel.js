class LogEntry {
    constructor(data) {
      this.timestamp = new Date().toISOString();
      this.level = data.level;
      this.message = data.message;
      this.requestId = data.requestId;
      this.duration = data.duration;
      this.method = data.method;
      this.url = data.url;
      this.statusCode = data.statusCode;
      this.userAgent = data.userAgent;
      this.ip = data.ip;
      this.body = data.body;
      this.query = data.query;
      this.params = data.params;
      this.headers = data.headers;
      this.response = data.response;
      this.error = data.error;
    }
  
    toJSON() {
      return {
        timestamp: this.timestamp,
        level: this.level,
        message: this.message,
        requestId: this.requestId,
        duration: this.duration,
        method: this.method,
        url: this.url,
        statusCode: this.statusCode,
        userAgent: this.userAgent,
        ip: this.ip,
        body: this.body,
        query: this.query,
        params: this.params,
        headers: this.headers,
        response: this.response,
        error: this.error
      };
    }
  }
  
  module.exports = { LogEntry };