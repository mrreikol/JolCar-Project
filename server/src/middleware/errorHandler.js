export default function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Invalid JSON body'
    });
  }

  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({
      message: 'Invalid request'
    });
  }

  console.error(err);

  res.status(500).json({
    message: 'Internal server error'
  });
}