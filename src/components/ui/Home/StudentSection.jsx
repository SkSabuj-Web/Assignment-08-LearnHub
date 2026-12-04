import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
const students = [
    {
        id: "1",
        name: "Rahim Ahmed",
        email: "rahim@example.com",
        course: "Full Stack Development",
        avatar: "RA",
    },
    {
        id: "2",
        name: "Karim Hasan",
        email: "karim@example.com",
        course: "Frontend Development",
        avatar: "KH",
    },
    {
        id: "3",
        name: "Sadia Islam",
        email: "sadia@example.com",
        course: "Python Programming",
        avatar: "SI",
    },
];
export function StudentSection() {
    return (_jsx("section", { className: "bg-gray-50 py-16", children: _jsxs("div", { className: "container mx-auto px-6", children: [_jsxs("div", { className: "mb-10 flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-3xl font-bold", children: "Our Latest Students" }), _jsx("p", { className: "mt-2 text-gray-500", children: "Meet our learning community." })] }), _jsx(Button, { variant: "outline", children: "View All" })] }), _jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3", children: students.map((student) => (_jsx(Card, { children: _jsxs(CardContent, { className: "flex items-center gap-4 p-6", children: [_jsx(Avatar, { className: "h-14 w-14", children: _jsx(AvatarFallback, { className: "bg-purple-100 text-purple-700", children: student.avatar }) }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h3", { className: "font-semibold", children: student.name }), _jsx("p", { className: "truncate text-sm text-gray-500", children: student.email }), _jsx(Badge, { variant: "outline", className: "mt-2", children: student.course })] })] }) }, student.id))) })] }) }));
}
