import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
    {
        // Liên kết User
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },


        // Ảnh đại diện
        avatar: {
            type: String,
            default: null
        },

        // Ảnh bìa
        coverPhoto: {
            type: String,
            default: null
        },


        // Giới thiệu ngắn
        bio: {
            type: String,
            maxlength: 150,
            trim: true
        },


        // Thông tin cá nhân
        about: {

            hometown: {
                type: String,
                trim: true
            },

            currentCity: {
                type: String,
                trim: true
            },

            workplace: {
                type: String,
                trim: true
            },

            education: {
                type: String,
                trim: true
            },

            relationship: {
                type: String,
                enum: [
                    "single",
                    "in_relationship",
                    "married",
                    "complicated",
                    "private"
                ],
                default: "private"
            }

        },


        // Website cá nhân
        website: {
            type: String,
            trim: true
        },


        // Sở thích
        interests: [
            {
                type: String,
                trim: true
            }
        ],


        // Ảnh nổi bật trên profile
        featuredImages: [
            {
                type: String
            }
        ],


        // Quyền riêng tư
        privacy: {

            profileVisibility: {
                type: String,
                enum: [
                    "public",
                    "friends",
                    "private"
                ],
                default: "public"
            },


            showEmail: {
                type: Boolean,
                default: false
            },


            showPhone: {
                type: Boolean,
                default: false
            },


            showBirthday: {
                type: Boolean,
                default: true
            }

        },


        // Thống kê
        stats: {

            followers: {
                type: Number,
                default: 0
            },


            following: {
                type: Number,
                default: 0
            },


            posts: {
                type: Number,
                default: 0
            },


            friends: {
                type: Number,
                default: 0
            }

        },


        // Trạng thái profile
        isPublic: {
            type: Boolean,
            default: true
        }


    },
    {
        timestamps: true
    }
);


export default mongoose.model(
    "Profile",
    profileSchema
);