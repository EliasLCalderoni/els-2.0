import Chat from './pages/Chat';
import Home from './pages/Home';
import Homework from './pages/Homework';
import Schedule from './pages/Schedule';
import Settings from './pages/Settings';
import Tests from './pages/Tests';
import Welcome from './pages/Welcome';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Chat": Chat,
    "Home": Home,
    "Homework": Homework,
    "Schedule": Schedule,
    "Settings": Settings,
    "Tests": Tests,
    "Welcome": Welcome,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};