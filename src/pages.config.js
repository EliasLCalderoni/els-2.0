import Dashboard from './pages/Dashboard';
import Schedule from './pages/Schedule';
import Homework from './pages/Homework';
import Tests from './pages/Tests';
import Activities from './pages/Activities';
import Leaderboard from './pages/Leaderboard';
import AIAssistant from './pages/AIAssistant';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "Schedule": Schedule,
    "Homework": Homework,
    "Tests": Tests,
    "Activities": Activities,
    "Leaderboard": Leaderboard,
    "AIAssistant": AIAssistant,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};