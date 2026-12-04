"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
export default function AddInstructorPage() {
    const handleInstructor = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const instructor = Object.fromEntries(formData.entries());
        const result = await fetch("http://localhost:8800/instructor", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(instructor),
        });
        console.log(result);
    };
    return (_jsx("div", { className: "min-h-screen bg-gray-50 px-4 py-10", children: _jsxs("div", { className: "mx-auto max-w-3xl", children: [_jsx(Button, { variant: "ghost", className: "mb-6", children: _jsxs(Link, { href: "/instructors", children: [_jsx(ArrowLeft, { className: "mr-2 h-4 w-4" }), "Back to Instructors"] }) }), _jsxs(Card, { children: [_jsxs(CardHeader, { children: [_jsx("div", { className: "mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600", children: _jsx(UserPlus, { size: 25 }) }), _jsx(CardTitle, { className: "text-2xl", children: "Add New Instructor" }), _jsx(CardDescription, { children: "Fill in the information below to add a new instructor." })] }), _jsx(CardContent, { children: _jsxs("form", { className: "space-y-6", onSubmit: handleInstructor, children: [_jsxs("div", { className: "grid gap-5 sm:grid-cols-2", children: [_jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "name", children: "Full Name" }), _jsx(Input, { name: "name", id: "name", placeholder: "Enter instructor name" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "email", children: "Email Address" }), _jsx(Input, { name: "email", id: "email", type: "email", placeholder: "example@email.com" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "phone", children: "Phone Number" }), _jsx(Input, { name: "phone", id: "phone", placeholder: "+880 1XXXXXXXXX" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "expertise", children: "Expertise" }), _jsx(Input, { name: "expertise", id: "expertise", placeholder: "e.g. Full Stack Development" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "experience", children: "Experience" }), _jsx(Input, { name: "experience", id: "experience", placeholder: "e.g. 5 Years" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "designation", children: "Designation" }), _jsx(Input, { name: "designation", id: "designation", placeholder: "e.g. Senior Instructor" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "students", children: "Students" }), _jsx(Input, { id: "students", name: "students", placeholder: "200" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "bio", children: "About Instructor" }), _jsx(Textarea, { name: "bio", id: "bio", placeholder: "Write something about the instructor...", rows: 4 })] }), _jsxs("div", { className: "flex justify-end gap-3 border-t pt-5", children: [_jsx(Button, { variant: "outline", children: _jsx(Link, { href: "/instructors", children: "Cancel" }) }), _jsxs(Button, { type: "submit", children: [_jsx(UserPlus, { className: "mr-2 h-4 w-4" }), "Add Instructor"] })] })] }) })] })] }) }));
}
