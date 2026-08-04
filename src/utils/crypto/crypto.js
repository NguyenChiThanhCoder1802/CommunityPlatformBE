import crypto from 'crypto'
import {env} from '../../configs/env.js'
// Khóa AES 256-bit (phải đủ 32 bytes/characters). Bạn nên để giá trị này trong file .env
const ENCRYPTION_KEY = env.CHAT_ENCRYPTION_KEY
const IV_LENGTH = 16 // IV cho AES-256-CBC

export const encryptText = (text) => {
  if (!text) return ''
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv)
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  // Trả về iv + nội dung mã hóa (phân cách bởi dấu hai chấm)
  return `${iv.toString('hex')}:${encrypted}`
}

export const decryptText = (text) => {
  if (!text) return ''
  try {
    const textParts = text.split(':')
    const iv = Buffer.from(textParts.shift(), 'hex')
    const encryptedText = textParts.join(':')
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv)
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8')
    decrypted += decipher.final('utf8')
    return decrypted
  } catch (error) {
    // Nếu tin nhắn cũ chưa mã hóa hoặc lỗi giải mã thì trả về nguyên bản
    return text
  }
}