import AIAssistant from './pages/AIAssistant';
import AcceptInvite from './pages/AcceptInvite';
import Activities from './pages/Activities';
import Dashboard from './pages/Dashboard';
import Grades from './pages/Grades';
import Home from './pages/Home';
import Homework from './pages/Homework';
import Leaderboard from './pages/Leaderboard';
import ManageActivities from './pages/ManageActivities';
import ManageHomework from './pages/ManageHomework';
import ManageSchedule from './pages/ManageSchedule';
import ManageTests from './pages/ManageTests';
import Messages from './pages/Messages';
import Onboarding from './pages/Onboarding';
import Operator from './pages/Operator';
import OwnerDashboard from './pages/OwnerDashboard';
import PrincipalDashboard from './pages/PrincipalDashboard';
import PrincipalManagement from './pages/PrincipalManagement';
import Schedule from './pages/Schedule';
import Settings from './pages/Settings';
import StudentProgress from './pages/StudentProgress';
import StudentSchedule from './pages/StudentSchedule';
import StudyPartner from './pages/StudyPartner';
import TeacherDashboard from './pages/TeacherDashboard';
import TeacherHomework from './pages/TeacherHomework';
import TechSupport from './pages/TechSupport';
import Tests from './pages/Tests';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AIAssistant": AIAssistant,
    "AcceptInvite": AcceptInvite,
    "Activities": Activities,
    "Dashboard": Dashboard,
    "Grades": Grades,
    "Home": Home,
    "Homework": Homework,
    "Leaderboard": Leaderboard,
    "ManageActivities": ManageActivities,
    "ManageHomework": ManageHomework,
    "ManageSchedule": ManageSchedule,
    "ManageTests": ManageTests,
    "Messages": Messages,
    "Onboarding": Onboarding,
    "Operator": Operator,
    "OwnerDashboard": OwnerDashboard,
    "PrincipalDashboard": PrincipalDashboard,
    "PrincipalManagement": PrincipalManagement,
    "Schedule": Schedule,
    "Settings": Settings,
    "StudentProgress": StudentProgress,
    "StudentSchedule": StudentSchedule,
    "StudyPartner": StudyPartner,
    "TeacherDashboard": TeacherDashboard,
    "TeacherHomework": TeacherHomework,
    "TechSupport": TechSupport,
    "Tests": Tests,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};