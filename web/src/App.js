import * as React from "react";
import Login from "./components/screens/Login";
import { Routes, Route } from "react-router-dom";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Protected } from "./components/screens/Protected";
import { Dashboard } from "./components/screens/protected/Dashboard";
import { Users } from "./components/screens/protected/Users";
import { Productions } from "./components/screens/protected/Productions";
import { useSelector } from "react-redux";

const defaultTheme = createTheme({
  palette: {
    primary: {
      main: "#1e3179",
    },
    secondary: {
      main: "#a64d79",
    },
  },
});

export default function App() {
  const tokenAccess = useSelector((state) => state.root.tokenAccess);
  return (
    <ThemeProvider theme={defaultTheme}>
      <Routes>
        {tokenAccess ? (
          <Route path="/" element={<Protected />}>
            <Route path="/" element={<Dashboard></Dashboard>} />
            <Route path="users" element={<Users></Users>} />
            <Route path="productions" element={<Productions></Productions>} />
          </Route>
        ) : (
          <Route path="/" element={<Login />} />
        )}
      </Routes>
    </ThemeProvider>
  );
}
