import { StatusCodes } from 'http-status-codes';

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  const statusCode = err.statusCode || err.status || StatusCodes.BAD_REQUEST;

  res.status(statusCode).json({
    message: err.message || 'Có lỗi xảy ra'
  });
};
