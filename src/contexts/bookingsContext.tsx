import React, { createContext, useContext, useMemo, useState } from "react";
import { mockBookings, type Booking } from "@/components/dashboard/mockBookingRequests";

type BookingsContextValue = {
    bookings: Booking[];
    acceptBooking: (id: string) => void;
    cancelBooking: (id: string) => void;
    deleteBooking: (id: string) => void;

    getSkipperRequested: (skipperId: string) => Booking[];
    getSkipperConfirmed: (skipperId: string) => Booking[];
    getCharterRequested: (charterId: string) => Booking[];
    getCharterConfirmed: (charterId: string) => Booking[];
};

const BookingsContext = createContext<BookingsContextValue | null>(null);

export const BookingsProvider = ({ children }: { children: React.ReactNode }) => {
    const [bookings, setBookings] = useState<Booking[]>(mockBookings);
    const deleteBooking = (id: string) => {
        setBookings(prev => prev.filter(b => b.id !== id));
    };
    const acceptBooking = (id: string) => {
        setBookings((prev) =>
            prev.map((b) => (b.id === id ? { ...b, status: "confirmed" } : b))
        );
    };

    const cancelBooking = (id: string) => {
        setBookings((prev) =>
            prev.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b))
        );
    };

    const value = useMemo<BookingsContextValue>(() => {
        const getSkipperRequested = (skipperId: string) =>
            bookings.filter((b) => b.skipper_id === skipperId && b.status === "pending");

        const getSkipperConfirmed = (skipperId: string) =>
            bookings.filter(
                (b) =>
                    b.skipper_id === skipperId &&
                    (b.status === "confirmed" || b.status === "active" || b.status === "completed")
            );

        const getCharterRequested = (charterId: string) =>
            bookings.filter((b) => b.user_id === charterId && b.status === "pending");

        const getCharterConfirmed = (charterId: string) =>
            bookings.filter(
                (b) =>
                    b.user_id === charterId &&
                    (b.status === "confirmed" || b.status === "active" || b.status === "completed")
            );

        return {
            bookings,
            acceptBooking,
            cancelBooking,
            getSkipperRequested,
            getSkipperConfirmed,
            getCharterRequested,
            getCharterConfirmed,
            deleteBooking,
        };
    }, [bookings]);

    return <BookingsContext.Provider value={value}>{children}</BookingsContext.Provider>;
};

export const useBookings = () => {
    const ctx = useContext(BookingsContext);
    if (!ctx) throw new Error("useBookings must be used within BookingsProvider");
    return ctx;
};
