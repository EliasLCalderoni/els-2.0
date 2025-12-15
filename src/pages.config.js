import Dashboard from './pages/Dashboard';
import Homework from './pages/Homework';
import Settings from './pages/Settings';
import TeacherDashboard from './pages/TeacherDashboard';
import Messages from './pages/Messages';
import StudentSchedule from './pages/StudentSchedule';
import OwnerDashboard from './pages/OwnerDashboard';
import PrincipalManagement from './pages/PrincipalManagement';
import AcceptInvite from './pages/AcceptInvite';
import PrincipalDashboard from './pages/PrincipalDashboard';
import Home from './pages/Home';
import TeacherHomework from './pages/TeacherHomework';
import StudyPartner from './pages/StudyPartner';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "Homework": Homework,
    "Settings": Settings,
    "TeacherDashboard": TeacherDashboard,
    "Messages": Messages,
    "StudentSchedule": StudentSchedule,
    "OwnerDashboard": OwnerDashboard,
    "PrincipalManagement": PrincipalManagement,
    "AcceptInvite": AcceptInvite,
    "PrincipalDashboard": PrincipalDashboard,
    "Home": Home,
    "TeacherHomework": TeacherHomework,
    "StudyPartner": StudyPartner,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};