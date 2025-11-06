import Dashboard from './pages/Dashboard';
import Homework from './pages/Homework';
import Onboarding from './pages/Onboarding';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "Homework": Homework,
    "Onboarding": Onboarding,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};