
const errorMiddleware = (error, req, res, next) => {
  console.error(error);

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation failed",
      details: error.message
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      message: "Invalid record ID"
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      message: "This record already exists"
    });
  }

  res.status(500).json({
    message: "Internal server error"
  });
};

module.exports = errorMiddleware;
