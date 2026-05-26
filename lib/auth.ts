import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

export async function hashPassword(plain: string): Promise<string> {
	const salt = await bcrypt.genSalt(10);
	return bcrypt.hash(plain, salt);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
	return bcrypt.compare(plain, hash);
}

export function signToken(payload: Record<string, unknown>, expiresIn = '7d'): string {
	return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export function verifyToken<T = unknown>(token: string): T | null {
	try {
		return jwt.verify(token, JWT_SECRET) as T;
	} catch {
		return null;
	}
}

export function generateOtp(length = 6): { code: string; expiresAt: Date } {
	const code = Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
	const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
	return { code, expiresAt };
} 