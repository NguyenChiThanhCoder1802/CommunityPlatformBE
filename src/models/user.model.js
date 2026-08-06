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
        dateOfBirth: {
            type: Date
        },
        email:
        {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        avatar: {
            type: String,
            default: null,
        },
        password:
        {
            type: String,
            required: true,
            minlength: 6,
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