import Welcome from './pages/Welcome';
import Home from './pages/Home';
import Chat from './pages/Chat';
import Schedule from './pages/Schedule';
import Homework from './pages/Homework';
import Tests from './pages/Tests';
import Settings from './pages/Settings';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Welcome": Welcome,
    "Home": Home,
    "Chat": Chat,
    "Schedule": Schedule,
    "Homework": Homework,
    "Tests": Tests,
    "Settings": Settings,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};