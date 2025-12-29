import Welcome from './pages/Welcome';
import Home from './pages/Home';
import Chat from './pages/Chat';
import Homework from './pages/Homework';
import Schedule from './pages/Schedule';
import Settings from './pages/Settings';
import Tests from './pages/Tests';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Welcome": Welcome,
    "Home": Home,
    "Chat": Chat,
    "Homework": Homework,
    "Schedule": Schedule,
    "Settings": Settings,
    "Tests": Tests,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};