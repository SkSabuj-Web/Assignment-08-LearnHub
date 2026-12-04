import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card, CardContent } from "@/components/ui/card";
import { Users, GraduationCap, BookOpen, UserCheck } from "lucide-react";
const statistics = [
    {
        title: "Total Students",
        value: "2,500+",
        icon: Users,
    },
    {
        title: "Instructors",
        value: "120+",
        icon: GraduationCap,
    },
    {
        title: "Courses",
        value: "85+",
        icon: BookOpen,
    },
    {
        title: "Active Students",
        value: "1,800+",
        icon: UserCheck,
    },
];
export function StatisticsSection() {
    return (_jsx("section", { className: "container mx-auto px-6 py-16", children: _jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-4", children: statistics.map((item) => (_jsx(Card, { children: _jsxs(CardContent, { className: "flex items-center gap-4 p-6", children: [_jsx("div", { className: "rounded-xl bg-indigo-100 p-3 text-indigo-600", children: _jsx(item.icon, { size: 28 }) }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: item.title }), _jsx("h3", { className: "text-2xl font-bold", children: item.value })] })] }) }, item.title))) }) }));
}
