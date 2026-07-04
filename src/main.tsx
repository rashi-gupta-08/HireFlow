import { createRoot } from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./app/App.tsx";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <GoogleOAuthProvider clientId="107955971413-iqvb2dp1th59u0ck464dk3jgnlt13opc.apps.googleusercontent.com">
    <App />
  </GoogleOAuthProvider>
);