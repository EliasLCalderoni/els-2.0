import Chat from './pages/Chat';
import Home from './pages/Home';
import Homework from './pages/Homework';
import Settings from './pages/Settings';
import Tests from './pages/Tests';
import Welcome from './pages/Welcome';
import Schedule from './pages/Schedule';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Chat": Chat,
    "Home": Home,
    "Homework": Homework,
    "Settings": Settings,
    "Tests": Tests,
    "Welcome": Welcome,
    "Schedule": Schedule,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};