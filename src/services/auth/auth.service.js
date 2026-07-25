import bcrypt from 'bcryptjs'
import User from '../../models/user.model.js'
import otpCache from '../../utils/otp/otp.js'
import { generateOtp } from '../../utils/otp/generateOtp.js'
import { sendOtpEmail } from '../../utils/sendMail/sendEmail.js'
import { signAccessToken, signRefreshToken } from '../../utils/auth/jwt.js'
import { StatusCodes } from 'http-status-codes'
import ApiError from '../../utils/apiError/apiError.js'

const normalizeEmail = (email) => email.toLowerCase().trim()
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const registerService = async ({ name, email, password, gender, confirmpassword }) => {

  if (!name || !email || !password || !gender || !confirmpassword)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Thiếu thông tin đăng ký')

  const emailNormalized = normalizeEmail(email)
    if (!emailRegex.test(emailNormalized))
    throw new ApiError(
        StatusCodes.BAD_REQUEST,
        "Email không hợp lệ"
    )
  if (otpCache.get(`otp_${emailNormalized}`))
    throw new ApiError(
      StatusCodes.TOO_MANY_REQUESTS,
      'Vui lòng chờ OTP cũ hết hạn'
    )
    if (password !== confirmpassword)
    throw new ApiError(
        StatusCodes.BAD_REQUEST,
        "Mật khẩu xác nhận không khớp"
    )
  const existed = await User.findOne({ email: emailNormalized })
  if (existed)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Email đã tồn tại')

  const hashedPassword = await bcrypt.hash(password, 10)

  otpCache.set(`register_${emailNormalized}`, {
    name,
    email: emailNormalized,
    password: hashedPassword,
    gender
  })

  const otp = generateOtp()
  const hashedOtp = await bcrypt.hash(otp, 10)
  otpCache.set(`otp_${emailNormalized}`, hashedOtp)

  await sendOtpEmail(emailNormalized, otp)
}


const verifyOtpService = async ({ email, otp }) => {
  if (!email || !otp)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Thiếu email hoặc OTP')

  const emailNormalized = normalizeEmail(email)
  const cachedOtp = otpCache.get(`otp_${emailNormalized}`)

  if (!cachedOtp)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'OTP đã hết hạn')

  const isValid = await bcrypt.compare(otp, cachedOtp)
  if (!isValid)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'OTP không đúng')

 const registerData = otpCache.get(`register_${emailNormalized}`)
  if (!registerData)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Dữ liệu đăng ký không tồn tại')
  
  const user = await User.create({
    name: registerData.name,
    email: registerData.email,
    gender: registerData.gender,
    password: registerData.password,
    isVerified: true,
  })

  otpCache.del(`otp_${emailNormalized}`)
  otpCache.del(`register_${emailNormalized}`)

  return user
}

const loginService = async ({ email, password }) => {
  if (!email || !password)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Thiếu email hoặc mật khẩu')

  const emailNormalized = normalizeEmail(email)
  const user = await User.findOne({ email: emailNormalized })

  if (!user)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Sai email hoặc mật khẩu')

  if (!user.isVerified)
    throw new ApiError(StatusCodes.FORBIDDEN, 'Chưa xác thực email')
  if (user.status === "blocked") {
    throw new ApiError(
        StatusCodes.FORBIDDEN,
        "Tài khoản đã bị khóa"
    )
}
  const match = await bcrypt.compare(password, user.password)
  if (!match)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Sai email hoặc mật khẩu')
  user.isOnline = true
  await user.save()

  const payload = {
    id: user._id,
    role: user.role
  }

  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  }
}

const logoutService = async (userId) => {
  const user = await User.findById(userId)
  if (!user) throw new ApiError(StatusCodes.NOT_FOUND, 'User không tồn tại')
  user.isOnline = false
  await user.save()
}

const forgotPasswordService = async (email) => {
  if (!email)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Thiếu email')

  const emailNormalized = normalizeEmail(email)
  const user = await User.findOne({ email: emailNormalized })

  if (!user)
    throw new ApiError(StatusCodes.NOT_FOUND, 'Email không tồn tại')

  if (otpCache.get(`reset_${emailNormalized}`))
    throw new ApiError(
      StatusCodes.TOO_MANY_REQUESTS,
      'Vui lòng chờ OTP cũ hết hạn'
    )

  const otp = generateOtp()
  const hashedOtp = await bcrypt.hash(otp, 10)
  otpCache.set(`reset_${emailNormalized}`, hashedOtp)

  await sendOtpEmail(emailNormalized, otp)
}

const resetPasswordService = async ({ email, otp, newPassword }) => {
  if (!email || !otp || !newPassword)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Thiếu thông tin')

  const emailNormalized = normalizeEmail(email)
  const cachedOtp = otpCache.get(`reset_${emailNormalized}`)

  if (!cachedOtp)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'OTP đã hết hạn')

  const isValid = await bcrypt.compare(otp, cachedOtp)
  if (!isValid)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'OTP không hợp lệ')

  const hashedPassword = await bcrypt.hash(newPassword, 10)

  await User.findOneAndUpdate(
    { email: emailNormalized },
    { password: hashedPassword }
  )

  otpCache.del(`reset_${emailNormalized}`)
}

const getAllUsersService = async () => {
  const users = await User.find().select('-password')
  return users
}
const getMeAccount = async (userId) => {
  const user = await User.findById(userId, {
    password: 0,
    __v: 0
  })

  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'User không tồn tại')
  }

  return user
}
export const authService = {
  registerService,
  verifyOtpService,
  loginService,
  forgotPasswordService,
  resetPasswordService,
  getAllUsersService,
  getMeAccount
  , logoutService
}
