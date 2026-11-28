const router = require('express').Router();
const controller = require('../controllers/roomController');
router.get('/', controller.list);
router.get('/available', controller.available);
router.get('/:id', controller.get);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);
module.exports = router;
