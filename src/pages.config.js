import Dashboard from './pages/Dashboard';
import Schedule from './pages/Schedule';
import Homework from './pages/Homework';
import Tests from './pages/Tests';
import Activities from './pages/Activities';
import Leaderboard from './pages/Leaderboard';
import AIAssistant from './pages/AIAssistant';
import Settings from './pages/Settings';
import TeacherDashboard from './pages/TeacherDashboard';
import ManageHomework from './pages/ManageHomework';
import ManageTests from './pages/ManageTests';
import ManageActivities from './pages/ManageActivities';
import ManageSchedule from './pages/ManageSchedule';
import StudentProgress from './pages/StudentProgress';
import Grades from './pages/Grades';
import TechSupport from './pages/TechSupport';
import Onboarding from './pages/Onboarding';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "Schedule": Schedule,
    "Homework": Homework,
    "Tests": Tests,
    "Activities": Activities,
    "Leaderboard": Leaderboard,
    "AIAssistant": AIAssistant,
    "Settings": Settings,
    "TeacherDashboard": TeacherDashboard,
    "ManageHomework": ManageHomework,
    "ManageTests": ManageTests,
    "ManageActivities": ManageActivities,
    "ManageSchedule": ManageSchedule,
    "StudentProgress": StudentProgress,
    "Grades": Grades,
    "TechSupport": TechSupport,
    "Onboarding": Onboarding,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};