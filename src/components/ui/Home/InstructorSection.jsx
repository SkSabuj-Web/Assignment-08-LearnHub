import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
const instructors = [
    {
        id: "1",
        name: "Raju Ahmed",
        email: "raju@example.com",
        expertise: "Full Stack Developer",
        avatar: "RA",
    },
    {
        id: "2",
        name: "Sakib Hasan",
        email: "sakib@example.com",
        expertise: "Frontend Developer",
        avatar: "SH",
    },
    {
        id: "3",
        name: "Nusrat Jahan",
        email: "nusrat@example.com",
        expertise: "Python Developer",
        avatar: "NJ",
    },
];
export function InstructorSection() {
    return (_jsxs("section", { className: "container mx-auto px-6 py-16", children: [_jsxs("div", { className: "mb-10 text-center", children: [_jsx("h2", { className: "text-3xl font-bold", children: "Meet Our Instructors" }), _jsx("p", { className: "mt-2 text-gray-500", children: "Learn from industry experts." })] }), _jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3", children: instructors.map((instructor) => (_jsx(Card, { children: _jsxs(CardContent, { className: "flex flex-col items-center p-8 text-center", children: [_jsx(Avatar, { className: "h-20 w-20", children: _jsx(AvatarFallback, { className: "bg-indigo-100 text-xl text-indigo-700", children: instructor.avatar }) }), _jsx("h3", { className: "mt-4 text-xl font-semibold", children: instructor.name }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: instructor.email }), _jsx(Badge, { className: "mt-4", variant: "secondary", children: instructor.expertise }), _jsx(Button, { variant: "outline", className: "mt-6 w-full", children: "View Profile" })] }) }, instructor.id))) })] }));
}
