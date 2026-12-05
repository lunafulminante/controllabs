import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { validateUserPayload } from '../middlewares/validateUser.middleware';
import { validateUserUpdate } from '../middlewares/validateUserUpdate.middleware';
import { validateUserId } from '../middlewares/validateUserId.middleware';

const router = Router();

router.post('/', validateUserPayload, UserController.createUser);
router.get('/search', UserController.getUsersByFilter);
router.get('/:id', validateUserId, UserController.getUserById);
router.patch('/:id', validateUserId, validateUserUpdate, UserController.updateUser);
router.patch('/:id/active', validateUserId, UserController.deactivateUser);
router.get('/', UserController.getUsersByFilter);

export default router;
