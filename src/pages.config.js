import Dashboard from './pages/Dashboard';
import Homework from './pages/Homework';
import Onboarding from './pages/Onboarding';
import Settings from './pages/Settings';
import Operator from './pages/Operator';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "Homework": Homework,
    "Onboarding": Onboarding,
    "Settings": Settings,
    "Operator": Operator,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};