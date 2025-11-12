import {  
  LayoutDashboard, Users, Bell, Settings, Search, ChevronRight, TrendingUp,
  AlertTriangle, FileText, Lightbulb, Heart, Activity, Droplet, X,
  CheckCircle, Clock, ArrowUp, ArrowDown, Plus, Loader2, User
} from 'lucide-react';

const Sidebar = ({ currentView, onViewChange, alertsCount, userId }) => {
  const NavItem = ({ view, icon: Icon, label, alert }) => (
    <button
      onClick={() => onViewChange(view)}
      className={`flex items-center w-full px-4 py-3 rounded-lg font-medium transition-colors ${
        currentView === view
          ? 'text-purple-700 bg-purple-100'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <Icon className="w-6 h-6 mr-3" />
      {label}
      {alert > 0 && view === 'alerts' && (
        <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
          {alert}
        </span>
      )}
    </button>
  );

  return (
    <div className="w-64 bg-white shadow-md flex flex-col h-screen fixed">
      <div className="flex items-center justify-center h-20 shadow-sm">
        <h1 className="text-2xl font-bold text-purple-700">ProActiveCare</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        <NavItem view="dashboard" icon={LayoutDashboard} label="Dashboard" />
        <NavItem view="patients" icon={Users} label="All Patients" />
        <NavItem view="alerts" icon={Bell} label="Alerts" alert={alertsCount} />
        <NavItem view="settings" icon={Settings} label="Settings" />
      </nav>
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center">
          <img
            className="w-10 h-10 rounded-full object-cover"
            src="https://placehold.co/100x100/C7D2FE/4338CA?text=Dr.A"
            alt="Dr. Anya Sharma"
          />
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-800">Dr. Anya Sharma</p>
            <p className="text-xs text-gray-500">
                Clinician | ID: {userId ? userId.substring(0, 8) : '...'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar