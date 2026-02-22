const User = require('../models/user.model');
const { ApiResponse, ApiError } = require('../utils/apiResponse');

/**
 * GET /api/v1/users
 * Admin only - Get all users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(filter),
    ]);

    return ApiResponse.paginated(res, users, {
      total, page: pageNum, limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/users/:id
 * Admin only - Get user by ID
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(new ApiError('User not found.', 404));
    return ApiResponse.success(res, { user });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/users/:id/role
 * Admin only - Update user role
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return next(new ApiError('Invalid role. Must be user or admin.', 400));
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );

    if (!user) return next(new ApiError('User not found.', 404));

    return ApiResponse.success(res, { user }, 'User role updated');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/users/:id/toggle-active
 * Admin only - Activate/deactivate user
 */
const toggleUserActive = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(new ApiError('User not found.', 404));

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    return ApiResponse.success(res, { user }, `User ${user.isActive ? 'activated' : 'deactivated'} successfully`);
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/users/me
 * Protected - Update own profile
 */
const updateMe = async (req, res, next) => {
  try {
    // Prevent password update through this route
    if (req.body.password || req.body.role) {
      return next(new ApiError('This route is not for password or role updates.', 400));
    }

    const allowed = ['name'];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f]) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    return ApiResponse.success(res, { user }, 'Profile updated');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/users/:id
 * Admin only - Delete user
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return next(new ApiError('User not found.', 404));
    return ApiResponse.success(res, {}, 'User deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, updateUserRole, toggleUserActive, updateMe, deleteUser };
