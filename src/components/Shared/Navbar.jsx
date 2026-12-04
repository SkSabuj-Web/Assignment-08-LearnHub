"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, GraduationCap } from "lucide-react";
import { authClient } from "@/lib/auth-client";
const navLinks = [
    { name: "Home", href: "/" },
    { name: "Instructors", href: "/instructors" },
    { name: "Students", href: "/students" },
    { name: "Courses", href: "/courses" },
];
export default function Navbar() {
    const { data: session } = authClient.useSession();
    const handleSignout = () => {
        authClient.signOut();
    };
    console.log(session);
    return (_jsx("header", { className: "sticky top-0 z-50 border-b bg-white/90 backdrop-blur", children: _jsxs("nav", { className: "container mx-auto flex h-20 items-center justify-between px-6", children: [_jsx(Button, { onClick: handleSignout, children: "Signout a" }), _jsxs(Link, { href: "/", className: "flex items-center gap-2", children: [_jsx("div", { className: "rounded-lg bg-indigo-600 p-2 text-white", children: _jsx(GraduationCap, { size: 25 }) }), _jsxs("span", { className: "text-2xl font-bold text-gray-900", children: ["Learn", _jsx("span", { className: "text-indigo-600", children: "Hub" })] })] }), _jsx("div", { className: "hidden items-center gap-8 md:flex", children: navLinks.map((link) => (_jsx(Link, { href: link.href, className: "text-sm font-medium text-gray-600 transition hover:text-indigo-600", children: link.name }, link.name))) }), _jsxs("div", { className: "hidden items-center gap-3 md:flex", children: [_jsx(Button, { variant: "ghost", children: _jsx(Link, { href: "/login", children: "Login" }) }), _jsx(Button, { className: "bg-indigo-600 hover:bg-indigo-700", children: _jsx(Link, { href: "/register", children: "Get Started" }) })] }), _jsx("div", { className: "md:hidden", children: _jsxs(Sheet, { children: [_jsx(SheetTrigger, { render: _jsx(Button, { variant: "ghost", size: "icon", children: _jsx(Menu, { size: 24 }) }) }), _jsx(SheetContent, { side: "right", className: "w-70", children: _jsxs("div", { className: "mt-10 flex flex-col gap-6", children: [navLinks.map((link) => (_jsx(Link, { href: link.href, className: "text-base font-medium text-gray-700 hover:text-indigo-600", children: link.name }, link.name))), _jsxs("div", { className: "flex flex-col gap-3 border-t pt-5", children: [_jsx(Button, { variant: "outline", children: _jsx(Link, { href: "/login", children: "Login" }) }), _jsx(Button, { children: _jsx(Link, { href: "/register", children: "Get Started" }) })] })] }) })] }) })] }) }));
}
