import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Dynamic Animated Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/15 rounded-full blur-3xl pointer-events-none translate-x-1/2 translate-y-1/2" />

      {/* Top back button */}
      <div className="absolute top-6 left-6 z-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-card/80 border border-border text-xs font-semibold text-muted-foreground hover:text-foreground hover:border-border transition backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4" /> Home Page
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary text-primary-foreground shadow-xl mb-4">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h2 className="text-3xl font-extrabold text-foreground tracking-tight">ConsignHub</h2>
        <p className="mt-1 text-xs text-muted-foreground font-medium">
          Product Consignment Management System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="bg-card border border-border py-8 px-6 shadow-2xl rounded-3xl sm:px-10 backdrop-blur-xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
