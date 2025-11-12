import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import {  
  LayoutDashboard, Users, Bell, Settings, Search, ChevronRight, TrendingUp,
  AlertTriangle, FileText, Lightbulb, Heart, Activity, Droplet, X,
  CheckCircle, Clock, ArrowUp, ArrowDown, Plus, Loader2, User
} from 'lucide-react';

// --- CONFIGURATION AND INITIALIZATION (MANDATORY GLOBALS) ---
// const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-proactive-care';
// const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
// const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// // FIREBASE IMPORTS
// import { initializeApp } from 'firebase/app';
// import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
// import { getFirestore, collection, onSnapshot, query, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';

// --- CONFIGURATION CONSTANTS & MOCK DATA ---
const INITIAL_THRESHOLDS = {
  CRITICAL: 60,
  HIGH: 30,
};

// VITAL-RICH MOCK DATA (Used for Dashboard, Alerts, and Risk calculations)
const MOCK_PATIENT_DATA = [
  { id: 'p1', name: 'Sarah Jenkins', age: 68, avatar: 'https://placehold.co/100x100/E9D5FF/4C1D95?text=SJ', conditions: ['Type 2 Diabetes', 'Hypertension'], vitals: [{ date: '11-08', glucose: 210, bp: '155/98', activity: 15, notes: "Feeling dizzy in the morning. Skipped morning medication." }, { date: '11-07', glucose: 190, bp: '148/93', activity: 10, notes: "Skipped morning medication." }, { date: '11-06', glucose: 160, bp: '150/95', activity: 25, notes: "Short walk. Feeling stressed." }], addedBy: 'mock_system' },
  { id: 'p5', name: 'Eleanor Vance', age: 81, avatar: 'https://placehold.co/100x100/FBCFE8/831843?text=EV', conditions: ['AFib', 'CHF'], vitals: [{ date: '11-08', glucose: 109, bp: '145/92', activity: 5, notes: "Felt dizzy and slight chest tightness when standing up." }, { date: '11-07', glucose: 110, bp: '135/85', activity: 5, notes: "Reported mild shortness of breath after lunch." }], addedBy: 'mock_system' },
  { id: 'p8', name: 'Javier Perez', age: 58, avatar: 'https://placehold.co/100x100/D1FAE5/065F46?text=JP', conditions: ['CKD', 'Type 1 Diabetes'], vitals: [{ date: '11-08', glucose: 280, bp: '148/95', activity: 5, notes: "Extremely high sugar. Contacting doctor now." }, { date: '11-07', glucose: 255, bp: '145/92', activity: 10, notes: "Thirsty all day. Feeling unwell." }], addedBy: 'mock_system' },
  { id: 'p2', name: 'David Chen', age: 52, avatar: 'https://placehold.co/100x100/BAE6FD/0C4A6E?text=DC', conditions: ['Post-MI', 'Anxiety'], vitals: [{ date: '11-08', glucose: 102, bp: '138/88', activity: 30, notes: "Feeling better, but still stressed." }, { date: '11-07', glucose: 105, bp: '140/90', activity: 20, notes: "Reported chest tightness. Took meds." }], addedBy: 'mock_system' },
  { id: 'p4', name: 'Tom Anderson', age: 45, avatar: 'https://placehold.co/100x100/FEF9C3/854D0E?text=TA', conditions: ['Hypertension'], vitals: [{ date: '11-08', glucose: 92, bp: '145/90', activity: 55, notes: "Diet is hard, but BP is down slightly." }], addedBy: 'mock_system' },
  { id: 'p7', name: 'Lisa Wong', age: 38, avatar: 'https://placehold.co/100x100/CFFAFE/164E63?text=LW', conditions: ['Depression', 'Chronic Fatigue'], vitals: [{ date: '11-08', glucose: 100, bp: '115/72', activity: 15, notes: "Took a short walk. Improvement." }, { date: '11-07', glucose: 99, bp: '112/70', activity: 0, notes: "Felt overwhelmed. Low motivation." }], addedBy: 'mock_system' },
  { id: 'p10', name: 'Ben Carter', age: 62, avatar: 'https://placehold.co/100x100/DBCFE8/5B21B6?text=BC', conditions: ['Hypertension', 'Obesity'], vitals: [{ date: '11-08', glucose: 103, bp: '140/85', activity: 35, notes: "Near goal range." }], addedBy: 'mock_system' },
  { id: 'p3', name: 'Maria Rodriguez', age: 74, avatar: 'https://placehold.co/100x100/FEE2E2/991B1B?text=MR', conditions: ['COPD', 'Osteoporosis'], vitals: [{ date: '11-08', glucose: 109, bp: '127/82', activity: 30, notes: "All good." }], addedBy: 'mock_system' },
  { id: 'p6', name: 'Robert Kim', age: 28, avatar: 'https://placehold.co/100x100/BFDBFE/1D4ED8?text=RK', conditions: ['Asthma (Stable)'], vitals: [{ date: '11-08', glucose: 88, bp: '112/68', activity: 75, notes: "Vitals look great." }], addedBy: 'mock_system' },
  { id: 'p9', name: 'Anna Bell', age: 55, avatar: 'https://placehold.co/100x100/FCE7F3/9D174D?text=AB', conditions: ['Wellness Checkup'], vitals: [{ date: '11-08', glucose: 95, bp: '120/78', activity: 45, notes: "Annual physical results." }], addedBy: 'mock_system' },
  { id: 'p11', name: 'Charles Davis', age: 66, avatar: 'https://placehold.co/100x100/F0F9FF/0C4A6E?text=CD', conditions: ['Controlled Type 2 Diabetes'], vitals: [{ date: '11-08', glucose: 130, bp: '128/82', activity: 35, notes: "Stable readings." }], addedBy: 'mock_system' },
];

