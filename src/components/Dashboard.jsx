import React from "react";
import {
  FaUsers,
  FaShoppingBag,
  FaShoppingCart,
  FaDollarSign,
} from "react-icons/fa";

const Dashboard = () => {
  const stats = [
    {
      label: "Total Users",
      value: "1,234",
      icon: <FaUsers />,
      color: "bg-blue-500",
    },
    {
      label: "Total Products",
      value: "5,678",
      icon: <FaShoppingBag />,
      color: "bg-green-500",
    },
    {
      label: "Total Orders",
      value: "3,456",
      icon: <FaShoppingCart />,
      color: "bg-purple-500",
    },
    {
      label: "Revenue",
      value: "$89,432",
      icon: <FaDollarSign />,
      color: "bg-yellow-500",
    },
  ];

  const recentActivities = [
    { user: "John Doe", action: "added new product", time: "2 mins ago" },
    { user: "Jane Smith", action: "updated profile", time: "15 mins ago" },
    { user: "Bob Johnson", action: "placed order", time: "1 hour ago" },
    { user: "Alice Brown", action: "registered", time: "2 hours ago" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-2xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg text-white`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activities */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Recent Activities</h2>
        <div className="space-y-4">
          {recentActivities.map((activity, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
            >
              <div>
                <span className="font-medium">{activity.user}</span>
                <span className="text-gray-600"> {activity.action}</span>
              </div>
              <span className="text-sm text-gray-500">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-bold text-blue-800 mb-2">Quick Tips</h3>
        <ul className="space-y-2 text-blue-700">
          <li>• Use the sidebar to navigate between different sections</li>
          <li>• Click "Add New User" or "Add New Product" for quick actions</li>
          <li>• Hover over sidebar items to see tooltips when collapsed</li>
          <li>• Use the search functionality to find items quickly</li>
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
