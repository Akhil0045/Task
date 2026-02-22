const express = require('express');
const router = express.Router();

const {
  getTasks, getTask, createTask, updateTask, deleteTask, getTaskStats
} = require('../../controllers/task.controller');
const { protect, restrictTo } = require('../../middleware/auth.middleware');
const { createTaskValidation, updateTaskValidation, taskQueryValidation } = require('../../validators/task.validator');
const validate = require('../../middleware/validate');

// All task routes require authentication
router.use(protect);

// Admin-only stats route
router.get('/stats', restrictTo('admin'), getTaskStats);

// Standard CRUD
router
  .route('/')
  .get(taskQueryValidation, validate, getTasks)
  .post(createTaskValidation, validate, createTask);

router
  .route('/:id')
  .get(getTask)
  .patch(updateTaskValidation, validate, updateTask)
  .delete(deleteTask);

module.exports = router;
