import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';
import { getLocalTodayISO, addDaysISO } from '../utils/whatsapp';

const STORAGE_KEYS = {
  patients: 'mediping_patients_v1',
  bills: 'mediping_bills_v1',
  reminders: 'mediping_reminders_v1',
};

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function seedDemoData() {
  if (!localStorage.getItem(STORAGE_KEYS.patients)) {
    const patients = [
      { id: 'p1', name: 'Ramesh Kumar', phone: '9840112233', conditionTag: 'Diabetes', createdAt: getLocalTodayISO() },
      { id: 'p2', name: 'Lakshmi Narayanan', phone: '9443223344', conditionTag: 'BP', createdAt: getLocalTodayISO() },
      { id: 'p3', name: 'Suresh Babu', phone: '9789334455', conditionTag: 'General', createdAt: getLocalTodayISO() },
    ];
    writeLocal(STORAGE_KEYS.patients, patients);

    const bills = [
      {
        id: 'b1',
        patientId: 'p1',
        patientName: 'Ramesh Kumar',
        patientPhone: '9840112233',
        items: [
          { name: 'Consultation Fee', qty: 1, price: 300 },
          { name: 'HbA1c / Sugar Strip', qty: 1, price: 150 },
        ],
        totalAmount: 450,
        paymentMode: 'UPI',
        billedAt: getLocalTodayISO(),
      },
    ];
    writeLocal(STORAGE_KEYS.bills, bills);

    const reminders = [
      {
        id: 'r1',
        patientId: 'p1',
        patientName: 'Ramesh Kumar',
        patientPhone: '9840112233',
        conditionTag: 'Diabetes',
        billId: 'b1',
        dueDate: getLocalTodayISO(),
        type: 'CHECKUP',
        status: 'PENDING',
      },
      {
        id: 'r2',
        patientId: 'p2',
        patientName: 'Lakshmi Narayanan',
        patientPhone: '9443223344',
        conditionTag: 'BP',
        billId: null,
        dueDate: addDaysISO(-2),
        type: 'REFILL',
        status: 'PENDING',
      },
      {
        id: 'r3',
        patientId: 'p3',
        patientName: 'Suresh Babu',
        patientPhone: '9789334455',
        conditionTag: 'General',
        billId: null,
        dueDate: addDaysISO(2),
        type: 'CHECKUP',
        status: 'PENDING',
      },
    ];
    writeLocal(STORAGE_KEYS.reminders, reminders);
  }
}

export async function fetchAllData() {
  if (!isFirebaseConfigured) {
    seedDemoData();
    return {
      patients: readLocal(STORAGE_KEYS.patients, []),
      bills: readLocal(STORAGE_KEYS.bills, []),
      reminders: readLocal(STORAGE_KEYS.reminders, []),
    };
  }

  const [pSnap, bSnap, rSnap] = await Promise.all([
    getDocs(query(collection(db, 'patients'), orderBy('createdAt', 'desc'))),
    getDocs(query(collection(db, 'bills'), orderBy('billedAt', 'desc'))),
    getDocs(query(collection(db, 'reminders'), orderBy('dueDate', 'asc'))),
  ]);

  return {
    patients: pSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    bills: bSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    reminders: rSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
  };
}

export async function createPatient(patientData) {
  if (!isFirebaseConfigured) {
    const patients = readLocal(STORAGE_KEYS.patients, []);
    const newPatient = {
      id: `p_${Date.now()}`,
      ...patientData,
      createdAt: getLocalTodayISO(),
    };
    writeLocal(STORAGE_KEYS.patients, [newPatient, ...patients]);
    return newPatient;
  }

  const ref = await addDoc(collection(db, 'patients'), {
    ...patientData,
    createdAt: serverTimestamp(),
  });
  return { id: ref.id, ...patientData, createdAt: getLocalTodayISO() };
}

export async function createBillAndReminder({ billData, reminderData }) {
  if (!isFirebaseConfigured) {
    const bills = readLocal(STORAGE_KEYS.bills, []);
    const newBill = {
      id: `b_${Date.now()}`,
      ...billData,
      billedAt: getLocalTodayISO(),
    };
    writeLocal(STORAGE_KEYS.bills, [newBill, ...bills]);

    let newReminder = null;
    if (reminderData) {
      const reminders = readLocal(STORAGE_KEYS.reminders, []);
      newReminder = {
        id: `r_${Date.now()}`,
        ...reminderData,
        billId: newBill.id,
        status: 'PENDING',
      };
      writeLocal(STORAGE_KEYS.reminders, [newReminder, ...reminders]);
    }
    return { newBill, newReminder };
  }

  const billRef = await addDoc(collection(db, 'bills'), {
    ...billData,
    billedAt: getLocalTodayISO(),
    createdAt: serverTimestamp(),
  });
  const newBill = { id: billRef.id, ...billData, billedAt: getLocalTodayISO() };

  let newReminder = null;
  if (reminderData) {
    const rRef = await addDoc(collection(db, 'reminders'), {
      ...reminderData,
      billId: billRef.id,
      status: 'PENDING',
      createdAt: serverTimestamp(),
    });
    newReminder = {
      id: rRef.id,
      ...reminderData,
      billId: billRef.id,
      status: 'PENDING',
    };
  }

  return { newBill, newReminder };
}

export async function updateReminderStatus(reminderId, status) {
  if (!isFirebaseConfigured) {
    const reminders = readLocal(STORAGE_KEYS.reminders, []).map((r) =>
      r.id === reminderId ? { ...r, status } : r
    );
    writeLocal(STORAGE_KEYS.reminders, reminders);
    return;
  }

  await updateDoc(doc(db, 'reminders', reminderId), { status });
}
