import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ChakraProviderWrapper } from "./provider/ChakraProvider";
import "./index.css";
import App from "./App.tsx";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Root element not found");
}

createRoot(rootElement).render(
    <StrictMode>
        <BrowserRouter>
            <ChakraProviderWrapper>
                <App />
            </ChakraProviderWrapper>
        </BrowserRouter>
    </StrictMode>,
);