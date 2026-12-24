import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import RemindersDashboard from './components/RemindersDashboard';
import BillingView from './components/BillingView';
import PatientsView from './components/PatientsView';
import { isFirebaseConfigured } from './firebase';
import {
  fetchAllData,
  createPatient,
  createBillAndReminder,
  updateReminderStatus,
} from './services/dataService';

export default function App() {
  const clinicName = import.meta.env.VITE_CLINIC_NAME || 'AP Pharmacy';
  const [activeTab, setActiveTab] = useState('reminders');
  const [patients, setPatients] = useState([]);
  const [bills, setBills] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData()
      .then((data) => {
        setPatients(data.patients);
        setBills(data.bills);
        setReminders(data.reminders);
      })
      .finally(() => setLoading(false));
  }, []);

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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        clinicName={clinicName}
        isDemo={!isFirebaseConfigured}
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
