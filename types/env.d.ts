declare module 'bcryptjs' {
	const bcrypt: any;
	export default bcrypt;
}

declare module 'jsonwebtoken' {
	export type SignOptions = { expiresIn?: string | number };
	export function sign(payload: any, secret: string, options?: SignOptions): string;
	export function verify(token: string, secret: string): any;
} 