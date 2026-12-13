import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  FolderTree,
  Package,
  Boxes,
  DollarSign,
  PlusCircle,
  User,
  Search,
  Building2,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onCloseMobile }) => {
  const { user } = useAuth();
  const role = user?.role;
  const location = useLocation();

  const consignorLinks = [
    { to: '/consignor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/consignor/products', label: 'My Products Catalog', icon: Package },
    { to: '/consignor/products/new', label: 'Add New Product', icon: PlusCircle },
    { to: '/consignor/categories', label: 'Categories', icon: FolderTree },
    { to: '/consignor/consignments', label: 'Consignments & Requests', icon: Boxes },
    { to: '/consignor/payments', label: 'Cash Payments & Balances', icon: DollarSign },
    { to: '/consignor/returns', label: 'Product Returns', icon: RotateCcw },
    { to: '/consignor/profile', label: 'Profile Settings', icon: User },
  ];

  const consigneeLinks = [
    { to: '/consignee/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/consignee/browse', label: 'Browse & Request Products', icon: Search },
    { to: '/consignee/requests', label: 'My Requests', icon: Send },
    { to: '/consignee/inventory', label: 'My Accepted Inventory', icon: Boxes },
    { to: '/consignee/payments', label: 'Cash Payments', icon: DollarSign },
    { to: '/consignee/returns', label: 'Product Returns', icon: RotateCcw },
    { to: '/consignee/profile', label: 'Profile Settings', icon: User },
  ];

  const links = role === 'CONSIGNOR' ? consignorLinks : consigneeLinks;

  const renderNav = () => (
    <>
      {/* Brand logo */}
      <div className="p-6 border-b border-sidebar-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center font-black text-lg shadow-lg">
            C
          </div>
          <div>
            <h1 className="font-extrabold text-sidebar-foreground text-lg tracking-tight">ConsignHub</h1>
            <p className="text-[10px] text-sidebar-accent-foreground font-semibold tracking-wider uppercase">
              Product Consignment
            </p>
          </div>
        </div>

        {/* Mobile Close Button */}
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-2 rounded-xl text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Role Indicator Banner */}
      <div className="px-4 py-3 bg-sidebar-accent/50 border-b border-sidebar-border flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
          <Building2 className="w-4 h-4" />
        </div>
        <div>
          <span className="text-[10px] text-sidebar-foreground/70 font-medium block">Current Role</span>
          <span className="text-xs font-bold text-sidebar-foreground">{role} PORTAL</span>
        </div>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-1.5">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  isActive  && link.to === location.pathname
                    ? ` bg-sidebar-primary text-sidebar-primary-foreground shadow-lg`
                    : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom helper card */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="p-3.5 rounded-xl bg-sidebar-accent/30 border border-sidebar-border text-center">
          <p className="text-xs font-bold text-sidebar-foreground">Consignment Platform</p>
          <p className="text-[10px] text-sidebar-foreground/70 mt-0.5">Consignor & Consignee Direct</p>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border hidden lg:flex flex-col h-screen sticky top-0 z-30">
        {renderNav()}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {mobileOpen && (
        <>
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 lg:hidden animate-fade-in"
          />
          <aside className="fixed inset-y-0 left-0 w-72 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col z-50 shadow-2xl lg:hidden">
            {renderNav()}
          </aside>
        </>
      )}
    </>
  );
};
