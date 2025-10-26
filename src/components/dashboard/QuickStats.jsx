import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, FileText, Trophy, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";

import UpcomingHomework from "./UpcomingHomework";
import UpcomingTests from "./UpcomingTests";
import ActivitiesProgress from "./ActivitiesProgress";

const ExpandableStatCard = ({ icon: Icon, label, value, color, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left"
      >
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm text-gray-600 mb-2 font-medium">{label}</p>
              <p className="text-4xl font-bold text-gray-900 mb-2">{value}</p>
            </div>
            <div className="flex items-center gap-3">
              <div 
                className="p-4 rounded-2xl transition-all duration-300"
                style={{ backgroundColor: `${color}15` }}
              >
                <Icon className="w-7 h-7" style={{ color }} />
              </div>
              <motion.div
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <ChevronDown className="w-6 h-6 text-gray-400" />
              </motion.div>
            </div>
          </div>
        </CardContent>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
          >
            <div className="px-6 pb-6 border-t border-gray-100">
              <div className="pt-4">
                {children}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

export default function QuickStats({ homework, tests, attempts }) {
  const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#4F46E5';
  const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FF6B6B';
  const successColor = getComputedStyle(document.documentElement).getPropertyValue('--success').trim() || '#10B981';

  return (
    <div className="grid grid-cols-1 gap-6">
      <ExpandableStatCard
        icon={BookOpen}
        label="Pending Homework"
        value={homework?.length || 0}
        color={primaryColor}
        defaultOpen={homework?.length > 0}
      >
        <UpcomingHomework homework={homework?.slice(0, 5)} />
      </ExpandableStatCard>

      <ExpandableStatCard
        icon={FileText}
        label="Upcoming Tests"
        value={tests?.length || 0}
        color={accentColor}
      >
        <UpcomingTests tests={tests?.slice(0, 4)} />
      </ExpandableStatCard>

      <ExpandableStatCard
        icon={Trophy}
        label="Activities Completed"
        value={attempts?.length || 0}
        color={successColor}
      >
        <ActivitiesProgress attempts={attempts} />
      </ExpandableStatCard>
    </div>
  );
}