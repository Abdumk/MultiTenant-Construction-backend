module.exports = (err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  if (err.name === "ValidationError") {
    return res.status(400).json({ msg: err.message });
  }
  res.status(500).json({ msg: err.message || "Server error" });
};