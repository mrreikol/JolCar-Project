import { Router } from 'express';
import * as controller from '../controllers/bookingController.js';
import validateId from '../middleware/validateId.js';

const router = Router();

router.get('/', controller.list);
router.get('/:id', validateId, controller.getOne);
router.post('/', controller.create);
router.put('/:id', validateId, controller.update);
router.delete('/:id', validateId, controller.remove);

export default router;