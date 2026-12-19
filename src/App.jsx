import { useState } from "react";

import {
  BrowserRouter as Router,
  HashRouter,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import "./App.css";
import EscapeWillMakeMe from "./pages/escape";
import TerminalOne from "./pages/Terminal/TerminalOne";
import Home from "./pages/Home/Home"
import Instructions from "./pages/Terminal/Instructions";
import World from "./pages/World/World";
import Cloud from "./pages/Cloud/Cloud";
import { UniWidget } from "./components/UniWidget/UniWidget";
import Sky from "./pages/Cloud/Sky";
import Wind from "./pages/Cloud/Wind";
import Flashback from "./pages/Flashback/Flashback";

function AnimatedRoutes() {
  // forces react to remounet the div on every route change so animation is reapplied
  const location = useLocation();
  return (
    <>
        <UniWidget />
      <div className="fade-in" key={location.pathname}>
        <Routes location={location}>
          <Route exact path="/" Component={World} />
          <Route exact path="/flashback" Component={Flashback} />
          <Route exact path="/escape" Component={EscapeWillMakeMe} />
          <Route exact path="/terminal" Component={TerminalOne} />
          <Route exact path="/instruction" Component={Instructions} />
          <Route exact path="/cloud" Component={Cloud} />
          <Route exact path="/sky" Component={Sky} />
          <Route exact path="/wind" Component={Wind} />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <HashRouter>
      <AnimatedRoutes />
    </HashRouter>
  );
}
export default App;
