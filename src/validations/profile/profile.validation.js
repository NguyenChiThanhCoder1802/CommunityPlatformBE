import Joi from 'joi';

const updateProfileSchema = Joi.object({
    name: Joi.string().max(50).trim(),
    gender: Joi.string().valid('male', 'female', 'other'),
    bio: Joi.string().max(150).trim(),
    website: Joi.string().uri().allow(''),
    interests: Joi.array().items(Joi.string().trim()),
    featuredImages: Joi.array().items(Joi.string().uri()),
    privacy: Joi.object({
        profileVisibility: Joi.string().valid('public', 'friends', 'private'),
        showEmail: Joi.boolean(),
        showPhone: Joi.boolean(),
        showBirthday: Joi.boolean()
    }),
    about: Joi.object({
        hometown: Joi.string().trim(),
        currentCity: Joi.string().trim(),
        workplace: Joi.string().trim(),
        education: Joi.string().trim(),
        relationship: Joi.string().valid('single', 'in_relationship', 'married', 'complicated', 'private')
    }),
    isPublic: Joi.boolean()
});

export const profileValidation = {
    updateProfile: (req, res, next) => {
        const { error } = updateProfileSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return res.status(400).json({ message: error.details.map((item) => item.message) });
        }
        next();
    }
};
    