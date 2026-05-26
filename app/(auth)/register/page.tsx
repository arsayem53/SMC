"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useRegisterMutation } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", phone: "", password: "", role: "farmer" });
  const [register, { isLoading, error: registerError }] = useRegisterMutation();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await register(form).unwrap();
      router.push("/login");
    } catch (err: unknown) {
      // Error is already handled by RTK Query
      console.error('Registration failed:', err);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
          <p className="text-gray-600 mt-2">Join the SMC platform</p>
        </div>
        
        <form onSubmit={onSubmit} className="space-y-4">
          <Input 
            label="Username" 
            value={form.username} 
            onChange={(e) => setForm({ ...form, username: e.target.value })} 
            required 
          />
          <Input 
            label="Email" 
            type="email" 
            value={form.email} 
            onChange={(e) => setForm({ ...form, email: e.target.value })} 
            required 
          />
          <Input 
            label="Phone" 
            value={form.phone} 
            onChange={(e) => setForm({ ...form, phone: e.target.value })} 
            required 
          />
          <Input 
            label="Password" 
            type="password" 
            value={form.password} 
            onChange={(e) => setForm({ ...form, password: e.target.value })} 
            required 
          />
          
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-700 font-medium">Role</label>
            <select 
              className="h-10 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
              value={form.role} 
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="admin">Admin</option>
              <option value="farmer">Farmer</option>
              <option value="reseller">Reseller</option>
              <option value="customer">Customer</option>
              <option value="transporter">Transporter</option>
            </select>
          </div>
          
          {registerError && 'data' in registerError ? <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{(registerError.data as any)?.error || 'Registration failed'}</p> : null}
          
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Creating..." : "Register"}
          </Button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Have an account?{" "}
            <Link href="/login" className="text-blue-600 hover:text-blue-700 font-medium">
              Sign in here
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