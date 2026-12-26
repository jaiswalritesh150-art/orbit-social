export const notFound = (req, res) => res.status(404).json({ message: 'Route not found' });
export function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message;
  if (err.name === 'ValidationError') status = 400;
  if (err.name === 'MulterError') { status = 400; message = 'Upload one image of 5 MB or less'; }
  if (err.code === 11000) { status = 409; message = 'That email is already registered'; }
  if (status >= 500) { console.error(err); message = 'Something went wrong. Try again.'; }
  res.status(status).json({ message });
}
