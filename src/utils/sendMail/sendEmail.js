import transporter from "../../configs/mail.js";
import { env } from "../../configs/env.js";
export const sendOtpEmail = async (email, otp) => {
  await transporter.sendMail({
    from: `"Đội Ngũ Hỗ trợ" <${env.EMAIL_USER}>`,
    to: email,
    subject: "Xác thực người dùng - OTP",
    html: `
      <h3>Mã OTP của bạn</h3>
      <h2>${otp}</h2>
      <p>Mã có hiệu lực trong 5 phút</p>
    `,
  });
};