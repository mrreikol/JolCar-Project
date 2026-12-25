import express from 'express';
import path from 'node:path';
import bookingRoutes from './routes/bookingRoutes.js';
import logger from './middleware/logger.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(logger);
app.use(express.json());

app.use('/api/bookings', bookingRoutes);

app.use(express.static(
    path.join(import.meta.dirname, '../../client')
));

app.use(notFound);
app.use(errorHandler);

export default app;