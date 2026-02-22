const Task = require('../models/task.model');
const { ApiResponse, ApiError } = require('../utils/apiResponse');

/**
 * GET /api/v1/tasks
 * Protected - Get all tasks (own tasks for users, all for admin)
 */
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;

    // Build filter
    const filter = {};

    // Users see only their tasks; admins see all
    if (req.user.role !== 'admin') {
      filter.owner = req.user._id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.$text = { $search: search };

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Sorting
    const sortOrder = order === 'asc' ? 1 : -1;
    const sort = { [sortBy]: sortOrder };

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('owner', 'name email')
        .populate('assignedTo', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Task.countDocuments(filter),
    ]);

    return ApiResponse.paginated(res, tasks, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      hasNextPage: pageNum < Math.ceil(total / limitNum),
      hasPrevPage: pageNum > 1,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/tasks/:id
 * Protected - Get single task
 */
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('assignedTo', 'name email');

    if (!task) return next(new ApiError('Task not found.', 404));

    // Authorization: user can only view their own tasks
    if (req.user.role !== 'admin' && task.owner._id.toString() !== req.user._id.toString()) {
      return next(new ApiError('You are not authorized to view this task.', 403));
    }

    return ApiResponse.success(res, { task });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/tasks
 * Protected - Create task
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, tags, assignedTo } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      tags,
      owner: req.user._id,
      assignedTo: assignedTo || null,
    });

    await task.populate('owner', 'name email');

    return ApiResponse.created(res, { task }, 'Task created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/tasks/:id
 * Protected - Update task (owner or admin)
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return next(new ApiError('Task not found.', 404));

    // Authorization
    if (req.user.role !== 'admin' && task.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('You are not authorized to update this task.', 403));
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'tags', 'assignedTo'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });

    await task.save();
    await task.populate('owner', 'name email');

    return ApiResponse.success(res, { task }, 'Task updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/tasks/:id
 * Protected - Delete task (owner or admin)
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return next(new ApiError('Task not found.', 404));

    // Authorization
    if (req.user.role !== 'admin' && task.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('You are not authorized to delete this task.', 403));
    }

    await task.deleteOne();

    return ApiResponse.success(res, {}, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/tasks/stats
 * Admin only - Task statistics
 */
const getTaskStats = async (req, res, next) => {
  try {
    const stats = await Task.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgPriority: { $push: '$priority' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const priorityStats = await Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const total = await Task.countDocuments();
    const overdue = await Task.countDocuments({
      dueDate: { $lt: new Date() },
      status: { $ne: 'done' },
    });

    return ApiResponse.success(res, { total, overdue, byStatus: stats, byPriority: priorityStats }, 'Task statistics');
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getTaskStats };
