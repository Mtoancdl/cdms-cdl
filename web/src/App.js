import * as React from "react";
import Login from "./components/screens/Login";
import { Routes, Route, Navigate } from "react-router-dom";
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
import { ScreenCreateOrderForm } from "./components/screens/protected/CreateOrderForm";
import { ScreenConfirmOrderForm } from "./components/screens/protected/ConfirmOrderForm";
import { ScreenCenterInfo } from "./components/screens/protected/CenterInfo";
import { ScreenOrderInfo } from "./components/screens/protected/OrderInfo";
import { ScreenCreateShippingForm } from "./components/screens/protected/CreateShippingForm";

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
  let isAdmin = false;
  let centerUser = false;



  React.useEffect(() => {
    console.log('user')
    console.log(user)
    if (user) {
      if (tokenAccess) {
        centerUser = user.organization === "Center";
        isAdmin = user.role === "admin";
      }
    }
  }, [user]);

  return (
    <ThemeProvider theme={defaultTheme}>
      <Routes>
        {tokenAccess ? (
          <Route path="/" element={<Protected />}>
            <Route
              path="/"
              element={centerUser ? <ScreenProductions /> : <ScreenStudies />}
            />
            <Route
              path="users"
              element={isAdmin ? <ScreenUsers /> : <Navigate to="/" />}
            />
            {!centerUser && <Route
              path="studies"
              element={<ScreenStudies/>}
            /> }
            <Route
              path="studies"
              element={!centerUser ? <ScreenStudies /> : <Navigate to="/" />}
            />
            <Route path="orders" element={<ScreenOrders />} />
            <Route path="order-info" element={<ScreenOrderInfo />} />
            <Route path="shipping/new" element={<ScreenCreateShippingForm />} />
            <Route path="productions" element={<ScreenProductions />} />
            <Route path="materials" element={<ScreenMaterials />} />
            <Route
              path="centers"
              element={!centerUser ? <ScreenCenters /> : <Navigate to="/" />}
            />
            <Route
              path="center-info"
              element={isAdmin ? <ScreenCenterInfo /> : <Navigate to="/" />}
            />
            <Route
              path="sponsors"
              element={isAdmin ? <ScreenSponsors /> : <Navigate to="/" />}
            />
            <Route path="orders/new" element={<ScreenCreateOrderForm />} />
            <Route path="/orders/confirm" element={<ScreenConfirmOrderForm />} />
          </Route>
        ) : (
          <Route path="/" element={<Login />} />
        )}
      </Routes>
    </ThemeProvider>
  );
}
