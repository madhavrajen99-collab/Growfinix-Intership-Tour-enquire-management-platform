export function notFoundHandler(_req, res) {
  return res.status(404).json({ message: "That API route was not found." });
}

export function errorHandler(error, _req, res, _next) {
  if (error?.code === "23505") {
    return res.status(409).json({ message: "An account with that email already exists." });
  }

  if (error?.code === "23514" || error?.code === "22007" || error?.code === "22P02") {
    return res.status(400).json({ message: "Please check the details and try again." });
  }

  const status = Number(error?.status) || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({
    message: status >= 500 ? "Something went wrong. Please try again." : error.message,
  });
}
