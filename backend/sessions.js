import { randomBytes } from 'node:crypto';

const sessionCookie = 'linux_web_app_session';
const sessionDuration = 8 * 60 * 60 * 1000;
const sessions = new Map();

function readToken(req) {
    const prefix = sessionCookie + '=';
    return req.headers.cookie?.split(';')
        .map(cookie => cookie.trim())
        .find(cookie => cookie.startsWith(prefix))
        ?.slice(prefix.length);
}

function cookieOptions(req) {
    return {
        httpOnly: true,
        sameSite: 'strict',
        secure: req.secure || process.env.NODE_ENV === 'production',
        path: '/'
    };
}

export function startSession(req, res, userId) {
    sessions.delete(readToken(req));
    const token = randomBytes(32).toString('base64url');
    sessions.set(token, { userId, expiresAt: Date.now() + sessionDuration });
    res.cookie(sessionCookie, token, { ...cookieOptions(req), maxAge: sessionDuration });
}

export function endSession(req, res) {
    sessions.delete(readToken(req));
    res.clearCookie(sessionCookie, cookieOptions(req));
}

export function getSessionUserId(req) {
    const token = readToken(req);
    const session = sessions.get(token);
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
        sessions.delete(token);
        return null;
    }
    return session.userId;
}

setInterval(() => {
    const now = Date.now();
    for (const [token, session] of sessions) {
        if (session.expiresAt <= now) sessions.delete(token);
    }
}, 60_000).unref();
