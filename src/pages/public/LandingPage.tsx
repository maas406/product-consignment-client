import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border px-6 lg:px-12 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-black text-lg shadow-lg">
              C
            </div>
            <span className="font-extrabold text-foreground text-xl tracking-tight">
              ConsignHub
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-primary-foreground bg-primary hover:bg-primary/90 shadow-lg transition transform hover:-translate-y-0.5"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-6 lg:px-12 overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h1 className="text-4xl sm:text-6xl font-black text-foreground tracking-tight leading-tight">
            Streamline Product Consignment <br className="hidden sm:inline" />
            <span className="text-primary">From Stock to Sales</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            A comprehensive, transparent consignment management ecosystem
            connecting Consignors, and Consignees with real-time stock tracking.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-sm font-extrabold text-primary-foreground bg-primary hover:bg-primary/90 shadow-xl transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              Access Demo Portal <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-sm font-extrabold text-secondary-foreground bg-secondary border border-border hover:bg-secondary/80 transition flex items-center justify-center gap-2"
            >
              Register New Account
            </Link>
          </div>

          {/* Quick Metrics Banner */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-3 gap-4 p-6 rounded-3xl bg-card/50 border border-border backdrop-blur-xl">
            <div>
              <p className="text-2xl lg:text-3xl font-black text-primary">
                Real-Time
              </p>
              <p className="text-xs text-muted-foreground mt-1 font-medium">
                Stock Sync
              </p>
            </div>
            <div>
              <p className="text-2xl lg:text-3xl font-black text-emerald-500">
                100%
              </p>
              <p className="text-xs text-muted-foreground mt-1 font-medium">
                Audit & Activity Logged
              </p>
            </div>
            <div>
              <p className="text-2xl lg:text-3xl font-black text-accent-foreground">
                2 Roles
              </p>
              <p className="text-xs text-muted-foreground mt-1 font-medium">
                Consignor, Consignee
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-border py-8 px-6 lg:px-12 text-center text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} ConsignHub. All rights reserved.</p>
      </footer>
    </div>
  );
};
