import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Navbar from './components/Navbar';
import RemindersDashboard from './components/RemindersDashboard';
import BillingView from './components/BillingView';
import PatientsView from './components/PatientsView';
import LoginView from './components/LoginView';
import { auth, isFirebaseConfigured } from './firebase';
import {
  fetchAllData,
  createPatient,
  createBillAndReminder,
  updateReminderStatus,
} from './services/dataService';

export default function App() {
  const clinicName = import.meta.env.VITE_CLINIC_NAME || 'AP Pharmacy';
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);

  const [activeTab, setActiveTab] = useState('reminders');
  const [patients, setPatients] = useState([]);
  const [bills, setBills] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isFirebaseConfigured && !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchAllData()
      .then((data) => {
        setPatients(data.patients);
        setBills(data.bills);
        setReminders(data.reminders);
      })
      .finally(() => setLoading(false));
  }, [user]);

  async function handleAddPatient(patientData) {
    const newPatient = await createPatient(patientData);
    setPatients((prev) => [newPatient, ...prev]);
    return newPatient;
  }

  async function handleCreateBill({
    existingPatient,
    newPatient,
    items,
    totalAmount,
    paymentMode,
    reminder,
  }) {
    let patient = existingPatient;
    if (!patient) {
      patient = await handleAddPatient(newPatient);
    }

    const billData = {
      patientId: patient.id,
      patientName: patient.name,
      patientPhone: patient.phone,
      items,
      totalAmount,
      paymentMode,
    };

    const reminderData = reminder
      ? {
          patientId: patient.id,
          patientName: patient.name,
          patientPhone: patient.phone,
          conditionTag: patient.conditionTag,
          dueDate: reminder.dueDate,
          type: reminder.type,
        }
      : null;

    const result = await createBillAndReminder({ billData, reminderData });
    setBills((prev) => [result.newBill, ...prev]);
    if (result.newReminder) {
      setReminders((prev) => [result.newReminder, ...prev]);
    }
    return result;
  }

  async function handleStatusChange(reminderId, status) {
    await updateReminderStatus(reminderId, status);
    setReminders((prev) =>
      prev.map((r) => (r.id === reminderId ? { ...r, status } : r))
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Checking session...
      </div>
    );
  }

  if (isFirebaseConfigured && !user) {
    return <LoginView clinicName={clinicName} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        clinicName={clinicName}
        isDemo={!isFirebaseConfigured}
        onLogout={isFirebaseConfigured ? () => signOut(auth) : null}
      />

      <main className="max-w-6xl mx-auto px-4 py-6">
        {loading ? (
          <div className="py-16 text-center text-slate-400 text-sm">
            Loading MediPing...
          </div>
        ) : activeTab === 'reminders' ? (
          <RemindersDashboard
            reminders={reminders}
            clinicName={clinicName}
            onStatusChange={handleStatusChange}
          />
        ) : activeTab === 'billing' ? (
          <BillingView
            patients={patients}
            bills={bills}
            clinicName={clinicName}
            onCreateBill={handleCreateBill}
          />
        ) : (
          <PatientsView patients={patients} onAddPatient={handleAddPatient} />
        )}
      </main>
    </div>
  );
}
