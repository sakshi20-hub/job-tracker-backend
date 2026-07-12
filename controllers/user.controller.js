const User = require("../models/User.model");
const wrapAsync=require("../utils/wrapAsync")
// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = wrapAsync(async (req, res, next) => {
  
    // req.user is set by auth middleware
    const user = await User.findById(req.user._id);

    res.status(200).json({
      success: true,
      data: user,
    });
  
});

// @desc    Update current user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = wrapAsync(async (req, res, next) => {
  
    // Only allow these fields to be updated
    const { name, phone, college, bio } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, college, bio },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  
});

module.exports = { getProfile, updateProfile };
