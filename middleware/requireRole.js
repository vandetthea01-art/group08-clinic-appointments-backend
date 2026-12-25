
const { HttpError } = require("./errorHandler");

module.exports = (...roles) => (req, res, next) =>
  req.user && roles.includes(req.user.role)
    ? next()
    : next(new HttpError(403, "You do not have permission to do this."));
