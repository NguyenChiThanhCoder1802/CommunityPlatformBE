import { authService } from '../../services/auth/auth.service.js'
import { StatusCodes } from 'http-status-codes'

const register = async (req, res, next) => {
  try {
    await authService.registerService(req.body)
    res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Đã gửi OTP về email'
    })
    console.log(req.body)
  } catch (err) {
    next(err)
  }
}

const verifyOtp = async (req, res, next) => {
  try {
    await authService.verifyOtpService(req.body)
    res.json({ message: 'Xác thực thành công' })
  } catch (err) {
    next(err)
  }
}

const login = async (req, res, next) => {
  try {
    const data = await authService.loginService(req.body)
    res.status(StatusCodes.OK).json({
      message: 'Đăng nhập thành công',
      data
    })
  } catch (err) {
    next(err)
  }
}





const forgotPassword = async (req, res, next) => {
  try {
    await authService.forgotPasswordService(req.body.email)
    res.json({ message: 'Đã gửi OTP đặt lại mật khẩu' })
  } catch (err) {
    next(err)
  }
}

const resetPassword = async (req, res, next) => {
  try {
    await authService.resetPasswordService(req.body)
    res.json({ message: 'Đổi mật khẩu thành công' })
  } catch (err) {
    next(err)
  }
}




export const AuthController = {
  register,
  login,

  forgotPassword,
  resetPassword,
  verifyOtp
}
