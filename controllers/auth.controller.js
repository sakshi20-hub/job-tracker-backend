const User = require("../models/User.model");
const generateToken = require("../utils/generateToken");
const wrapAsync=require("../utils/wrapAsync")
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = wrapAsync(async (req, res, next) => {
  
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        token,
      },
    });

});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = wrapAsync(async (req, res, next) => {
  
    const { email, password } = req.body;

    // Find user and explicitly select password (select: false by default)
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        token,
      },
    });
 
});

module.exports = { register, login };
