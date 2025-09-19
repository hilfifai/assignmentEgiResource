const { AsyncLocalStorage } = require('async_hooks');
const { v4: uuidv4 } = require('uuid');

class AsyncDiagnostics {
  constructor() {
    this.asyncLocalStorage = new AsyncLocalStorage();
  }

  runWithContext(req, res, next) {
    const requestId = uuidv4();
    const startTime = process.hrtime();

    const context = {
      requestId,
      startTime,
      req,
      res
    };

    this.asyncLocalStorage.run(context, () => {
      next();
    });
  }

  getCurrentContext() {
    return this.asyncLocalStorage.getStore();
  }

  getRequestDuration() {
    const context = this.getCurrentContext();
    if (!context || !context.startTime) return 0;

    const [seconds, nanoseconds] = process.hrtime(context.startTime);
    return seconds * 1000 + nanoseconds / 1000000; 
  }
}

module.exports = new AsyncDiagnostics();