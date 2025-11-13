import Dashboard from './pages/Dashboard';
import Homework from './pages/Homework';
import Settings from './pages/Settings';
import TeacherDashboard from './pages/TeacherDashboard';
import Messages from './pages/Messages';
import StudentSchedule from './pages/StudentSchedule';
import EmailVerification from './pages/EmailVerification';
import SchoolSelection from './pages/SchoolSelection';
import TeacherVerificationRequest from './pages/TeacherVerificationRequest';
import PrincipalDashboard from './pages/PrincipalDashboard';
import SuperAdminPanel from './pages/SuperAdminPanel';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "Homework": Homework,
    "Settings": Settings,
    "TeacherDashboard": TeacherDashboard,
    "Messages": Messages,
    "StudentSchedule": StudentSchedule,
    "EmailVerification": EmailVerification,
    "SchoolSelection": SchoolSelection,
    "TeacherVerificationRequest": TeacherVerificationRequest,
    "PrincipalDashboard": PrincipalDashboard,
    "SuperAdminPanel": SuperAdminPanel,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};