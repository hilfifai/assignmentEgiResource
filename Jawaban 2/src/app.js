const express = require('express');
const bodyParser = require('body-parser');
const loggingMiddleware = require('./middleware/loggingMiddleware');
const loggingController = require('./controllers/loggingController');

const app = express();


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(loggingMiddleware);

app.get('/logs', loggingController.getLogs);
app.get('/logs/stats', loggingController.getLogStats);

app.use((error, req, res, next) => {
  const asyncDiagnostics = require('./utils/asyncDiagnostics');
  const loggingService = require('./services/loggingService');
  
  const requestId = asyncDiagnostics.getCurrentContext()?.requestId;
  
  loggingService.error({
    message: 'Unhandled error',
    requestId,
    error: {
      name: error.name,
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? undefined : error.stack
    }
  });

  res.status(500).json({
    error: 'Internal server error'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;