// --- RISK ANALYSIS ENGINE ---
const calculateRiskScore = (patient) => {
  let score = 0;
  if (!patient.vitals || patient.vitals.length === 0) return 0;
  const latestVitals = patient.vitals[patient.vitals.length - 1];

  const criticalKeywords = ['dizzy', 'chest tightness', 'faint', 'skipped medication', 'shortness of breath', 'extremely high sugar'];
  if (criticalKeywords.some(keyword => latestVitals.notes.toLowerCase().includes(keyword))) {
    score += 50;
  }

  if (patient.conditions.includes('Type 1 Diabetes') || patient.conditions.includes('Type 2 Diabetes')) {
    if (latestVitals.glucose > 250) score += 50; 
    else if (latestVitals.glucose > 200) score += 40;
    else if (latestVitals.glucose > 180) score += 30;
  }

  const [systolic, diastolic] = latestVitals.bp.split('/').map(Number);
  if (systolic > 150 || diastolic > 95) score += 30;
  else if (systolic > 140 || diastolic > 90) score += 15;
  
  if (patient.vitals.length > 2) {
    const prevVitals = patient.vitals[patient.vitals.length - 2];
    const [prevSystolic] = prevVitals.bp.split('/').map(Number);
    if (systolic > prevSystolic + 10) score += 10; 
  }

  const recentActivities = patient.vitals.slice(-3).map(v => v.activity);
  const avgActivity = recentActivities.length > 0 ? recentActivities.reduce((a, b) => a + b) / recentActivities.length : 0;
  
  if (avgActivity < 10 && latestVitals.activity < 10) score += 10;
  
  return score;
};

// --- FIREBASE COMPONENTS & LOGIC ---

/**
 * A simple modal for adding a new patient record to Firestore.
 */
