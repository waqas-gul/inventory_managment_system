import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FaFileInvoiceDollar,
  FaUserFriends,
  FaBoxOpen,
  FaPlusCircle,
  FaHome,
  FaTimes,
} from "react-icons/fa";

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();

  const navigationItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <FaHome className="w-5 h-5" />,
      path: "/",
    },
    {
      id: "invoices",
      label: "Invoices",
      icon: <FaFileInvoiceDollar className="w-5 h-5" />,
      path: "/invoices",
    },
    {
      id: "customers",
      label: "Customers",
      icon: <FaUserFriends className="w-5 h-5" />,
      path: "/customers",
    },
    {
      id: "products",
      label: "Products",
      icon: <FaBoxOpen className="w-5 h-5" />,
      path: "/products",
    },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar - FIXED POSITION */}
      <aside
        className={`
          fixed top-0 left-0 h-full bg-gray-900 text-white
          transition-all duration-300 z-40
          ${isOpen ? "w-45" : "w-0 lg:w-20"}
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
        style={{
          height: "100vh", // Full viewport height
        }}
      >
        <div className="h-full flex flex-col">
          {/* Logo Section */}
          <div className="p-4 border-b border-gray-700 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <FaFileInvoiceDollar className="text-xl" />
                </div>
                {isOpen && (
                  <div>
                    <h1 className="text-xl font-bold">InvoicePro</h1>
                  </div>
                )}
              </div>
              {isOpen && (
                <button
                  onClick={() => setIsOpen(false)}
                  className="lg:hidden p-2 hover:bg-gray-700 rounded-lg"
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4">
            <div className="space-y-2">
              {navigationItems.map((item) => {
                const isActive =
                  location.pathname === item.path ||
                  (item.path !== "/" &&
                    location.pathname.startsWith(item.path));
                return (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    className={`
                      flex items-center p-3 rounded-lg transition-all
                      ${
                        isActive
                          ? "bg-blue-600 text-white"
                          : "hover:bg-gray-700 hover:text-white"
                      }
                      ${!isOpen && "justify-center"}
                    `}
                    onClick={() => window.innerWidth < 1024 && setIsOpen(false)}
                  >
                    {item.icon}
                    {isOpen && (
                      <span className="ml-3 flex-1">{item.label}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </nav>

          {/* Quick Create Button */}
          <div className="p-4 border-t border-gray-700 flex-shrink-0">
            <NavLink
              to="/invoices/new"
              className={`
                w-full bg-blue-600 hover:bg-blue-700 
                text-white p-3 rounded-lg flex items-center justify-center 
                space-x-2 transition-all
                ${!isOpen && "justify-center"}
              `}
              onClick={() => window.innerWidth < 1024 && setIsOpen(false)}
            >
              <FaPlusCircle className="text-lg" />
              {isOpen && <span className="font-medium">New Invoice</span>}
            </NavLink>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
