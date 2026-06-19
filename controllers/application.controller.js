const Application = require("../models/Application.model");

// @desc    Get all applications (with search, filter, sort, pagination)
// @route   GET /api/applications
// @access  Private
const getApplications = async (req, res, next) => {
  try {
    const {
      search,
      status,
      jobType,
      sort = "newest",
      page = 1,
      limit = 10,
    } = req.query;

    // Base filter: only the logged-in user's applications
    const filter = { userId: req.user._id };

    // Status filter
    if (status && status !== "All") {
      filter.status = status;
    }

    // Job type filter
    if (jobType && jobType !== "All") {
      filter.jobType = jobType;
    }

    // Search by company name or position (case-insensitive)
    if (search) {
      filter.$or = [
        { companyName: { $regex: search, $options: "i" } },
        { jobPosition: { $regex: search, $options: "i" } },
      ];
    }

    // Sort
    const sortOption = sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [applications, total] = await Promise.all([
      Application.find(filter).sort(sortOption).skip(skip).limit(limitNum),
      Application.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: applications,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application
// @route   GET /api/applications/:id
// @access  Private
const getApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id, // Ensure user owns this application
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new application
// @route   POST /api/applications
// @access  Private
const createApplication = async (req, res, next) => {
  try {
    const {
      companyName,
      jobPosition,
      location,
      jobType,
      status,
      appliedDate,
      interviewDate,
      notes,
    } = req.body;

    const application = await Application.create({
      userId: req.user._id,
      companyName,
      jobPosition,
      location,
      jobType,
      status,
      appliedDate,
      interviewDate: interviewDate || null,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Application added successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an application
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id }, // Ownership check
      req.body,
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application updated successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an application
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id, // Ownership check
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/applications/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Run all aggregations in parallel for performance
    const [statusCounts, upcomingInterviews, monthlyStats] = await Promise.all([
      // Count by status
      Application.aggregate([
        { $match: { userId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),

      // Upcoming interviews (interview date in the future)
      Application.find({
        userId,
        status: "Interview",
        interviewDate: { $gte: now },
      })
        .sort({ interviewDate: 1 })
        .limit(5)
        .select("companyName jobPosition interviewDate location"),

      // Monthly applications for the last 6 months
      Application.aggregate([
        {
          $match: {
            userId,
            createdAt: {
              $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1),
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    // Convert status array to object: { Applied: 5, Interview: 2, ... }
    const byStatus = statusCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const total = Object.values(byStatus).reduce((a, b) => a + b, 0);

    // Format monthly data for chart
    const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const monthly = monthlyStats.map((item) => ({
      month: monthNames[item._id.month - 1],
      year: item._id.year,
      count: item.count,
    }));

    res.status(200).json({
      success: true,
      data: {
        total,
        byStatus: {
          Applied: byStatus.Applied || 0,
          OA: byStatus.OA || 0,
          Interview: byStatus.Interview || 0,
          Rejected: byStatus.Rejected || 0,
          Accepted: byStatus.Accepted || 0,
        },
        upcomingInterviews,
        monthly,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
  getStats,
};
