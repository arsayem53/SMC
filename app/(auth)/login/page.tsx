"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useLoginMutation } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [login, { isLoading, error: loginError }] = useLoginMutation();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const result = await login({ identifier, password }).unwrap();
      const role = result.user?.role as string | undefined;
      if (!role) throw new Error("Invalid response");
      const map: Record<string, string> = {
        admin: "/admin",
        farmer: "/farmer",
        reseller: "/reseller",
        customer: "/customer",
        transporter: "/transporter",
      };
      router.push(map[role] || "/");
    } catch (err: unknown) {
      // Error is already handled by RTK Query
      console.error('Login failed:', err);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-600 mt-2">Sign in to your SMC account</p>
        </div>
        
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Email or Username"
            placeholder="admin@example.com"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {loginError && 'data' in loginError ? <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{(loginError.data as any)?.error || 'Login failed'}</p> : null}
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            No account?{" "}
            <Link href="/register" className="text-blue-600 hover:text-blue-700 font-medium">
              Register here
            </Link>
          </p>
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700 mt-2 inline-block">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
} 