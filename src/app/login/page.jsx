"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { redirect } from "next/navigation";
export default function LoginPage() {
    // const token = await authClient.token();
    // console.log(token);
    const handleEmailLogin = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const user = Object.fromEntries(formData.entries());
        const { data, error } = await authClient.signIn.email({
            ...user,
        });
        if (data) {
            redirect("/");
        }
        if (error) {
            console.log(error);
        }
    };
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10", children: _jsxs(Card, { className: "w-full max-w-md shadow-lg", children: [_jsxs(CardHeader, { className: "text-center", children: [_jsx("div", { className: "mx-auto mb-3 rounded-xl bg-indigo-600 p-3 text-white", children: _jsx(GraduationCap, { size: 30 }) }), _jsx(CardTitle, { className: "text-2xl font-bold", children: "Welcome Back!" }), _jsx(CardDescription, { children: "Login to continue your learning journey." })] }), _jsxs(CardContent, { children: [_jsxs("form", { className: "space-y-5", onSubmit: handleEmailLogin, children: [_jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "email", children: "Email Address" }), _jsx(Input, { name: "email", id: "email", type: "email", placeholder: "example@email.com" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "password", children: "Password" }), _jsx(Input, { name: "password", id: "password", type: "password", placeholder: "Enter your password" })] }), _jsx("div", { className: "flex justify-end", children: _jsx(Link, { href: "/forgot-password", className: "text-sm text-indigo-600 hover:underline", children: "Forgot Password?" }) }), _jsx(Button, { className: "w-full", type: "submit", children: "Login" })] }), _jsxs("div", { className: "mt-6 text-center text-sm text-gray-500", children: ["Don't have an account?", " ", _jsx(Link, { href: "/register", className: "font-semibold text-indigo-600 hover:underline", children: "Register" })] })] })] }) }));
}
