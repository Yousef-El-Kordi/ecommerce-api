const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let status = err.status || 'error';
  let message = err.message || 'Something went wrong';

  // خطأ: ObjectId غير صالح
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    status = 'fail';
    message = `Invalid ${err.path}: ${err.value}. Not a valid ID format.`;
  }

  // خطأ: تكرار قيمة فريدة (مثل اسم الفئة)
  if (err.code === 11000) {
    statusCode = 400;
    status = 'fail';
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate value for ${field}. Please use another value.`;
  }

  // خطأ: فشل التحقق من Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    status = 'fail';
    message = Object.values(err.errors).map(e => e.message).join('. ');
  }

  if (process.env.NODE_ENV === 'development') {
    res.status(statusCode).json({
      status,
      error: err,
      message,
      stack: err.stack
    });
  } else {
    if (err.isOperational) {
      res.status(statusCode).json({ status, message });
    } else {
      console.error('ERROR 💥', err);
      res.status(500).json({
        status: 'error',
        message: 'Something went very wrong!'
      });
    }
  }
};

module.exports = errorHandler;