const AddPatientModal = ({ isOpen, onClose, db, userId }) => {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [condition, setCondition] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!name.trim() || !dob.trim() || !condition.trim() || !db) {
      setError('All fields are required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    // Public collection path for collaborative data
    const patientsCollectionRef = collection(db, 'artifacts', appId, 'public', 'data', 'patients_crud');
    
    try {
      await addDoc(patientsCollectionRef, {
        name: name.trim(),
        dob: dob.trim(),
        condition: condition.trim(),
        addedBy: userId,
        createdAt: serverTimestamp(),
      });
      
      setName(''); setDob(''); setCondition('');
      onClose();
    } catch (err) {
      console.error("Error adding document: ", err);
      setError("Failed to add patient. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }, [name, dob, condition, db, userId, onClose]);

  if (!isOpen) return null;

  const InputField = ({ label, type, value, onChange, required }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <input
            type={type}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 transition duration-150"
        />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
        <div className="flex justify-between items-center mb-4 border-b pb-3">
          <h2 className="text-2xl font-bold text-teal-600">Add New Patient</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X size={24} />
          </button>
        </div>
        
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 mb-4 rounded-md flex items-center">
            <AlertTriangle size={20} className="mr-2"/>{error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField label="Full Name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          <InputField label="Date of Birth (YYYY-MM-DD)" type="text" value={dob} onChange={(e) => setDob(e.target.value)} required />
          <InputField label="Primary Condition" type="text" value={condition} onChange={(e) => setCondition(e.target.value)} required />
          
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-teal-500 text-white py-3 rounded-lg font-semibold text-lg hover:bg-teal-600 transition duration-200 disabled:bg-teal-300 flex items-center justify-center shadow-md"
          >
            {isSubmitting ? ( <Loader2 size={24} className="animate-spin mr-2" />) : (<Plus size={20} className="mr-2" />)}
            {isSubmitting ? 'Saving...' : 'Save Patient Record'}
          </button>
        </form>
      </div>
    </div>
  );
};


// --- CORE UI COMPONENTS ---

const Notification = ({ message, type, onClose }) => {
  if (!message) return null;
  const typeClasses = { success: 'bg-green-500', info: 'bg-blue-500', alert: 'bg-red-500' };
  const Icon = type === 'success' ? CheckCircle : AlertTriangle;

  useEffect(() => {
    const timer = setTimeout(onClose, 4000); 
    return () => clearTimeout(timer);
  }, [message, onClose]);

  return (
    <div className="fixed top-4 right-4 z-50 p-4 rounded-lg shadow-xl text-white flex items-center space-x-3 transition-opacity duration-300"
      style={{ backgroundColor: typeClasses[type] }}>
      <Icon className="w-6 h-6" />
      <span className="font-medium">{message}</span>
      <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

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

const Header = ({ searchTerm, onSearchChange, currentView, onAddPatient }) => {
    const titleMap = {
        'dashboard': 'Clinician Dashboard',
        'patients': 'All Patients Directory (Real-time)',
        'alerts': 'High Priority Alerts',
        'settings': 'System Settings'
    };
    
    return (
      <header className="flex-1 flex items-center justify-between p-6 bg-white shadow-sm">
        <div className="flex flex-col">
          <h2 className="text-3xl font-semibold text-gray-800">
            {titleMap[currentView]}
          </h2>
          {currentView === 'patients' && (
              <p className='text-sm text-gray-500 mt-1'>Data synced live via Firestore for collaborative record management.</p>
          )}
        </div>
        
        {currentView === 'patients' && (
             <div className="flex items-center space-x-4">
                <button
                    onClick={onAddPatient}
                    className="p-2 text-white bg-teal-500 rounded-lg hover:bg-teal-600 flex items-center transition"
                >
                    <Plus className="w-5 h-5 mr-1" />
                    Add Patient
                </button>
                <div className="relative">
                  <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search patients..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
            </div>
        )}
        
        {currentView === 'dashboard' && (
            <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                    type="text"
                    placeholder="Search dashboard patients..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
            </div>
        )}
      </header>
    );
};

const StatCard = ({ title, value, icon, trend, colorClass }) => (
  <div className="bg-white p-6 rounded-2xl shadow-lg flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-4xl font-bold text-gray-800">{value}</p>
      <p className={`text-xs font-medium ${trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
        {trend}
      </p>
    </div>
    <div className={`p-4 rounded-full ${colorClass}`}>
      {icon}
    </div>
  </div>
);

const PatientCard = ({ patient, onSelect, isSelected }) => {
  const getRiskColor = (score) => {
    if (score > 60) return 'bg-red-500';
    if (score > 30) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center p-4 rounded-xl border transition-all duration-200 ${
        isSelected
          ? 'bg-purple-50 border-purple-400 shadow-md'
          : 'bg-white border-gray-200 hover:bg-gray-50'
      }`}
    >
      <img
        className="w-12 h-12 rounded-full object-cover"
        src={patient.avatar || 'https://placehold.co/100x100/CCCCCC/333333?text=N/A'}
        alt={patient.name}
      />
      <div className="ml-4 text-left flex-1">
        <p className="text-sm font-semibold text-gray-800">{patient.name}</p>
        <p className="text-xs text-gray-500">
          {patient.conditions ? (patient.conditions[0] || patient.condition) : patient.condition}
        </p>
      </div>
      {patient.riskScore !== undefined && (
        <div className="flex items-center space-x-2">
            <div className="flex flex-col items-end">
                <span className="text-xs text-gray-500">Risk</span>
                <span className={`text-lg font-bold ${
                    patient.riskScore > 60 ? 'text-red-600' : 
                    patient.riskScore > 30 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                    {patient.riskScore}
                </span>
            </div>
            <div className={`w-3 h-3 rounded-full ${getRiskColor(patient.riskScore)}`}></div>
        </div>
      )}
      <ChevronRight className="w-5 h-5 text-gray-400 ml-2" />
    </button>
  );
};

const PatientDetailView = ({ patient, onAction }) => {
  if (!patient || !patient.vitals) {
    return (
      <div className="bg-white rounded-2xl shadow-lg h-full flex items-center justify-center">
        <p className="text-gray-500">Select a dashboard patient to view detailed vitals and charts.</p>
      </div>
    );
  }

  const chartData = patient.vitals.map(v => ({
    name: v.date.slice(-2), 
    Glucose: v.glucose,
    Activity: v.activity,
    Systolic: parseInt(v.bp.split('/')[0]),
  }));
  
  const latestVitals = patient.vitals[patient.vitals.length - 1];

  // Mock Gemini Insight logic
  const getInsight = (p) => {
    if (p.id === 'p1' || p.id === 'p5' || p.id === 'p8') return { title: "CRITICAL: Urgent Intervention Required", text: "Vitals are highly volatile with critical log notes. Immediate clinical outreach is mandatory.", color: "red" };
    if (p.id === 'p2' || p.id === 'p4' || p.id === 'p7') return { title: "HIGH: Proactive Check-in Recommended", text: "Patient is near risk thresholds or showing concerning trends. Schedule a non-urgent follow-up.", color: "yellow" };
    return { title: "Patient Stable", text: "Vitals are within target range. Patient is compliant with logging. No intervention needed at this time.", color: "green" };
  };

  const insight = getInsight(patient);
  const colorClasses = { red: "bg-red-50 border-red-400 text-red-800", yellow: "bg-yellow-50 border-yellow-400 text-yellow-800", green: "bg-green-50 border-green-400 text-green-800" };

  return (
    <div className="bg-white rounded-2xl shadow-lg h-full p-6 flex flex-col overflow-y-auto">
      {/* Patient Header */}
      <div className="flex items-center pb-6 border-b border-gray-200">
        <img className="w-20 h-20 rounded-full object-cover" src={patient.avatar} alt={patient.name} />
        <div className="ml-6">
          <h2 className="text-3xl font-bold text-gray-800">{patient.name}</h2>
          <p className="text-md text-gray-500">
            {patient.age} years old | {patient.conditions.join(', ')}
          </p>
        </div>
        <div className="ml-auto flex space-x-2">
          <button 
            onClick={() => onAction('message', patient.name)}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Message
          </button>
          <button 
            onClick={() => onAction('call', patient.name)}
            className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700"
          >
            Schedule Call
          </button>
        </div>
      </div>

      {/* AI-Powered Insight */}
      <div className={`mt-6 p-4 rounded-lg border-l-4 ${colorClasses[insight.color]}`}>
        <div className="flex items-center">
          <Lightbulb className="w-6 h-6 mr-3" />
          <h3 className="text-lg font-semibold">{insight.title}</h3>
        </div>
        <p className="mt-2 text-sm">{insight.text}</p>
      </div>
      
      {/* Latest Log Note */}
      <div className='mt-4 p-3 bg-gray-50 rounded-lg flex items-start border border-gray-200'>
        <Clock className='w-5 h-5 text-gray-500 mt-1 mr-3 flex-shrink-0'/>
        <div>
            <p className='text-sm text-gray-600 font-medium'>Latest Note ({latestVitals.date})</p>
            <p className='text-sm text-gray-800 italic font-normal'>{latestVitals.notes}</p>
        </div>
      </div>

      {/* Vitals Overview */}
      <div className="grid grid-cols-3 gap-4 my-6">
        <div className="bg-red-50 p-4 rounded-lg">
          <div className="flex items-center"><Droplet className="w-5 h-5 text-red-600" /> <p className="ml-2 text-sm font-medium text-red-700">Glucose</p></div>
          <p className="text-3xl font-bold text-red-600 mt-1">{latestVitals.glucose} <span className="text-sm font-normal">mg/dL</span></p>
        </div>
         <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center"><Heart className="w-5 h-5 text-blue-600" /> <p className="ml-2 text-sm font-medium text-blue-700">Blood Pressure</p></div>
          <p className="text-3xl font-bold text-blue-600 mt-1">{latestVitals.bp} <span className="text-sm font-normal">mmHg</span></p>
        </div>
         <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center"><Activity className="w-5 h-5 text-green-600" /> <p className="ml-2 text-sm font-medium text-green-700">Activity</p></div>
          <p className="text-3xl font-bold text-green-600 mt-1">{latestVitals.activity} <span className="text-sm font-normal">mins</span></p>
        </div>
      </div>

      {/* Vitals Chart */}
      <div className="flex-1 mt-4">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Vitals Trend (Last 3 Logs)</h4>
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData.slice(-3)} 
              margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis yAxisId="bp" domain={[80, 200]} stroke="#3b82f6" /> 
              <YAxis yAxisId="activity" orientation="right" stroke="#22c55e" />
              <Tooltip contentStyle={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}/>
              <Legend />
              <Line yAxisId="bp" type="monotone" dataKey="Systolic" stroke="#3b82f6" strokeWidth={3} name="Systolic BP" />
              <Line yAxisId="bp" type="monotone" dataKey="Glucose" stroke="#ef4444" strokeWidth={3} name="Glucose" />
              <Line yAxisId="activity" type="monotone" dataKey="Activity" stroke="#22c55e" strokeWidth={3} name="Activity (min)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// --- VIEW COMPONENTS ---

// Component: AllPatientsView (Now uses Firebase patient list)
const AllPatientsView = ({ dbPatients, searchTerm, userId, onOpenAddModal }) => {
    const [sortBy, setSortBy] = useState('name');
    const [sortDirection, setSortDirection] = useState('asc');

    const filteredAndSortedPatients = useMemo(() => {
        let filtered = dbPatients.filter(p => 
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.condition.toLowerCase().includes(searchTerm.toLowerCase())
        );

        return filtered.sort((a, b) => {
            let comparison = 0;
            if (sortBy === 'name') { comparison = a.name.localeCompare(b.name); } 
            else if (sortBy === 'dob') { comparison = new Date(a.dob) - new Date(b.dob); }
            else if (sortBy === 'condition') { comparison = a.condition.localeCompare(b.condition); }

            return sortDirection === 'asc' ? comparison : -comparison;
        });
    }, [dbPatients, searchTerm, sortBy, sortDirection]);

    const handleSort = (key) => {
        if (sortBy === key) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(key);
            setSortDirection('asc');
        }
    };

    const SortIcon = ({ name }) => {
        if (sortBy !== name) return null;
        return sortDirection === 'asc' 
            ? <ArrowUp className="w-4 h-4 ml-1 text-teal-600" />
            : <ArrowDown className="w-4 h-4 ml-1 text-teal-600" />;
    };

    const calculateAge = (dob) => {
        if (!dob) return 'N/A';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        if (today.getMonth() < birthDate.getMonth() || (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return `${age} yrs`;
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg flex flex-col overflow-hidden">
            <div className="flex-shrink-0 sticky top-0 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-600">
                <div className="grid grid-cols-6 p-3">
                    <button onClick={() => handleSort('name')} className="flex items-center col-span-2 text-left hover:text-teal-600">
                        Patient Name <SortIcon name="name" />
                    </button>
                    <button onClick={() => handleSort('condition')} className="flex items-center hover:text-teal-600 justify-center">
                        Condition <SortIcon name="condition" />
                    </button>
                    <span className="flex items-center justify-center">Age</span>
                    <button onClick={() => handleSort('dob')} className="flex items-center hover:text-teal-600 justify-center">
                        DOB <SortIcon name="dob" />
                    </button>
                    <span className="flex items-center justify-center">Added By</span>
                </div>
            </div>

            <div className="overflow-y-auto flex-1">
                {filteredAndSortedPatients.map((patient) => (
                    <div 
                        key={patient.id}
                        className="grid grid-cols-6 p-4 border-b hover:bg-teal-50 transition-colors"
                    >
                        <div className="col-span-2 flex items-center">
                            <User className="w-5 h-5 text-gray-400 mr-2" />
                            <p className="text-sm font-medium text-gray-800 truncate">{patient.name}</p>
                        </div>
                        <div className="text-center text-sm my-auto text-gray-700 truncate">{patient.condition}</div>
                        <div className="text-center text-sm my-auto text-gray-700">{calculateAge(patient.dob)}</div>
                        <div className="text-center text-sm my-auto text-gray-700">{patient.dob}</div>
                        <div className="text-center text-xs my-auto text-gray-500">
                           {patient.addedBy === userId ? 'You' : patient.addedBy.substring(0, 8) + '...'}
                        </div>
                    </div>
                ))}
                {filteredAndSortedPatients.length === 0 && (
                    <div className='text-center py-12'>
                        <p className="text-gray-500 text-lg">No matching records found.</p>
                        <button onClick={onOpenAddModal} className='mt-4 text-purple-600 hover:underline'>Click here to add a new patient.</button>
                    </div>
                )}
            </div>
        </div>
    );
};


const AlertsView = ({ criticalAlerts, onAcknowledge, onSelectPatient, selectedPatientId }) => {
    const selectedAlertPatient = criticalAlerts.find(a => a.id === selectedPatientId);
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" style={{ height: 'calc(100vh - 120px)' }}>
            <div className="lg:col-span-1 bg-white rounded-2xl shadow-lg flex flex-col overflow-hidden">
                <h3 className="text-xl font-semibold text-gray-800 p-6 border-b">
                    Critical Alerts ({criticalAlerts.length})
                </h3>
                <div className="overflow-y-auto flex-1 p-4 space-y-3">
                    {criticalAlerts.length > 0 ? (
                        criticalAlerts.sort((a,b) => b.riskScore - a.riskScore).map(alert => (
                            <div 
                                key={alert.id} 
                                className={`p-4 border-l-4 rounded-xl shadow-sm cursor-pointer transition-all ${
                                    alert.id === selectedPatientId ? 'bg-red-50 border-red-600 ring-2 ring-red-300' : 'bg-white border-red-400 hover:bg-red-50'
                                }`}
                                onClick={() => onSelectPatient(alert.id)}
                            >
                                <div className="flex justify-between items-start">
                                    <p className="font-semibold text-gray-800">{alert.name}</p>
                                    <span className="text-xs font-bold text-white bg-red-600 px-2 py-0.5 rounded-full">Score {alert.riskScore}</span>
                                </div>
                                <p className="text-sm text-gray-600 mt-1">
                                    <AlertTriangle className='w-4 h-4 inline mr-1 text-red-500'/> 
                                    {alert.vitals[alert.vitals.length - 1].notes.split('.')[0]}.
                                </p>
                                <div className="mt-3 flex justify-end">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onAcknowledge(alert.id, alert.name); }}
                                        className="px-3 py-1 text-xs font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700"
                                    >
                                        Acknowledge Alert
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-10 text-gray-500">No critical alerts at this time. <CheckCircle className='w-5 h-5 inline text-green-500'/></div>
                    )}
                </div>
            </div>
            <div className="lg:col-span-2 h-full">
                <PatientDetailView patient={selectedAlertPatient} onAction={() => {}} />
            </div>
        </div>
    );
};

const SettingsView = ({ thresholds, onThresholdChange, onSave }) => {
    return (
        <div className="bg-white rounded-2xl shadow-lg h-full p-8 flex flex-col">
            <h3 className="text-2xl font-semibold text-gray-800 mb-6 border-b pb-4">Risk Threshold Configuration</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                    <h4 className="text-xl font-medium text-purple-700">Alert System</h4>
                    <div className="p-4 border rounded-xl bg-red-50">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Critical Risk Score (Immediate Alert)</label>
                        <input
                            type="number"
                            value={thresholds.CRITICAL}
                            onChange={(e) => onThresholdChange('CRITICAL', parseInt(e.target.value) || 0)}
                            className="w-full p-2 border border-red-300 rounded-lg text-lg focus:ring-red-500 focus:border-red-500"
                        />
                        <p className="text-xs text-red-600 mt-1">Patients scoring above this require human intervention.</p>
                    </div>

                    <div className="p-4 border rounded-xl bg-yellow-50">
                        <label className="block text-sm font-medium text-gray-700 mb-2">High Risk Score (Daily Review)</label>
                        <input
                            type="number"
                            value={thresholds.HIGH}
                            onChange={(e) => onThresholdChange('HIGH', parseInt(e.target.value) || 0)}
                            className="w-full p-2 border border-yellow-300 rounded-lg text-lg focus:ring-yellow-500 focus:border-yellow-500"
                        />
                         <p className="text-xs text-yellow-600 mt-1">Patients scoring above this are tracked on the Dashboard.</p>
                    </div>

                    <button 
                        onClick={onSave}
                        className="w-full py-3 text-lg font-medium text-white bg-purple-600 rounded-xl hover:bg-purple-700 transition-colors shadow-lg"
                    >
                        Save Configuration
                    </button>
                </div>
                <div className="space-y-6">
                    <h4 className="text-xl font-medium text-purple-700">Operational Notes</h4>
                    <div className="p-4 border rounded-xl bg-gray-50">
                        <h5 className="font-semibold mb-2">Data Synchronization</h5>
                        <p className="text-sm text-gray-600">Patient Directory (`All Patients`) uses live Firebase data. Dashboard/Alerts use mock vital history.</p>
                        <p className='text-sm text-purple-500 mt-2'>*In a production system, all data would be unified in Firestore.*</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- MAIN APP COMPONENT ---
export default function Deom() {
  const [dashboardPatients, setDashboardPatients] = useState([]); // Mock patient data with vitals
  const [dbPatients, setDbPatients] = useState([]); // Firestore patient data (CRUD)
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState({ message: '', type: '' });
  const [riskThresholds, setRiskThresholds] = useState(INITIAL_THRESHOLDS);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Firebase States
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dbInstance, setDbInstance] = useState(null);
  const [userId, setUserId] = useState(null);

  // --- 1. FIREBASE INITIALIZATION & AUTHENTICATION ---
  useEffect(() => {
    let currentUserId = 'anonymous';

    // if (Object.keys(firebaseConfig).length === 0) {
    //     console.warn("Firebase config missing. Running in mock mode.");
    //     setDbInstance(null);
    //     setIsAuthReady(true);
    //     setIsLoading(false);
    //     setUserId('MOCK_USER');
    //     return;
    // }

    try {
        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);
        const auth = getAuth(app);
        setDbInstance(db);
        
        const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                try {
                    const credential = initialAuthToken 
                        ? await signInWithCustomToken(auth, initialAuthToken)
                        : await signInAnonymously(auth);
                    currentUserId = credential.user.uid;
                } catch (e) {
                    console.error("Auth Error:", e);
                    currentUserId = crypto.randomUUID(); 
                }
            } else {
                currentUserId = user.uid;
            }
            setUserId(currentUserId);
            setIsAuthReady(true);
            setIsLoading(false);
        });
        
        return () => unsubscribeAuth();
    } catch (e) {
        console.error("Firebase Initialization Error:", e);
        setUserId('ERROR_INIT');
        setIsAuthReady(true);
        setIsLoading(false);
    }
  }, []);

  // --- 2. INITIAL DATA LOAD & RISK CALCULATION (Dashboard Mock Data) ---
  useEffect(() => {
    const patientsWithScores = MOCK_PATIENT_DATA.map(patient => ({
      ...patient,
      riskScore: calculateRiskScore(patient),
    }));
    setDashboardPatients(patientsWithScores);
    
    if (patientsWithScores.length > 0) {
      const highestRiskPatient = [...patientsWithScores].sort((a, b) => b.riskScore - a.riskScore)[0];
      setSelectedPatientId(highestRiskPatient.id);
    }
  }, []);


  // --- 3. REAL-TIME DATA FETCHING (Firestore CRUD Patients) ---
  useEffect(() => {
    if (!isAuthReady || !dbInstance) return;

    // Public collection path for collaborative data
    const crudCollectionRef = collection(dbInstance, 'artifacts', appId, 'public', 'data', 'patients_crud');
    const q = query(crudCollectionRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const patientList = [];
      snapshot.forEach((doc) => {
        patientList.push({ id: doc.id, ...doc.data() });
      });
      setDbPatients(patientList);
    }, (err) => {
      console.error("Firestore CRUD error:", err);
      setNotification({ message: 'Failed to sync All Patients data.', type: 'alert' });
    });

    return () => unsubscribe();
  }, [isAuthReady, dbInstance]);

  // --- 4. DYNAMIC CALCULATIONS ---
  const highRiskPatients = useMemo(() => {
    return dashboardPatients.filter(p => p.riskScore > riskThresholds.HIGH);
  }, [dashboardPatients, riskThresholds.HIGH]);
  
  const criticalAlerts = useMemo(() => {
    return dashboardPatients.filter(p => p.riskScore > riskThresholds.CRITICAL);
  }, [dashboardPatients, riskThresholds.CRITICAL]);

  const alertsCount = criticalAlerts.length; 
  const pendingReviews = highRiskPatients.length; 
  const stablePatientCount = dashboardPatients.length - highRiskPatients.length;

  // 5. Filtering & Sorting for Dashboard View
  const sortedHighRiskPatients = useMemo(() => {
    const filtered = highRiskPatients.filter(patient => 
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.conditions.some(c => c.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    return filtered.sort((a, b) => b.riskScore - a.riskScore); 
  }, [highRiskPatients, searchTerm]);

  // 6. Action Handlers
  const handlePatientAction = (actionType, patientName) => {
    const message = actionType === 'message'
      ? `Simulating opening chat thread with ${patientName}...`
      : `Telehealth call scheduled with ${patientName} successfully.`;
    setNotification({ message, type: 'success' });
  };
  
  const handleAcknowledgeAlert = (patientId, patientName) => {
    setNotification({ 
        message: `Alert for ${patientName} acknowledged. Follow-up task created.`, 
        type: 'info' 
    });
  };
  
  const handleThresholdChange = useCallback((key, value) => {
    setRiskThresholds(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSaveSettings = () => {
      setNotification({
          message: `New thresholds saved! Critical: ${riskThresholds.CRITICAL}, High: ${riskThresholds.HIGH}.`,
          type: 'success'
      });
  };

  const handleOpenAddModal = () => {
    if (!dbInstance) {
        setNotification({ message: 'Database is not ready. Try again in a moment.', type: 'alert' });
        return;
    }
    setIsAddModalOpen(true);
  };
  
  // 7. Conditional Content Rendering
  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-purple-600 pt-32">
                <Loader2 size={48} className="animate-spin mb-4" />
                <p className="text-lg font-medium">Authenticating and connecting to the database...</p>
            </div>
        );
    }

    switch (currentView) {
      case 'dashboard':
        return (
          <>
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <StatCard title="Critical Alerts" value={alertsCount} icon={<AlertTriangle className="w-8 h-8 text-red-600" />} trend={alertsCount > 0 ? `+${alertsCount} critical today` : "Stable"} colorClass="bg-red-100"/>
              <StatCard title="Patients Needing Review" value={pendingReviews} icon={<FileText className="w-8 h-8 text-yellow-600" />} trend="2 new medium-risk changes" colorClass="bg-yellow-100"/>
              <StatCard title="Stable Patients" value={stablePatientCount} icon={<TrendingUp className="w-8 h-8 text-green-600" />} trend={`~${Math.round((stablePatientCount / dashboardPatients.length) * 100)}% of total cohort`} colorClass="bg-green-100"/>
            </div>
  
            {/* Main Dashboard Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" style={{ height: 'calc(100vh - 300px)' }}>
              <div className="lg:col-span-1 h-full flex flex-col bg-white rounded-2xl shadow-lg overflow-hidden">
                <h3 className="text-xl font-semibold text-gray-800 p-4 border-b">High/Critical Risk Patients</h3>
                <div className="overflow-y-auto flex-1 p-4 space-y-3">
                  {sortedHighRiskPatients.map((patient) => (
                    <PatientCard
                      key={patient.id}
                      patient={patient}
                      onSelect={() => setSelectedPatientId(patient.id)}
                      isSelected={patient.id === selectedPatientId}
                    />
                  ))}
                  {sortedHighRiskPatients.length === 0 && <div className="text-center py-10 text-gray-500">No high-risk patients match your search.</div>}
                </div>
              </div>
              <div className="lg:col-span-2 h-full">
                <PatientDetailView 
                  patient={dashboardPatients.find(p => p.id === selectedPatientId)} 
                  onAction={handlePatientAction}
                />
              </div>
            </div>
          </>
        );
      
      case 'patients':
        return (
          <AllPatientsView 
            dbPatients={dbPatients} 
            searchTerm={searchTerm} 
            userId={userId}
            onOpenAddModal={handleOpenAddModal}
          />
        );

      case 'alerts':
        return (
          <AlertsView 
            criticalAlerts={criticalAlerts}
            onAcknowledge={handleAcknowledgeAlert}
            onSelectPatient={setSelectedPatientId}
            selectedPatientId={selectedPatientId}
          />
        );

      case 'settings':
        return (
          <SettingsView 
            thresholds={riskThresholds}
            onThresholdChange={handleThresholdChange}
            onSave={handleSaveSettings}
          />
        );

      default:
        return null;
    }
  };


  return (
    <div className="flex h-screen bg-gray-100 font-inter">
      {/* Sidebar */}
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        alertsCount={alertsCount} 
        userId={userId}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col ml-64 h-screen">
        {/* Header */}
        <Header 
          searchTerm={searchTerm} 
          onSearchChange={setSearchTerm} 
          currentView={currentView}
          onAddPatient={handleOpenAddModal}
        />

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-8">
          {renderContent()}
        </main>
      </div>

      {/* Global Notification */}
      <Notification 
        message={notification.message} 
        type={notification.type} 
        onClose={() => setNotification({ message: '', type: '' })} 
      />

      {/* Add Patient Modal (Uses Firebase logic) */}
      <AddPatientModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        db={dbInstance}
        userId={userId}
      />
    </div>
  );
}