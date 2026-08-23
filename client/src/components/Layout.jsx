import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50">
      <Navbar />
      <Outlet />
    </div>
  );
};
