import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { headers } from 'next/headers';

export type AuthUser = { id: number; role: 'admin'|'farmer'|'reseller'|'customer'|'transporter'; username: string };

export async function getAuthUser(): Promise<AuthUser | null> {
	const jar = await cookies();
	const token = jar.get('smc_token')?.value;
	if (!token) return null;
	return verifyToken<AuthUser>(token);
}

export async function requireRole(roles: AuthUser['role'][]): Promise<AuthUser | null> {
	const user = await getAuthUser();
	if (!user) return null;
	if (!roles.includes(user.role)) return null;
	return user;
}

// Central utility for server-side API calls
export async function serverFetch(endpoint: string, options: RequestInit = {}) {
	const headersList = await headers();
	const host = headersList.get("host") || "localhost:3000";
	const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
	const baseUrl = `${protocol}://${host}`;
	
	return fetch(`${baseUrl}${endpoint}`, {
		...options,
		cache: options.cache || "no-store",
	});
} 