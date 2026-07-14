import ReactDOM from "react-dom/client";
import App from './App.tsx';
import './index.css';
import { BookingsProvider } from './contexts/bookingsContext.tsx';
import React from "react";
import { HelmetProvider } from "react-helmet-async";

/* BookingsProvider wraps the entire app so any component can access
   mock booking data (requested, confirmed, etc.) via useBookings()
   without hitting Supabase 
*/
ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <HelmetProvider>
            <BookingsProvider>
                <App />
            </BookingsProvider>
        </HelmetProvider>
    </React.StrictMode>
);