
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const asyncHandler = (fn) => {
  if (typeof fn !== "function") throw new TypeError("asyncHandler needs a function. Is the controller exported with the right name?");
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
};


const todo = (label) => async () => {
  throw new HttpError(501, `Not built yet: ${label}`);
};

const notFound = (req, res) => res.status(404).json({ message: `No route ${req.method} ${req.originalUrl}` });


function errorHandler(err, req, res, _next) {
  if (err.status) return res.status(err.status).json({ message: err.message });     // HttpError and body-parser errors
  if (err.code === "23505") return res.status(409).json({ message: "This record already exists." }); // unique violation (generic)
  console.error(err);                                                                // real bug: show it in the terminal only
  return res.status(500).json({ message: "Something went wrong on the server. Please try again." });
}

module.exports = { HttpError, asyncHandler, todo, notFound, errorHandler };
