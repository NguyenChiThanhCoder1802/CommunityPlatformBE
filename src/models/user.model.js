import mongoose from "mongoose";
const userSchema = new mongoose.Schema(
    {
        name: 
        {
            type: String,
            required: true,
            trim: true,
        },
        gender: 
        { 
            type: String, 
            enum: ['male', 'female', 'other'] 
        },
        email:
        {
            type:String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        password:
        {
            type: String,
            required: true,
            minlength: 6,
        },
        avatar:
        {
            type: String,
            default: 'https://res.cloudinary.com/dxjv7gq3f/image/upload/v1697060910/Community%20Platform/default-avatar.png',
        },
        role:
        {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
        status:
        {
            type: String,
            enum: ['active', 'blocked'],
            default: 'active',
        },
        isOnline:
        {
            type: Boolean,
            default: false,
        },
        isVerified: 
        {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);
export default mongoose.model("User", userSchema);