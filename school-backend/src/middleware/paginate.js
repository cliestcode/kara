// src/middleware/paginate.js
const paginate = (req, res, next) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  req.pagination = { page, limit, skip };

  // Search
  req.searchQuery = req.query.search || "";

  // Sort
  const sortField = req.query.sortBy || "createdAt";
  const sortOrder = req.query.order === "asc" ? "asc" : "desc";
  req.sortOptions = { [sortField]: sortOrder };

  // Helper to build paginated response
  res.paginate = (data, total) => {
    res.json({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  };

  next();
};

module.exports = paginate;
