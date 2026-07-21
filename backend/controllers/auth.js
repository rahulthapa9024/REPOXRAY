import User from '../models/User.js';
import { getAuthUserId } from '../middleware/auth.js';

export async function syncUser(req, res, next) {
    try {
        const { userId } = req.auth;
        const { email, firstName, lastName, imageUrl } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'email is required.'
            });
        }

        const user = await User.findOneAndUpdate(
            { clerkId: userId },
            {
                clerkId: userId,
                email,
                firstName: firstName || '',
                lastName: lastName || '',
                imageUrl: imageUrl || ''
            },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );

        return res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        next(error);
    }
}

export async function checkAuth(req, res, next) {
    try {
        const userId = await getAuthUserId(req);

        return res.json({
            success: true,
            authenticated: Boolean(userId),
            userId
        });
    } catch (error) {
        next(error);
    }
}
