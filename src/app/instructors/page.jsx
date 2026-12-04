import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { Search, Mail, Briefcase, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
export default async function InstructorsPage() {
    const token = await auth.api.getToken({ headers: await headers() });
    console.log(token);
    const res = await fetch("http://localhost:8800/instructor", {
        headers: {
            authorization: `Bearer ${token.token}`,
        },
    });
    const data = await res.json();
    console.log(data);
    return (_jsx("div", { className: "min-h-screen bg-gray-50", children: _jsxs("div", { className: "container mx-auto px-6 py-12", children: [_jsxs("div", { className: "mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold", children: "Our Instructors" }), _jsx("p", { className: "mt-2 text-gray-500", children: "Learn from experienced industry professionals." })] }), _jsx(Button, { children: _jsx(Link, { href: "/instructors/create", children: "+ Add Instructor" }) })] }), _jsx("div", { className: "mb-8", children: _jsxs("div", { className: "relative max-w-md", children: [_jsx(Search, { className: "absolute left-3 top-3 h-4 w-4 text-gray-400" }), _jsx(Input, { placeholder: "Search instructors...", className: "bg-white pl-10" })] }) }), _jsx("div", { className: "mb-6", children: _jsxs(Badge, { variant: "secondary", children: ["Total Instructors: ", data.length] }) }), _jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3", children: data.map((instructor) => (_jsx(Card, { className: "bg-white transition hover:-translate-y-1 hover:shadow-lg", children: _jsxs(CardContent, { className: "p-6", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx(Avatar, { className: "h-16 w-16", children: _jsx(AvatarFallback, { className: "bg-purple-100 text-lg font-semibold text-purple-700", children: instructor.avatar }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold", children: instructor.name }), _jsx(Badge, { variant: "secondary", className: "mt-1", children: "Instructor" })] })] }), _jsxs("p", { className: "mt-5 flex items-center gap-2 text-sm text-gray-500", children: [_jsx(Mail, { size: 15 }), instructor.email] }), _jsxs("div", { className: "mt-5 space-y-3 border-t pt-4", children: [_jsxs("p", { className: "flex items-center gap-2 text-sm text-gray-600", children: [_jsx(Briefcase, { size: 16, className: "text-indigo-600" }), instructor.experience] }), _jsxs("p", { className: "flex items-center gap-2 text-sm text-gray-600", children: [_jsx(Users, { size: 16, className: "text-indigo-600" }), instructor.students, " Students"] })] }), _jsxs("div", { className: "mt-4", children: [_jsx("p", { className: "mb-2 text-xs text-gray-500", children: "EXPERTISE" }), _jsx(Badge, { variant: "outline", children: instructor.expertise })] }), _jsx(Button, { variant: "outline", className: "mt-6 w-full", children: _jsx(Link, { href: `/instructors/${instructor._id}`, children: "View Profile" }) })] }) }, instructor._id))) })] }) }));
}
