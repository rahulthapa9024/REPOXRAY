import { verifyToken } from '@clerk/backend';

function getBearerToken(req) {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
        return null;
    }

    return authorization.slice('Bearer '.length);
}

export async function getAuthUserId(req) {
    const token = getBearerToken(req);

    if (!token || !process.env.CLERK_SECRET_KEY) {
        return null;
    }

    try {
        const payload = await verifyToken(token, {
            secretKey: process.env.CLERK_SECRET_KEY
        });

        return payload.sub || null;
    } catch {
        return null;
    }
}

export async function requireAuth(req, res, next) {
    const userId = await getAuthUserId(req);

    if (!userId) {
        return res.status(401).json({
            success: false,
            authenticated: false,
            error: 'Authentication required.'
        });
    }

    req.auth = { userId };
    next();
}
