export default function validateId(req, res, next) {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID must be a positive integer'
    });
  }

  req.bookingId = id;
  next();
}