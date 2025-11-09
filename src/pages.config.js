import Dashboard from './pages/Dashboard';
import Homework from './pages/Homework';
import Onboarding from './pages/Onboarding';
import Settings from './pages/Settings';
import TeacherDashboard from './pages/TeacherDashboard';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "Homework": Homework,
    "Onboarding": Onboarding,
    "Settings": Settings,
    "TeacherDashboard": TeacherDashboard,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};