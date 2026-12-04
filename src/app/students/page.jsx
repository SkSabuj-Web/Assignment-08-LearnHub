import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { Search, GraduationCap, Mail, BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
const students = [
    {
        id: "1",
        name: "Rahim Ahmed",
        email: "rahim@example.com",
        course: "Full Stack Development",
        batch: "Batch 12",
        status: "Active",
        avatar: "RA",
    },
    {
        id: "2",
        name: "Karim Hasan",
        email: "karim@example.com",
        course: "Frontend Development",
        batch: "Batch 10",
        status: "Active",
        avatar: "KH",
    },
    {
        id: "3",
        name: "Sadia Islam",
        email: "sadia@example.com",
        course: "Python Programming",
        batch: "Batch 15",
        status: "Active",
        avatar: "SI",
    },
    {
        id: "4",
        name: "Nusrat Jahan",
        email: "nusrat@example.com",
        course: "Full Stack Development",
        batch: "Batch 11",
        status: "Inactive",
        avatar: "NJ",
    },
    {
        id: "5",
        name: "Tanvir Hasan",
        email: "tanvir@example.com",
        course: "Frontend Development",
        batch: "Batch 14",
        status: "Active",
        avatar: "TH",
    },
    {
        id: "6",
        name: "Mim Akter",
        email: "mim@example.com",
        course: "Python Programming",
        batch: "Batch 13",
        status: "Active",
        avatar: "MA",
    },
];
export default function StudentsPage() {
    return (_jsx("div", { className: "min-h-screen bg-gray-50", children: _jsxs("div", { className: "container mx-auto px-6 py-12", children: [_jsxs("div", { className: "mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold", children: "Our Students" }), _jsx("p", { className: "mt-2 text-gray-500", children: "Meet our growing learning community." })] }), _jsx(Button, { children: _jsx(Link, { href: "/students/create", children: "+ Add Student" }) })] }), _jsx("div", { className: "mb-8 flex gap-3", children: _jsxs("div", { className: "relative max-w-md flex-1", children: [_jsx(Search, { className: "absolute left-3 top-3 h-4 w-4 text-gray-400" }), _jsx(Input, { placeholder: "Search students...", className: "bg-white pl-10" })] }) }), _jsx("div", { className: "mb-6", children: _jsxs(Badge, { variant: "secondary", children: ["Total Students: ", students.length] }) }), _jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3", children: students.map((student) => (_jsx(Card, { className: "bg-white transition hover:-translate-y-1 hover:shadow-lg", children: _jsxs(CardContent, { className: "p-6", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsx(Avatar, { className: "h-14 w-14", children: _jsx(AvatarFallback, { className: "bg-indigo-100 text-lg font-semibold text-indigo-700", children: student.avatar }) }), _jsx(Badge, { variant: student.status === "Active" ? "default" : "secondary", children: student.status })] }), _jsx("h3", { className: "mt-5 text-xl font-semibold", children: student.name }), _jsxs("p", { className: "mt-1 flex items-center gap-2 text-sm text-gray-500", children: [_jsx(Mail, { size: 15 }), student.email] }), _jsxs("div", { className: "mt-5 space-y-3 border-t pt-4", children: [_jsxs("p", { className: "flex items-center gap-2 text-sm text-gray-600", children: [_jsx(BookOpen, { size: 16, className: "text-indigo-600" }), student.course] }), _jsxs("p", { className: "flex items-center gap-2 text-sm text-gray-600", children: [_jsx(GraduationCap, { size: 16, className: "text-indigo-600" }), student.batch] })] }), _jsx(Button, { variant: "outline", className: "mt-6 w-full", children: _jsx(Link, { href: `/students/${student.id}`, children: "View Details" }) })] }) }, student.id))) })] }) }));
}
