
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { RouteSuggestion } from '@/ai/flows/route-planning-assistance';

interface BookingContextType {
  bookings: RouteSuggestion[];
  addBooking: (booking: RouteSuggestion) => void;
  removeBooking: (bookingIndex: number) => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider = ({ children }: { children: ReactNode }) => {
  const [bookings, setBookings] = useState<RouteSuggestion[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedBookings = localStorage.getItem('bookings');
    if (storedBookings) {
      setBookings(JSON.parse(storedBookings));
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
        localStorage.setItem('bookings', JSON.stringify(bookings));
    }
  }, [bookings, isLoaded]);

  const addBooking = (booking: RouteSuggestion) => {
    setBookings((prevBookings) => [...prevBookings, booking]);
  };

  const removeBooking = (bookingIndex: number) => {
    setBookings((prevBookings) => prevBookings.filter((_, index) => index !== bookingIndex));
  };

  const value = { bookings, addBooking, removeBooking };

  return (
      <BookingContext.Provider value={value}>
        {children}
      </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};
