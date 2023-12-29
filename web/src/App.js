import * as React from "react";
import Login from "./components/screens/Login";
import { Routes, Route } from "react-router-dom";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Protected } from "./components/screens/Protected";
import { ScreenUsers } from "./components/screens/protected/Users";
import { ScreenProductions } from "./components/screens/protected/Productions";
import { ScreenStudies } from "./components/screens/protected/Studies";
import { ScreenMaterials } from "./components/screens/protected/Materials";
import { ScreenOrders } from "./components/screens/protected/Orders";
import { ScreenCenters } from "./components/screens/protected/Centers";
import { ScreenSponsors } from "./components/screens/protected/Sponsors";
import { grey } from "@mui/material/colors";
import { useSelector } from "react-redux";
import { ScreenProfiles } from "./components/screens/protected/Profiles";
import { ScreenCreateOrderForm } from "./components/screens/protected/CreateOrderForm";

const defaultTheme = createTheme({
  palette: {
    primary: {
      main: "#1e3179",
    },
    secondary: {
      main: "#a64d79",
    },
  },
  components: {
    MuiListItemButton: {
      styleOverrides: {
        root: {
          "&.Mui-selected": {
            backgroundColor: grey[300],
          },
        },
      },
    },
  },
});

export default function App() {
  const tokenAccess = useSelector((state) => state.root.tokenAccess);
  const user = useSelector((state) => state.user.user);
  let centerUser = false;

  if (tokenAccess) {
    // TODO remove user.id when auth is implemented
    centerUser = user.organization === "center" || user.id === 1;
  }

  return (
    <ThemeProvider theme={defaultTheme}>
      <Routes>
        {tokenAccess ? (
          <Route path="/" element={<Protected />}>
            <Route
              path="/"
              element={centerUser ? <ScreenProductions /> : <ScreenStudies />}
            />
            <Route path="users" element={<ScreenUsers />} />
            <Route path="studies" element={<ScreenStudies />} />
            <Route path="orders" element={<ScreenOrders />} />
            <Route path="productions" element={<ScreenProductions />} />
            <Route path="materials" element={<ScreenMaterials />} />
            <Route path="centers" element={<ScreenCenters />} />
            <Route path="sponsors" element={<ScreenSponsors />} />
            <Route path="profile" element={<ScreenProfiles />} />
            <Route path="orders/new" element={<ScreenCreateOrderForm />} />
          </Route>
        ) : (
          <Route path="/" element={<Login />} />
        )}
      </Routes>
    </ThemeProvider>
  );
}
