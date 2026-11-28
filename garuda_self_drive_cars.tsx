import React, { useState, useEffect, useMemo } from 'react';
import {
  Phone,
  MessageCircle,
  Car,
  ShieldCheck,
  Clock,
  MapPin,
  CheckCircle2,
  Calendar,
  Menu,
  X,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Users,
  Fuel,
  Settings,
  Snowflake,
  FileText,
  Lock,
  LogOut,
  Plus,
  Edit3,
  Trash2,
  Check,
  XCircle,
  AlertTriangle,
  Info,
  Search,
  Award,
  Headphones,
  KeyRound,
  Wallet,
  Compass,
  Upload,
  Eye,
  RefreshCw,
  PhoneCall,
  Bot,
  Send,
  History,
  ExternalLink
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

// ============================================================================
// FIREBASE INITIALIZATION (SAFE & OPTIONAL FALLBACK TO IN-MEMORY STATE)
// ============================================================================
let firebaseApp = null;
let auth = null;
let db = null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'garuda-self-drive-cars';

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const firebaseConfig = JSON.parse(__firebase_config);
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  }
} catch (err) {
  console.warn('Firebase initialization skipped or unavailable in preview:', err);
}

// ============================================================================
// INITIAL AUTHENTIC DATA (NO INVENTED PRICES OR FAKE REVIEWS)
// ============================================================================
const INITIAL_SETTINGS = {
  businessName: 'GARUDA SELF DRIVE CARS',
  tagline: 'Drive Your Freedom.',
  secondaryTagline: 'Explore More, Worry Less.',
  location: 'Proddatur, Kadapa District, Andhra Pradesh, India',
  phones: [
    '+91 88972 66134',
    '+91 70135 87544',
    '+91 86884 39325',
    '+91 99853 00780'
  ],
  whatsappNumber: '+91 88972 66134',
  whatsappNote: 'Primary WhatsApp contact (subject to owner verification)',
  rentalPolicy:
    'Self-Drive Only: Customers drive the rented vehicle themselves. A valid original Driving Licence (LMV) and government-issued Identity Proof (Aadhaar Card / Passport) are mandatory at the time of vehicle handover as per owner policy. Zero advance payment required online; rental terms and payment are settled directly upon confirmation.',
  aboutDescription:
    'GARUDA SELF DRIVE CARS is a premier self-drive car rental service based in Proddatur, Kadapa District, Andhra Pradesh. Built on trust, transparency, and total driving freedom, we provide well-maintained hatchbacks, sedans, and SUVs so you can travel with family, friends, or for business without driver restrictions.'
};

const INITIAL_CARS = [
  {
    id: 'car-brezza',
    model: 'Maruti Suzuki Brezza',
    category: 'Compact SUV',
    seating: 'Verify with Owner',
    fuelType: 'Verify with Owner',
    transmission: 'Verify with Owner',
    acInfo: 'Verify with Owner',
    specsVerified: false,
    availability: 'Available',
    enabled: true,
    image:
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
    description:
      'Popular compact SUV available with advertised 12-Hour and 24-Hour self-drive rental packages in Proddatur.'
  },
  {
    id: 'car-dzire',
    model: 'Maruti Suzuki Dzire',
    category: 'Sedan',
    seating: 'Verify with Owner',
    fuelType: 'Verify with Owner',
    transmission: 'Verify with Owner',
    acInfo: 'Verify with Owner',
    specsVerified: false,
    availability: 'Available',
    enabled: true,
    image:
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
    description:
      'Comfortable self-drive sedan ideal for city commutes and outstation family trips. Contact owner for exact variant specs and package rates.'
  },
  {
    id: 'car-ertiga',
    model: 'Maruti Suzuki Ertiga',
    category: 'MUV / Family',
    seating: 'Verify with Owner',
    fuelType: 'Verify with Owner',
    transmission: 'Verify with Owner',
    acInfo: 'Verify with Owner',
    specsVerified: false,
    availability: 'Available',
    enabled: true,
    image:
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
    description:
      'Spacious multi-utility vehicle suited for group travel and family journeys across Andhra Pradesh. Confirm exact variant specs and rates with owner.'
  },
  {
    id: 'car-innova',
    model: 'Toyota Innova',
    category: 'Premium MPV',
    seating: 'Verify with Owner',
    fuelType: 'Verify with Owner',
    transmission: 'Verify with Owner',
    acInfo: 'Verify with Owner',
    specsVerified: false,
    availability: 'Available',
    enabled: true,
    image:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
    description:
      'Trusted long-distance highway cruiser renowned for comfort and reliability. Exact specifications and rental rates provided by owner.'
  },
  {
    id: 'car-innova-crysta',
    model: 'Toyota Innova Crysta',
    category: 'Executive MPV',
    seating: 'Verify with Owner',
    fuelType: 'Verify with Owner',
    transmission: 'Verify with Owner',
    acInfo: 'Verify with Owner',
    specsVerified: false,
    availability: 'Available',
    enabled: true,
    image:
      'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=80',
    description:
      'Flagship executive self-drive MPV for premium family road trips and corporate travel. Contact owner to verify specifications and custom tariff.'
  }
];

const INITIAL_PACKAGES = [
  {
    id: 'pkg-brezza-12h',
    carId: 'car-brezza',
    carModel: 'Maruti Suzuki Brezza',
    name: 'BREZZA – 12 HOURS',
    durationLabel: '12 Hours',
    price: 1799,
    includedKm: 280,
    extraKmCharge: 15,
    active: true,
    notes: 'Ideal for day trips around Proddatur & Kadapa District.'
  },
  {
    id: 'pkg-brezza-24h',
    carId: 'car-brezza',
    carModel: 'Maruti Suzuki Brezza',
    name: 'BREZZA – 24 HOURS',
    durationLabel: '24 Hours',
    price: 2699,
    includedKm: 400,
    extraKmCharge: 14,
    active: true,
    notes: 'Full 24-hour self-drive freedom with extended 400 KM allowance.'
  }
];

const INITIAL_ADMINS = [
  {
    id: 'admin-owner-1',
    username: 'garuda.admin',
    password: 'Garuda@2026',
    role: 'Owner / Super Admin',
    name: 'Garuda Owner'
  }
];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================
const sanitizePhoneForTel = (phone) => {
  if (!phone) return '';
  return phone.replace(/[^+\d]/g, '');
};

const sanitizePhoneForWhatsApp = (phone) => {
  if (!phone) return '918897266134';
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('91') ? digits : `91${digits}`;
};

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return 'Contact Owner';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
};

const generateBookingRef = () => {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `GRD-${year}-${rand}`;
};

const checkDateOverlap = (startA, endA, startB, endB) => {
  if (!startA || !endA || !startB || !endB) return false;
  const a0 = new Date(startA).getTime();
  const a1 = new Date(endA).getTime();
  const b0 = new Date(startB).getTime();
  const b1 = new Date(endB).getTime();
  if (isNaN(a0) || isNaN(a1) || isNaN(b0) || isNaN(b1)) return false;
  return a0 < b1 && a1 > b0;
};

// ============================================================================
// GEMINI AI SERVICE (WITH EXPONENTIAL BACKOFF & GROUNDING)
// ============================================================================
const callGarudaGeminiAI = async ({ userPrompt, chatHistory = [], settings, cars, packages }) => {
  const apiKey = "";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const fleetSummary = cars
    .map(
      (c) =>
        `- ${c.model} (${c.category || 'Self-Drive'}): Availability=${c.availability}, Seating=${c.seating}, Fuel=${c.fuelType}, Transmission=${c.transmission}`
    )
    .join('\n');

  const packageSummary = packages
    .map(
      (p) =>
        `- ${p.name} (${p.carModel}): ₹${p.price} for ${p.durationLabel}, Includes ${p.includedKm} KM, Extra KM charge ₹${p.extraKmCharge}/KM`
    )
    .join('\n');

  const systemPrompt = `You are the official AI Self-Drive Concierge for ${settings.businessName} located in ${settings.location}.
Tagline: "${settings.tagline} ${settings.secondaryTagline}"

STRICT BUSINESS RULES YOU MUST FOLLOW:
1. SELF-DRIVE ONLY: Garuda rents cars for customers to drive themselves. We are NOT a driver-based taxi or cab service.
2. FLEET AVAILABLE:
${fleetSummary}
3. PUBLISHED RENTAL PACKAGES:
${packageSummary}
4. PRICING HONESTY: Never invent or guess prices for vehicles that do not have a published package above (such as Dzire, Ertiga, Innova, or Innova Crysta). State clearly that exact tariffs and variant specs for those models are confirmed directly by the owner via call (${settings.phones.join(', ')}) or WhatsApp (${settings.whatsappNumber}).
5. ZERO ADVANCE ONLINE PAYMENT: Customers do not pay online; they submit a booking request and settle payment directly with the owner after availability confirmation.
6. DOCUMENTS POLICY: Mention that a valid original Driving Licence (LMV) and government ID proof (Aadhaar/Passport) are required at vehicle pickup.
7. TRIP PLANNING: When asked about road trips from Proddatur (e.g., Gandikota, Belum Caves, Tirupati, Srisailam, Lepakshi, Ahobilam, Mahanandi, Hyderabad, Bengaluru), provide realistic round-trip distance estimates from Proddatur, recommend suitable vehicles/packages, and calculate if extra KM charges would apply on published Brezza packages.
Keep responses structured, helpful, concise, and friendly.`;

  const recentTurns = chatHistory.slice(-6).map((item) => ({
    role: item.role === 'model' ? 'model' : 'user',
    parts: [{ text: item.text }]
  }));

  const payload = {
    contents: [
      ...recentTurns,
      {
        role: 'user',
        parts: [{ text: userPrompt }]
      }
    ],
    tools: [{ google_search: {} }],
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    }
  };

  const maxRetries = 3;
  let delay = 1000;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        if (attempt < maxRetries && (response.status === 429 || response.status >= 500)) {
          await new Promise((res) => setTimeout(res, delay));
          delay *= 2;
          continue;
        }
        throw new Error(`AI service responded with status ${response.status}`);
      }

      const result = await response.json();
      const candidate = result.candidates?.[0];
      const text = candidate?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error('Empty response received from Gemini AI');
      }

      let sources = [];
      const groundingMetadata = candidate?.groundingMetadata;
      if (groundingMetadata?.groundingAttributions) {
        sources = groundingMetadata.groundingAttributions
          .map((attr) => ({
            uri: attr.web?.uri,
            title: attr.web?.title
          }))
          .filter((s) => s.uri && s.title);
      }

      return { text, sources };
    } catch (err) {
      if (attempt < maxRetries) {
        await new Promise((res) => setTimeout(res, delay));
        delay *= 2;
        continue;
      }
      throw err;
    }
  }
};

// ============================================================================
// BRAND COMPONENTS: GARUDA EAGLE LOGO & FALLBACK VEHICLE ILLUSTRATION
// ============================================================================
function GarudaLogo({ size = 'md' }) {
  const dims = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  return (
    <div
      className={`${dims} rounded-xl bg-gradient-to-br from-[#F5B800] via-[#FFD23F] to-[#B8860B] p-[2px] shadow-lg shadow-amber-500/20 flex-shrink-0`}
    >
      <div className="w-full h-full bg-[#061022] rounded-[10px] flex items-center justify-center relative overflow-hidden">
        <svg
          viewBox="0 0 64 64"
          className="w-4/5 h-4/5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Garuda Eagle Emblem"
        >
          {/* Left & Right Sweeping Eagle Wings */}
          <path
            d="M32 34L6 16C10 24 16 28 24 30L10 27C14 33 20 35 27 36L16 37C20 41 25 42 32 42"
            fill="url(#goldWingLeft)"
          />
          <path
            d="M32 34L58 16C54 24 48 28 40 30L54 27C50 33 44 35 37 36L48 37C44 41 39 42 32 42"
            fill="url(#goldWingRight)"
          />
          {/* Eagle Crest & Head */}
          <path
            d="M32 10L26 20L30 23L27 32L32 48L37 32L34 23L38 20L32 10Z"
            fill="#FFD23F"
          />
          <path
            d="M32 13L36 18L32 21L28 18L32 13Z"
            fill="#061022"
          />
          {/* Shield Base Accent */}
          <path
            d="M22 46L32 54L42 46"
            stroke="#F5B800"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="goldWingLeft" x1="6" y1="16" x2="32" y2="42" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFD23F" />
              <stop offset="1" stopColor="#D49B00" />
            </linearGradient>
            <linearGradient id="goldWingRight" x1="58" y1="16" x2="32" y2="42" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFD23F" />
              <stop offset="1" stopColor="#D49B00" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}

function VehicleImage({ src, alt, category, className = 'w-full h-52 object-cover' }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  if (!src || imgError) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#0B1D3A] via-[#061022] to-[#11284E] flex flex-col items-center justify-center p-4 text-center relative overflow-hidden`}
      >
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,#F5B800_1px,transparent_1px)] [background-size:16px_16px]" />
        <svg viewBox="0 0 240 90" className="w-44 h-20 mb-2" fill="none">
          <path
            d="M25 60H215M42 60L62 32C68 25 76 22 86 22H145C157 22 166 26 174 34L194 46C203 48 208 53 208 60"
            stroke="#F5B800"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="68" cy="62" r="14" fill="#061022" stroke="#FFD23F" strokeWidth="3.5" />
          <circle cx="68" cy="62" r="5" fill="#F5B800" />
          <circle cx="174" cy="62" r="14" fill="#061022" stroke="#FFD23F" strokeWidth="3.5" />
          <circle cx="174" cy="62" r="5" fill="#F5B800" />
          <path d="M84 26V42H148V26" stroke="#94A3B8" strokeWidth="2" />
        </svg>
        <span className="text-xs font-bold tracking-widest uppercase text-[#F5B800]">
          {category || 'Self-Drive Fleet'}
        </span>
        <span className="text-sm font-semibold text-white mt-0.5 line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setImgError(true)}
      className={className}
      loading="lazy"
    />
  );
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Navigation & UI state
  const [activePage, setActivePage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCarId, setSelectedCarId] = useState('car-brezza');
  const [preselectedPackageId, setPreselectedPackageId] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  // Firebase Auth User
  const [fbUser, setFbUser] = useState(null);

  // Core Application Data (Initialized with authentic Garuda defaults, synced with Firestore when available)
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [cars, setCars] = useState(INITIAL_CARS);
  const [packages, setPackages] = useState(INITIAL_PACKAGES);
  const [bookings, setBookings] = useState([]);
  const [adminUsers, setAdminUsers] = useState(INITIAL_ADMINS);

  // Admin Session State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [currentAdmin, setCurrentAdmin] = useState(null);

  // Saved Customer Booking Refs & Gemini AI History (Persisted in localStorage)
  const [savedCustomerBookings, setSavedCustomerBookings] = useState(() => {
    try {
      const raw = localStorage.getItem('garuda_customer_bookings_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [aiHistory, setAiHistory] = useState(() => {
    try {
      const raw = localStorage.getItem('garuda_ai_history_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('garuda_customer_bookings_v1', JSON.stringify(savedCustomerBookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedCustomerBookings]);

  useEffect(() => {
    try {
      localStorage.setItem('garuda_ai_history_v1', JSON.stringify(aiHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [aiHistory]);

  // Helper notification toast (replaces browser alert/confirm)
  const showNotification = (text, type = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((prev) => (prev && prev.text === text ? null : prev));
    }, 4500);
  };

  // --------------------------------------------------------------------------
  // STEP 1: FIREBASE AUTHENTICATION (RULE 3)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth initialization fallback:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
    });
    return () => unsubscribe();
  }, []);

  // --------------------------------------------------------------------------
  // STEP 2: FIRESTORE REAL-TIME SYNC (RULE 1 & RULE 2)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!db || !fbUser) return;

    const unsubCars = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'cars'),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setCars(list);
        } else {
          // Seed initial cars if collection is empty
          INITIAL_CARS.forEach((car) => {
            setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'cars', car.id), car).catch(
              () => {}
            );
          });
        }
      },
      (err) => console.warn('Cars listener error:', err)
    );

    const unsubPackages = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'rental_packages'),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setPackages(list);
        } else {
          INITIAL_PACKAGES.forEach((pkg) => {
            setDoc(
              doc(db, 'artifacts', appId, 'public', 'data', 'rental_packages', pkg.id),
              pkg
            ).catch(() => {});
          });
        }
      },
      (err) => console.warn('Packages listener error:', err)
    );

    const unsubBookings = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'bookings'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setBookings(list);
      },
      (err) => console.warn('Bookings listener error:', err)
    );

    const unsubSettings = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'business_settings'),
      (snap) => {
        if (!snap.empty) {
          const mainDoc = snap.docs.find((d) => d.id === 'main') || snap.docs[0];
          setSettings((prev) => ({ ...prev, ...mainDoc.data() }));
        } else {
          setDoc(
            doc(db, 'artifacts', appId, 'public', 'data', 'business_settings', 'main'),
            INITIAL_SETTINGS
          ).catch(() => {});
        }
      },
      (err) => console.warn('Settings listener error:', err)
    );

    const unsubAdmins = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'admin_users'),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setAdminUsers(list);
        } else {
          INITIAL_ADMINS.forEach((adm) => {
            setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'admin_users', adm.id), adm).catch(
              () => {}
            );
          });
        }
      },
      (err) => console.warn('Admins listener error:', err)
    );

    return () => {
      unsubCars();
      unsubPackages();
      unsubBookings();
      unsubSettings();
      unsubAdmins();
    };
  }, [fbUser]);

  // --------------------------------------------------------------------------
  // DATA MUTATION HANDLERS (SYNC BOTH LOCAL STATE & FIRESTORE)
  // --------------------------------------------------------------------------
  const handleCreateBooking = async (bookingPayload) => {
    const newBooking = {
      ...bookingPayload,
      id: bookingPayload.bookingRef,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    setBookings((prev) => [newBooking, ...prev]);
    setSavedCustomerBookings((prev) => [
      newBooking,
      ...prev.filter((item) => item.bookingRef !== newBooking.bookingRef)
    ]);

    if (db && fbUser) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'bookings', newBooking.id),
          newBooking
        );
      } catch (err) {
        console.warn('Firestore save booking warning:', err);
      }
    }
    return newBooking;
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus, adminNote = '') => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return false;

    // Prevent overlapping confirmed bookings for the same vehicle
    if (newStatus === 'Confirmed') {
      const targetStart = `${target.pickupDate}T${target.pickupTime}`;
      const targetEnd = `${target.returnDate}T${target.returnTime}`;

      const hasConflict = bookings.some(
        (other) =>
          other.id !== bookingId &&
          other.carId === target.carId &&
          other.status === 'Confirmed' &&
          checkDateOverlap(
            targetStart,
            targetEnd,
            `${other.pickupDate}T${other.pickupTime}`,
            `${other.returnDate}T${other.returnTime}`
          )
      );

      if (hasConflict) {
        showNotification(
          `Cannot confirm: ${target.carModel} already has an overlapping Confirmed booking for these dates/times.`,
          'error'
        );
        return false;
      }
    }

    const updatedFields = {
      status: newStatus,
      adminNote: adminNote || target.adminNote || '',
      updatedAt: new Date().toISOString()
    };

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...updatedFields } : b))
    );

    if (db && fbUser) {
      try {
        await updateDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'bookings', bookingId),
          updatedFields
        );
      } catch (err) {
        console.warn('Firestore update booking warning:', err);
      }
    }

    showNotification(`Booking ${target.bookingRef} marked as ${newStatus}.`);
    return true;
  };

  const handleSaveCar = async (carData, isEdit = false) => {
    const id = isEdit && carData.id ? carData.id : `car-${Date.now()}`;
    const record = { ...carData, id };

    setCars((prev) =>
      isEdit ? prev.map((c) => (c.id === id ? record : c)) : [...prev, record]
    );

    if (db && fbUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'cars', id), record);
      } catch (err) {
        console.warn('Firestore save car warning:', err);
      }
    }
    showNotification(isEdit ? `${record.model} updated.` : `${record.model} added to fleet.`);
  };

  const handleDeleteCar = async (carId) => {
    setCars((prev) => prev.filter((c) => c.id !== carId));
    if (db && fbUser) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'cars', carId));
      } catch (err) {
        console.warn('Firestore delete car warning:', err);
      }
    }
    showNotification('Vehicle removed from fleet.');
  };

  const handleSavePackage = async (pkgData, isEdit = false) => {
    const id = isEdit && pkgData.id ? pkgData.id : `pkg-${Date.now()}`;
    const record = { ...pkgData, id };

    setPackages((prev) =>
      isEdit ? prev.map((p) => (p.id === id ? record : p)) : [...prev, record]
    );

    if (db && fbUser) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'rental_packages', id),
          record
        );
      } catch (err) {
        console.warn('Firestore save package warning:', err);
      }
    }
    showNotification(isEdit ? 'Rental package updated.' : 'New rental package added.');
  };

  const handleDeletePackage = async (pkgId) => {
    setPackages((prev) => prev.filter((p) => p.id !== pkgId));
    if (db && fbUser) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'rental_packages', pkgId));
      } catch (err) {
        console.warn('Firestore delete package warning:', err);
      }
    }
    showNotification('Rental package removed.');
  };

  const handleSaveSettings = async (updatedSettings) => {
    setSettings(updatedSettings);
    if (db && fbUser) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'business_settings', 'main'),
          updatedSettings
        );
      } catch (err) {
        console.warn('Firestore save settings warning:', err);
      }
    }
    showNotification('Business settings saved successfully.');
  };

  // Navigation helper with smooth scroll to top
  const navigateTo = (page, options = {}) => {
    if (options.carId) setSelectedCarId(options.carId);
    if (options.packageId !== undefined) setPreselectedPackageId(options.packageId);
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleCars = useMemo(() => cars.filter((c) => c.enabled !== false), [cars]);
  const activePackages = useMemo(() => packages.filter((p) => p.active !== false), [packages]);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'cars', label: 'Our Cars' },
    { id: 'packages', label: 'Rental Packages' },
    { id: 'book', label: 'Book Now' },
    { id: 'ai-assistant', label: 'Garuda AI' },
    { id: 'history', label: 'My Bookings' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact Us' }
  ];

  // WhatsApp direct link helper
  const buildWhatsAppUrl = (customText) => {
    const waDigits = sanitizePhoneForWhatsApp(settings.whatsappNumber);
    const defaultText =
      customText ||
      `Hello ${settings.businessName}, I would like to inquire about renting a self-drive car in Proddatur.`;
    return `https://wa.me/${waDigits}?text=${encodeURIComponent(defaultText)}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 font-sans selection:bg-[#F5B800] selection:text-[#061022]">
      {/* GLOBAL TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-20 right-4 left-4 sm:left-auto sm:w-96 z-50 animate-fade-in">
          <div
            className={`rounded-xl p-4 shadow-2xl border flex items-start gap-3 ${
              toastMessage.type === 'error'
                ? 'bg-red-950 text-white border-red-700'
                : 'bg-[#061022] text-white border-[#F5B800]'
            }`}
          >
            {toastMessage.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#F5B800] flex-shrink-0 mt-0.5" />
            )}
            <p className="text-sm font-medium leading-snug flex-1">{toastMessage.text}</p>
            <button
              onClick={() => setToastMessage(null)}
              className="text-slate-400 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* TOP UTILITY BAR */}
      <div className="bg-[#040914] text-slate-300 border-b border-slate-800/80 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#F5B800] font-semibold">
              <KeyRound className="w-3.5 h-3.5" />
              100% SELF-DRIVE CAR RENTALS (NO DRIVER)
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-[#F5B800]" />
              {settings.location}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={`tel:${sanitizePhoneForTel(settings.phones[0])}`}
              className="inline-flex items-center gap-1 text-white hover:text-[#F5B800] font-medium transition"
            >
              <Phone className="w-3 h-3 text-[#F5B800]" />
              {settings.phones[0]}
            </a>
            <span className="text-slate-600">|</span>
            <button
              onClick={() => navigateTo('admin')}
              className={`inline-flex items-center gap-1 font-semibold transition ${
                activePage === 'admin'
                  ? 'text-[#F5B800]'
                  : 'text-slate-300 hover:text-[#F5B800]'
              }`}
            >
              <Lock className="w-3 h-3" />
              {isAdminAuthenticated ? 'Owner Dashboard' : 'Owner Login'}
            </button>
          </div>
        </div>
      </div>

      {/* MAIN NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#061022]/95 backdrop-blur-md border-b border-slate-800 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo */}
            <button
              onClick={() => navigateTo('home')}
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <GarudaLogo size="md" />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white group-hover:text-[#F5B800] transition">
                    GARUDA
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-[#F5B800]/15 text-[#F5B800] border border-[#F5B800]/30">
                    Self Drive
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 tracking-wide">
                  {settings.tagline}
                </p>
              </div>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive =
                  activePage === item.id ||
                  (item.id === 'cars' && activePage === 'car-details');
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#F5B800] text-[#061022] shadow-md shadow-amber-500/20'
                        : 'text-slate-200 hover:text-[#F5B800] hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Desktop Action CTAs */}
            <div className="hidden md:flex items-center gap-3">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
              <button
                onClick={() => navigateTo('book')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] hover:from-[#FFD23F] hover:to-[#F5B800] text-[#061022] text-sm font-extrabold transition shadow-lg shadow-amber-500/25"
              >
                <span>Book Your Car</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#08162E] border-t border-slate-800 px-4 pt-3 pb-6 space-y-2 shadow-2xl">
            {navItems.map((item) => {
              const isActive =
                activePage === item.id ||
                (item.id === 'cars' && activePage === 'car-details');
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold flex items-center justify-between ${
                    isActive
                      ? 'bg-[#F5B800] text-[#061022]'
                      : 'text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>
              );
            })}
            <button
              onClick={() => navigateTo('admin')}
              className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold flex items-center justify-between ${
                activePage === 'admin'
                  ? 'bg-[#F5B800] text-[#061022]'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#F5B800]" />
                Admin Dashboard
              </span>
              <ChevronRight className="w-4 h-4 opacity-70" />
            </button>

            <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-2">
              <a
                href={`tel:${sanitizePhoneForTel(settings.phones[0])}`}
                className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-white/10 text-white font-semibold text-sm"
              >
                <Phone className="w-4 h-4 text-[#F5B800]" />
                Call Now
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ==================================================================== */}
      {/* PAGE ROUTER (SWITCH / CASE)                                          */}
      {/* ==================================================================== */}
      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            settings={settings}
            cars={visibleCars}
            packages={activePackages}
            navigateTo={navigateTo}
            buildWhatsAppUrl={buildWhatsAppUrl}
          />
        )}

        {activePage === 'cars' && (
          <OurCarsPage
            settings={settings}
            cars={visibleCars}
            packages={activePackages}
            navigateTo={navigateTo}
            buildWhatsAppUrl={buildWhatsAppUrl}
          />
        )}

        {activePage === 'car-details' && (
          <CarDetailsPage
            settings={settings}
            cars={visibleCars}
            selectedCarId={selectedCarId}
            setSelectedCarId={setSelectedCarId}
            packages={activePackages}
            navigateTo={navigateTo}
            buildWhatsAppUrl={buildWhatsAppUrl}
          />
        )}

        {activePage === 'packages' && (
          <RentalPackagesPage
            settings={settings}
            cars={visibleCars}
            packages={activePackages}
            navigateTo={navigateTo}
            buildWhatsAppUrl={buildWhatsAppUrl}
          />
        )}

        {activePage === 'book' && (
          <BookNowPage
            settings={settings}
            cars={visibleCars}
            packages={activePackages}
            bookings={bookings}
            initialCarId={selectedCarId}
            initialPackageId={preselectedPackageId}
            onCreateBooking={handleCreateBooking}
            buildWhatsAppUrl={buildWhatsAppUrl}
            navigateTo={navigateTo}
          />
        )}

        {activePage === 'about' && (
          <AboutUsPage
            settings={settings}
            navigateTo={navigateTo}
            buildWhatsAppUrl={buildWhatsAppUrl}
          />
        )}

        {activePage === 'contact' && (
          <ContactUsPage
            settings={settings}
            navigateTo={navigateTo}
            buildWhatsAppUrl={buildWhatsAppUrl}
          />
        )}

        {activePage === 'ai-assistant' && (
          <GarudaAIAssistantPage
            settings={settings}
            cars={visibleCars}
            packages={activePackages}
            aiHistory={aiHistory}
            setAiHistory={setAiHistory}
            navigateTo={navigateTo}
            buildWhatsAppUrl={buildWhatsAppUrl}
          />
        )}

        {activePage === 'history' && (
          <BookingHistoryPage
            settings={settings}
            bookings={bookings}
            savedCustomerBookings={savedCustomerBookings}
            navigateTo={navigateTo}
            buildWhatsAppUrl={buildWhatsAppUrl}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboardPage
            isAuthenticated={isAdminAuthenticated}
            currentAdmin={currentAdmin}
            adminUsers={adminUsers}
            onLogin={(adminObj) => {
              setIsAdminAuthenticated(true);
              setCurrentAdmin(adminObj);
              showNotification(`Welcome back, ${adminObj.name || adminObj.username}!`);
            }}
            onLogout={() => {
              setIsAdminAuthenticated(false);
              setCurrentAdmin(null);
              showNotification('Logged out of Admin Dashboard.');
            }}
            bookings={bookings}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            cars={cars}
            onSaveCar={handleSaveCar}
            onDeleteCar={handleDeleteCar}
            packages={packages}
            onSavePackage={handleSavePackage}
            onDeletePackage={handleDeletePackage}
            settings={settings}
            onSaveSettings={handleSaveSettings}
            buildWhatsAppUrl={buildWhatsAppUrl}
          />
        )}
      </main>

      {/* ==================================================================== */}
      {/* FLOATING WHATSAPP ACTION BUTTON ON ALL PAGES                         */}
      {/* ==================================================================== */}
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Garuda Self Drive Cars on WhatsApp"
        className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-500 text-white pl-4 pr-4 py-3.5 rounded-full shadow-2xl shadow-emerald-950/40 border-2 border-white/20 transition-all duration-300 hover:scale-105"
      >
        <MessageCircle className="w-6 h-6 fill-white text-emerald-600" />
        <span className="hidden sm:inline font-bold text-sm tracking-wide">
          WhatsApp Garuda
        </span>
      </a>

      {/* ==================================================================== */}
      {/* PREMIUM BRAND FOOTER                                                 */}
      {/* ==================================================================== */}
      <footer className="bg-[#050C1A] text-slate-300 border-t border-slate-800">
        {/* Top Call Bar */}
        <div className="bg-gradient-to-r from-[#0A1931] via-[#10274D] to-[#0A1931] border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#F5B800]">
                  24/7 Direct Owner Assistance • Proddatur
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  Need a Self-Drive Car Right Now? Tap Any Number to Call Directly
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full lg:w-auto">
                {settings.phones.map((phone, idx) => (
                  <a
                    key={idx}
                    href={`tel:${sanitizePhoneForTel(phone)}`}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#061022] hover:bg-[#F5B800] text-white hover:text-[#061022] border border-[#F5B800]/40 font-bold text-sm transition"
                  >
                    <PhoneCall className="w-4 h-4 text-[#F5B800] group-hover:text-[#061022]" />
                    <span>{phone}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <GarudaLogo size="md" />
                <div>
                  <h4 className="text-lg font-extrabold text-white tracking-tight">
                    {settings.businessName}
                  </h4>
                  <p className="text-xs text-[#F5B800] font-semibold">{settings.tagline}</p>
                </div>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                {settings.secondaryTagline} Rent well-maintained self-drive cars in Proddatur,
                Kadapa District. No driver, no advance online payment—complete freedom on your terms.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5B800]/10 border border-[#F5B800]/30 text-xs font-semibold text-[#F5B800]">
                <ShieldCheck className="w-4 h-4" />
                Self-Drive Only • Valid DL Required
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                Quick Navigation
              </h5>
              <ul className="space-y-2.5 text-sm">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => navigateTo(item.id)}
                      className="text-slate-400 hover:text-[#F5B800] transition inline-flex items-center gap-1.5"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-[#F5B800]" />
                      {item.label}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    onClick={() => navigateTo('admin')}
                    className="text-slate-400 hover:text-[#F5B800] transition inline-flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#F5B800]" />
                    Owner Admin Dashboard
                  </button>
                </li>
              </ul>
            </div>

            {/* Our Fleet */}
            <div>
              <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                Self-Drive Fleet
              </h5>
              <ul className="space-y-2.5 text-sm">
                {visibleCars.map((car) => (
                  <li key={car.id}>
                    <button
                      onClick={() => navigateTo('car-details', { carId: car.id })}
                      className="text-slate-400 hover:text-[#F5B800] transition inline-flex items-center gap-1.5"
                    >
                      <Car className="w-3.5 h-3.5 text-[#F5B800]" />
                      {car.model}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact & Location */}
            <div className="space-y-3">
              <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                Location & Contact
              </h5>
              <div className="flex items-start gap-2.5 text-sm text-slate-300">
                <MapPin className="w-4 h-4 text-[#F5B800] flex-shrink-0 mt-1" />
                <span>{settings.location}</span>
              </div>
              <div className="space-y-1.5 pt-1">
                {settings.phones.map((phone, i) => (
                  <a
                    key={i}
                    href={`tel:${sanitizePhoneForTel(phone)}`}
                    className="flex items-center gap-2 text-sm text-slate-300 hover:text-[#F5B800] transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#F5B800]" />
                    <span>{phone}</span>
                  </a>
                ))}
              </div>
              <div className="pt-2">
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/40 text-xs font-bold transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp: {settings.whatsappNumber}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {settings.businessName}. All rights reserved.
            </p>
            <p>
              Self-Drive Car Rentals • Proddatur, Kadapa District, Andhra Pradesh
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ============================================================================
// SHARED COMPONENT: VEHICLE CARD
// ============================================================================
function VehicleCard({ car, packages, navigateTo }) {
  const carPackages = packages.filter((p) => p.carId === car.id || p.carId === 'all');
  const lowestPrice =
    carPackages.length > 0 ? Math.min(...carPackages.map((p) => Number(p.price))) : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group">
      {/* Top Image & Badges */}
      <div className="relative overflow-hidden bg-[#061022]">
        <VehicleImage
          src={car.image}
          alt={car.model}
          category={car.category}
          className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061022]/90 via-transparent to-black/30" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-lg bg-[#061022]/90 text-[#F5B800] border border-[#F5B800]/40 text-[11px] font-bold uppercase tracking-wider">
            Self-Drive
          </span>
          {car.category && (
            <span className="px-2.5 py-1 rounded-lg bg-white/90 text-[#061022] text-[11px] font-bold">
              {car.category}
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3">
          <span
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
              car.availability === 'Available'
                ? 'bg-emerald-500/90 text-white'
                : 'bg-amber-500/90 text-[#061022]'
            }`}
          >
            {car.availability || 'Available'}
          </span>
        </div>

        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-white leading-tight">{car.model}</h3>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Specifications Grid */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Vehicle Specifications
            </span>
            {!car.specsVerified && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                Verify with Owner
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
              <Users className="w-4 h-4 text-[#0A1931] flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400">Seating</p>
                <p className="font-semibold text-slate-800 truncate">{car.seating}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
              <Fuel className="w-4 h-4 text-[#0A1931] flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400">Fuel Type</p>
                <p className="font-semibold text-slate-800 truncate">{car.fuelType}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
              <Settings className="w-4 h-4 text-[#0A1931] flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400">Transmission</p>
                <p className="font-semibold text-slate-800 truncate">{car.transmission}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
              <Snowflake className="w-4 h-4 text-[#0A1931] flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400">AC Info</p>
                <p className="font-semibold text-slate-800 truncate">{car.acInfo}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Rental Packages & Price */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">Rental Packages</span>
            {lowestPrice !== null ? (
              <span className="text-sm font-extrabold text-[#061022]">
                From <span className="text-base text-amber-600">{formatCurrency(lowestPrice)}</span>
              </span>
            ) : (
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                Quote on Request
              </span>
            )}
          </div>

          {carPackages.length > 0 ? (
            <div className="space-y-1.5">
              {carPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-[#061022]/5 border border-[#061022]/10"
                >
                  <span className="font-semibold text-[#061022]">{pkg.durationLabel}</span>
                  <span className="font-bold text-slate-800">
                    {formatCurrency(pkg.price)} ({pkg.includedKm} KM)
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              Custom 12-Hr / 24-Hr self-drive packages confirmed directly by owner.
            </p>
          )}
        </div>

        {/* Card Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={() => navigateTo('car-details', { carId: car.id })}
            className="py-2.5 px-3 rounded-xl border-2 border-[#061022] text-[#061022] hover:bg-[#061022] hover:text-white font-bold text-xs sm:text-sm transition text-center"
          >
            View Details
          </button>
          <button
            onClick={() =>
              navigateTo('book', {
                carId: car.id,
                packageId: carPackages[0]?.id || 'custom'
              })
            }
            className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] hover:from-[#FFD23F] hover:to-[#F5B800] text-[#061022] font-extrabold text-xs sm:text-sm transition shadow-md text-center"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 1: HOME PAGE
// ============================================================================
function HomePage({ settings, cars, packages, navigateTo, buildWhatsAppUrl }) {
  const highlights = [
    {
      icon: Car,
      title: 'Wide Range of Cars',
      desc: 'Choose from compact SUVs, sedans, and spacious family MPVs suited for every journey.'
    },
    {
      icon: Wallet,
      title: 'Affordable Rental Rates',
      desc: 'Transparent self-drive packages with clear KM allowances and zero hidden charges.'
    },
    {
      icon: ShieldCheck,
      title: 'Well Maintained Vehicles',
      desc: 'Clean, regularly serviced, and safety-checked vehicles ready for your road trip.'
    },
    {
      icon: Headphones,
      title: '24/7 Customer Support',
      desc: 'Direct owner phone and WhatsApp assistance in Proddatur whenever you need help.'
    }
  ];

  const whyChooseGaruda = [
    {
      icon: ShieldCheck,
      title: 'Well Maintained Cars',
      desc: 'Inspected and sanitized vehicles ensuring smooth performance on city and highway roads.'
    },
    {
      icon: Award,
      title: 'Safe and Reliable Vehicles',
      desc: 'Dependable cars you can trust for family pilgrimages, weddings, and business travel.'
    },
    {
      icon: Clock,
      title: 'Flexible Rental Plans',
      desc: 'Convenient 12-hour, 24-hour, and multi-day self-drive durations tailored to your schedule.'
    },
    {
      icon: Wallet,
      title: 'Affordable Pricing',
      desc: 'Competitive local tariffs with no advance online payment required to submit a booking.'
    },
    {
      icon: CheckCircle2,
      title: 'Easy Booking',
      desc: 'Reserve online in under a minute or send your trip details straight to our WhatsApp.'
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      desc: 'Four direct contact numbers in Proddatur for rapid booking confirmation and road support.'
    },
    {
      icon: Compass,
      title: 'Self-Drive Freedom',
      desc: 'Be your own driver—enjoy total privacy, spontaneous stops, and complete control.'
    }
  ];

  const steps = [
    {
      num: '01',
      title: 'Explore Available Cars.',
      desc: 'Browse our self-drive fleet including Maruti Suzuki Brezza, Dzire, Ertiga, Innova, and Innova Crysta.'
    },
    {
      num: '02',
      title: 'Choose Your Vehicle and Rental Package.',
      desc: 'Pick your preferred car and select a 12-Hour, 24-Hour, or custom self-drive package.'
    },
    {
      num: '03',
      title: 'Submit Your Booking Request.',
      desc: 'Fill in your pickup dates and contact details—no online advance payment is needed.'
    },
    {
      num: '04',
      title: 'Receive Confirmation from Garuda.',
      desc: 'Our Proddatur team calls or WhatsApps you to confirm availability and finalize handover.'
    }
  ];

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative bg-[#061022] text-white overflow-hidden">
        {/* Background Highway Image with Deep Navy & Golden Overlay */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1920&q=80"
            alt="Premium Self-Drive Highway Experience"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#040914] via-[#061022]/95 to-[#0A1931]/80" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#F5B800]/10 blur-3xl pointer-events-none" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5B800]/15 border border-[#F5B800]/40 text-[#F5B800] text-xs sm:text-sm font-bold tracking-wide">
                <Sparkles className="w-4 h-4" />
                <span>PRODDATUR’S PREMIER SELF-DRIVE CAR RENTAL</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">
                Drive Your Freedom with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5B800] via-[#FFD23F] to-[#F5B800]">
                  Garuda
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-200 font-medium max-w-2xl leading-relaxed">
                Explore More, Worry Less. Rent Your Favourite Car in Proddatur.
              </p>

              <p className="text-sm sm:text-base text-slate-400 max-w-xl leading-relaxed">
                100% self-drive car rentals across Proddatur & Kadapa District. Take the wheel
                yourself with transparent packages, zero advance online payment, and direct owner
                support.
              </p>

              {/* 3 Required Hero Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={() => navigateTo('cars')}
                  className="px-6 py-4 rounded-xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] hover:from-[#FFD23F] hover:to-[#F5B800] text-[#061022] font-extrabold text-sm sm:text-base shadow-xl shadow-amber-500/25 transition inline-flex items-center gap-2"
                >
                  <Car className="w-5 h-5" />
                  <span>Explore Our Cars</span>
                </button>

                <button
                  onClick={() => navigateTo('book')}
                  className="px-6 py-4 rounded-xl bg-white text-[#061022] hover:bg-slate-100 font-extrabold text-sm sm:text-base shadow-lg transition inline-flex items-center gap-2"
                >
                  <Calendar className="w-5 h-5 text-[#0A1931]" />
                  <span>Book Your Car</span>
                </button>

                <button
                  onClick={() => navigateTo('contact')}
                  className="px-6 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-sm sm:text-base transition inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-[#F5B800]" />
                  <span>Contact Us</span>
                </button>

                <button
                  onClick={() => navigateTo('ai-assistant')}
                  className="px-5 py-4 rounded-xl bg-[#0B1D3A] hover:bg-[#132C54] text-[#F5B800] border border-[#F5B800]/50 font-bold text-sm sm:text-base transition inline-flex items-center gap-2 shadow-lg"
                >
                  <Bot className="w-5 h-5" />
                  <span>Garuda AI Trip Planner</span>
                </button>
              </div>

              {/* Direct Call Strip */}
              <div className="pt-4 border-t border-slate-800/90">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Instant Direct Call Lines (Proddatur):
                </p>
                <div className="flex flex-wrap gap-2">
                  {settings.phones.map((phone, i) => (
                    <a
                      key={i}
                      href={`tel:${sanitizePhoneForTel(phone)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1D3A] hover:bg-[#F5B800] text-slate-200 hover:text-[#061022] border border-slate-700 hover:border-[#F5B800] text-xs font-bold transition"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#F5B800] group-hover:text-[#061022]" />
                      {phone}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Hero Right Feature Card (Advertised Brezza Highlight) */}
            <div className="lg:col-span-5">
              <div className="bg-gradient-to-b from-[#0D2142] to-[#061022] rounded-3xl p-6 sm:p-7 border border-[#F5B800]/40 shadow-2xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-[#F5B800] text-[#061022] text-xs font-black uppercase tracking-wider">
                    Featured Self-Drive Offer
                  </span>
                  <span className="text-xs text-slate-300 font-semibold">No Driver • Self-Drive</span>
                </div>

                <div className="rounded-2xl overflow-hidden mb-5 border border-white/10">
                  <VehicleImage
                    src={cars.find((c) => c.id === 'car-brezza')?.image}
                    alt="Maruti Suzuki Brezza Self Drive"
                    category="Compact SUV"
                    className="w-full h-48 object-cover"
                  />
                </div>

                <h2 className="text-2xl font-extrabold text-white">Maruti Suzuki Brezza</h2>
                <p className="text-xs text-slate-300 mt-1">
                  Available in Proddatur • Drive Yourself with Total Freedom
                </p>

                <div className="grid grid-cols-2 gap-3 my-5">
                  {packages
                    .filter((p) => p.carId === 'car-brezza')
                    .slice(0, 2)
                    .map((pkg) => (
                      <div
                        key={pkg.id}
                        className="p-3.5 rounded-2xl bg-[#040914]/80 border border-[#F5B800]/30"
                      >
                        <p className="text-[11px] font-bold uppercase text-[#F5B800]">
                          {pkg.durationLabel}
                        </p>
                        <p className="text-2xl font-black text-white mt-0.5">
                          {formatCurrency(pkg.price)}
                        </p>
                        <p className="text-xs text-slate-300 mt-1">
                          Includes <strong className="text-white">{pkg.includedKm} KM</strong>
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Extra: ₹{pkg.extraKmCharge}/KM
                        </p>
                      </div>
                    ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    onClick={() => navigateTo('book', { carId: 'car-brezza' })}
                    className="flex-1 py-3.5 px-4 rounded-xl bg-[#F5B800] hover:bg-[#FFD23F] text-[#061022] font-extrabold text-sm transition text-center shadow-lg"
                  >
                    Book Brezza Now
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      'Hello Garuda Self Drive Cars, I want to book the Maruti Suzuki Brezza in Proddatur.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOUR HIGHLIGHT CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-lg hover:shadow-xl transition"
              >
                <div className="w-12 h-12 rounded-xl bg-[#061022] text-[#F5B800] flex items-center justify-center mb-4 shadow-md">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-extrabold text-[#061022]">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* OUR CAR COLLECTION PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Self-Drive Fleet in Proddatur
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#061022] mt-1">
              Our Car Collection
            </h2>
            <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
              Select from our range of self-drive cars. Exact specifications and custom tariffs for
              non-packaged models are verified directly by the owner upon request.
            </p>
          </div>
          <button
            onClick={() => navigateTo('cars')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#061022] hover:bg-[#102547] text-white font-bold text-sm transition self-start md:self-auto"
          >
            <span>View Full Fleet</span>
            <ArrowRight className="w-4 h-4 text-[#F5B800]" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {cars.map((car) => (
            <VehicleCard
              key={car.id}
              car={car}
              packages={packages}
              navigateTo={navigateTo}
            />
          ))}
        </div>
      </section>

      {/* ADVERTISED RENTAL PACKAGES SECTION */}
      <section className="bg-[#061022] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#F5B800]">
              Transparent Self-Drive Tariffs
            </span>
            <h2 className="text-3xl sm:text-4xl font-black mt-2">
              Rental Packages & Pricing
            </h2>
            <p className="text-slate-300 mt-3 text-sm sm:text-base">
              Clear kilometre allowances and straightforward extra-KM charges. Zero advance
              payment required to request a booking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-3xl bg-gradient-to-b from-[#0D2142] to-[#08152C] border-2 border-[#F5B800]/50 p-7 sm:p-8 flex flex-col justify-between shadow-2xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-[#F5B800] text-[#061022] text-xs font-black uppercase tracking-wider">
                      {pkg.durationLabel}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">
                      Self-Drive Package
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-white">{pkg.name}</h3>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-black text-[#F5B800]">
                      {formatCurrency(pkg.price)}
                    </span>
                    <span className="text-sm text-slate-400">/ {pkg.durationLabel}</span>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm border-t border-slate-700/80 pt-5">
                    <li className="flex items-center justify-between">
                      <span className="text-slate-300">Included Distance</span>
                      <span className="font-extrabold text-white">{pkg.includedKm} KM</span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span className="text-slate-300">Extra Distance Charge</span>
                      <span className="font-extrabold text-[#F5B800]">
                        ₹{pkg.extraKmCharge}/KM
                      </span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span className="text-slate-300">Driver Included?</span>
                      <span className="font-bold text-emerald-400">No (100% Self-Drive)</span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span className="text-slate-300">Advance Online Payment</span>
                      <span className="font-bold text-emerald-400">₹0 Required</span>
                    </li>
                  </ul>
                </div>

                <button
                  onClick={() =>
                    navigateTo('book', {
                      carId: pkg.carId === 'all' ? cars[0]?.id : pkg.carId,
                      packageId: pkg.id
                    })
                  }
                  className="mt-7 w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] hover:from-[#FFD23F] hover:to-[#F5B800] text-[#061022] font-extrabold text-sm sm:text-base transition shadow-lg"
                >
                  Select Package & Request Booking
                </button>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              onClick={() => navigateTo('packages')}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#F5B800] hover:underline"
            >
              <span>See Package Details & Other Vehicle Tariff Inquiries</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE GARUDA? (7 FEATURE CARDS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            The Garuda Advantage
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#061022] mt-1">
            Why Choose Garuda?
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            Built for drivers who value freedom, reliability, and direct local accountability in
            Proddatur.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {whyChooseGaruda.map((card, i) => {
            const Icon = card.icon;
            return (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-[#F5B800] shadow-sm hover:shadow-lg transition"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-[#061022]">{card.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS (4 STEPS + DL POLICY) */}
      <section className="bg-slate-100 border-y border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Simple 4-Step Rental Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#061022] mt-1">How It Works</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div
                key={step.num}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative"
              >
                <span className="inline-block text-xs font-black px-3 py-1 rounded-lg bg-[#061022] text-[#F5B800] mb-4">
                  STEP {step.num}
                </span>
                <h3 className="text-lg font-extrabold text-[#061022]">{step.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Mandatory Driving Licence & ID Policy Notice */}
          <div className="mt-10 bg-[#061022] text-white rounded-2xl p-6 sm:p-8 border border-[#F5B800]/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#F5B800]/15 text-[#F5B800] flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base sm:text-lg font-extrabold text-[#F5B800]">
                  Document & Eligibility Policy
                </h4>
                <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                  A valid original Driving Licence and identity documents (such as Aadhaar Card or
                  Passport) may be required according to the owner's rental policy at the time of
                  self-drive vehicle handover.
                </p>
              </div>
            </div>
            <button
              onClick={() => navigateTo('book')}
              className="px-6 py-3.5 rounded-xl bg-[#F5B800] hover:bg-[#FFD23F] text-[#061022] font-extrabold text-sm whitespace-nowrap transition shadow-lg"
            >
              Request Your Car
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// PAGE 2: OUR CARS PAGE
// ============================================================================
function OurCarsPage({ settings, cars, packages, navigateTo, buildWhatsAppUrl }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');

  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      const matchesSearch =
        car.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (car.category || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesAvail =
        availabilityFilter === 'All' || (car.availability || 'Available') === availabilityFilter;
      return matchesSearch && matchesAvail;
    });
  }, [cars, searchQuery, availabilityFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="bg-[#061022] text-white rounded-3xl p-8 sm:p-10 mb-8 border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#F5B800]">
            Self-Drive Vehicle Collection • {settings.location}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black mt-2">Our Self-Drive Car Collection</h1>
          <p className="text-slate-300 mt-3 text-sm sm:text-base leading-relaxed">
            Explore our vehicles available for self-drive rental in Proddatur. You drive the car
            yourself—no chauffeur included. For models without published package rates, request a
            quote or call the owner directly.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm mb-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search car model (e.g., Brezza, Dzire, Ertiga, Innova)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#061022]"
          />
        </div>

        <div className="flex items-center gap-2">
          {['All', 'Available'].map((status) => (
            <button
              key={status}
              onClick={() => setAvailabilityFilter(status)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                availabilityFilter === status
                  ? 'bg-[#061022] text-[#F5B800]'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {status === 'All' ? 'All Vehicles' : 'Available'}
            </button>
          ))}
        </div>
      </div>

      {/* Fleet Grid */}
      {filteredCars.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <Car className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800">No matching vehicles found</h3>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing your search filter or contact us directly for availability.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredCars.map((car) => (
            <VehicleCard
              key={car.id}
              car={car}
              packages={packages}
              navigateTo={navigateTo}
            />
          ))}
        </div>
      )}

      {/* Direct Assistance Banner */}
      <div className="mt-12 bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-[#061022]">
            Looking for Custom Multi-Day Self-Drive Rates?
          </h3>
          <p className="text-sm text-slate-700 mt-0.5">
            Speak directly with the Garuda owner in Proddatur to confirm exact specifications and
            rental tariffs for Dzire, Ertiga, Innova, or Innova Crysta.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={`tel:${sanitizePhoneForTel(settings.phones[0])}`}
            className="px-4 py-2.5 rounded-xl bg-[#061022] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2"
          >
            <Phone className="w-4 h-4 text-[#F5B800]" />
            Call {settings.phones[0]}
          </a>
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Us
          </a>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 3: CAR DETAILS PAGE
// ============================================================================
function CarDetailsPage({
  settings,
  cars,
  selectedCarId,
  setSelectedCarId,
  packages,
  navigateTo,
  buildWhatsAppUrl
}) {
  const car = cars.find((c) => c.id === selectedCarId) || cars[0];

  if (!car) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600">Vehicle not found.</p>
        <button
          onClick={() => navigateTo('cars')}
          className="mt-4 px-5 py-2.5 rounded-xl bg-[#061022] text-white font-bold text-sm"
        >
          Back to Our Cars
        </button>
      </div>
    );
  }

  const carPackages = packages.filter((p) => p.carId === car.id || p.carId === 'all');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb & Quick Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          onClick={() => navigateTo('cars')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#061022] hover:text-amber-600 transition"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          <span>Back to All Cars</span>
        </button>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {cars.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCarId(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                c.id === car.id
                  ? 'bg-[#061022] text-[#F5B800]'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#061022]'
              }`}
            >
              {c.model}
            </button>
          ))}
        </div>
      </div>

      {/* Main Car Showcase */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Image Column */}
          <div className="lg:col-span-6 bg-[#061022] relative flex flex-col justify-between">
            <VehicleImage
              src={car.image}
              alt={car.model}
              category={car.category}
              className="w-full h-72 sm:h-96 lg:h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3 py-1 rounded-lg bg-[#061022]/90 text-[#F5B800] border border-[#F5B800]/40 text-xs font-extrabold uppercase">
                100% Self-Drive
              </span>
              <span className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                {car.availability || 'Available'}
              </span>
            </div>
          </div>

          {/* Right Details Column */}
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
                  {car.category || 'Self-Drive Vehicle'}
                </span>
                {!car.specsVerified && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    Specs Verified by Owner on Confirmation
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-[#061022] mt-1">{car.model}</h1>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                {car.description ||
                  `Rent the ${car.model} for self-drive in Proddatur, Kadapa District. Drive yourself with total privacy and flexible packages.`}
              </p>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                  <Users className="w-5 h-5 text-[#061022]" />
                  <div>
                    <p className="text-[11px] text-slate-400 font-semibold">Seating Capacity</p>
                    <p className="text-sm font-extrabold text-slate-900">{car.seating}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                  <Fuel className="w-5 h-5 text-[#061022]" />
                  <div>
                    <p className="text-[11px] text-slate-400 font-semibold">Fuel Type</p>
                    <p className="text-sm font-extrabold text-slate-900">{car.fuelType}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                  <Settings className="w-5 h-5 text-[#061022]" />
                  <div>
                    <p className="text-[11px] text-slate-400 font-semibold">Transmission</p>
                    <p className="text-sm font-extrabold text-slate-900">{car.transmission}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                  <Snowflake className="w-5 h-5 text-[#061022]" />
                  <div>
                    <p className="text-[11px] text-slate-400 font-semibold">Air Conditioning</p>
                    <p className="text-sm font-extrabold text-slate-900">{car.acInfo}</p>
                  </div>
                </div>
              </div>

              {/* Packages for this vehicle */}
              <div className="mt-6">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#061022] mb-3">
                  Available Rental Packages
                </h3>
                {carPackages.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {carPackages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="p-4 rounded-2xl bg-[#061022] text-white border border-[#F5B800]/40"
                      >
                        <p className="text-xs font-bold text-[#F5B800] uppercase">
                          {pkg.durationLabel}
                        </p>
                        <p className="text-2xl font-black mt-0.5">{formatCurrency(pkg.price)}</p>
                        <p className="text-xs text-slate-300 mt-1">
                          Included: <strong>{pkg.includedKm} KM</strong> • Extra: ₹
                          {pkg.extraKmCharge}/KM
                        </p>
                        <button
                          onClick={() =>
                            navigateTo('book', { carId: car.id, packageId: pkg.id })
                          }
                          className="mt-3 w-full py-2 rounded-lg bg-[#F5B800] text-[#061022] font-extrabold text-xs hover:bg-[#FFD23F] transition"
                        >
                          Book This Package
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-slate-800">
                    <p className="font-bold text-[#061022]">
                      Custom Self-Drive Tariff (Confirmed by Owner)
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Submit a booking request below with your pickup dates, or call/WhatsApp our
                      Proddatur office for exact 12-hour / 24-hour / multi-day pricing.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() =>
                    navigateTo('book', {
                      carId: car.id,
                      packageId: carPackages[0]?.id || 'custom'
                    })
                  }
                  className="py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] hover:from-[#FFD23F] hover:to-[#F5B800] text-[#061022] font-extrabold text-sm shadow-lg transition text-center"
                >
                  Request Booking (₹0 Advance)
                </button>
                <a
                  href={buildWhatsAppUrl(
                    `Hello Garuda Self Drive Cars, I am interested in renting the ${car.model} (Self-Drive) in Proddatur. Please share availability and details.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Ask on WhatsApp</span>
                </a>
              </div>

              <p className="text-xs text-slate-500 text-center">
                Self-drive only • Valid original Driving Licence & ID proof required at pickup.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 4: RENTAL PACKAGES PAGE
// ============================================================================
function RentalPackagesPage({ settings, cars, packages, navigateTo, buildWhatsAppUrl }) {
  const carsWithoutPackages = cars.filter(
    (c) => !packages.some((p) => p.carId === c.id || p.carId === 'all')
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="bg-[#061022] text-white rounded-3xl p-8 sm:p-10 mb-10 border border-slate-800">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#F5B800]">
          Transparent Self-Drive Pricing • Proddatur
        </span>
        <h1 className="text-3xl sm:text-4xl font-black mt-2">Rental Packages & Pricing</h1>
        <p className="text-slate-300 mt-3 max-w-2xl text-sm sm:text-base">
          Choose from our published self-drive packages below. No advance online payment is
          required—submit your request and settle directly with the owner upon vehicle confirmation.
        </p>
      </div>

      {/* Published Package Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-14">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="bg-white rounded-3xl border-2 border-[#061022] shadow-lg overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="bg-[#061022] text-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#F5B800] text-[#061022] text-xs font-black uppercase">
                    {pkg.durationLabel}
                  </span>
                  <span className="text-xs text-slate-300 font-semibold">{pkg.carModel}</span>
                </div>
                <h2 className="text-2xl font-black mt-3">{pkg.name}</h2>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-4xl font-black text-[#F5B800]">
                    {formatCurrency(pkg.price)}
                  </span>
                  <span className="text-xs text-slate-400">Rental Price</span>
                </div>
              </div>

              <div className="p-6 space-y-3.5 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Included Distance</span>
                  <span className="font-extrabold text-[#061022]">{pkg.includedKm} KM</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Extra Distance Charge</span>
                  <span className="font-extrabold text-amber-600">₹{pkg.extraKmCharge}/KM</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Rental Mode</span>
                  <span className="font-bold text-slate-800">100% Self-Drive</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-500 font-medium">Advance Payment</span>
                  <span className="font-bold text-emerald-600">No Advance Required</span>
                </div>
                {pkg.notes && (
                  <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {pkg.notes}
                  </p>
                )}
              </div>
            </div>

            <div className="p-6 pt-0">
              <button
                onClick={() =>
                  navigateTo('book', {
                    carId: pkg.carId === 'all' ? cars[0]?.id : pkg.carId,
                    packageId: pkg.id
                  })
                }
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] hover:from-[#FFD23F] hover:to-[#F5B800] text-[#061022] font-extrabold text-sm shadow-md transition"
              >
                Book {pkg.name}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Other Fleet Vehicles Without Invented Prices */}
      {carsWithoutPackages.length > 0 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="max-w-2xl mb-6">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Custom Tariff Vehicles
            </span>
            <h3 className="text-2xl font-black text-[#061022] mt-1">
              Other Self-Drive Cars Available on Request
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Pricing for the following models is shared directly by the owner based on your trip
              duration and destination.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {carsWithoutPackages.map((car) => (
              <div
                key={car.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase text-amber-700">
                    {car.category}
                  </span>
                  <h4 className="text-base font-extrabold text-[#061022] mt-0.5">{car.model}</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Rate confirmed directly by owner
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => navigateTo('book', { carId: car.id, packageId: 'custom' })}
                    className="w-full py-2 px-3 rounded-lg bg-[#061022] text-white font-bold text-xs hover:bg-[#102547] transition"
                  >
                    Request Quote / Book
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello Garuda Self Drive Cars, please share rental package rates for ${car.model} in Proddatur.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 px-3 rounded-lg bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600 hover:text-white font-bold text-xs text-center transition"
                  >
                    Ask Price on WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PAGE 5: BOOK NOW PAGE (ONLINE BOOKING SYSTEM + WHATSAPP + ZERO PAYMENT)
// ============================================================================
function BookNowPage({
  settings,
  cars,
  packages,
  bookings,
  initialCarId,
  initialPackageId,
  onCreateBooking,
  buildWhatsAppUrl,
  navigateTo
}) {
  const defaultCarId = initialCarId || cars[0]?.id || '';
  const [selectedCar, setSelectedCar] = useState(defaultCarId);

  const availablePackagesForCar = useMemo(() => {
    return packages.filter((p) => p.carId === selectedCar || p.carId === 'all');
  }, [packages, selectedCar]);

  const [selectedPackageId, setSelectedPackageId] = useState(() => {
    if (initialPackageId) return initialPackageId;
    const match = packages.find((p) => p.carId === defaultCarId || p.carId === 'all');
    return match ? match.id : 'custom';
  });

  // Update package selection cleanly when car changes
  useEffect(() => {
    const valid = availablePackagesForCar.some((p) => p.id === selectedPackageId);
    if (!valid) {
      setSelectedPackageId(availablePackagesForCar[0]?.id || 'custom');
    }
  }, [selectedCar, availablePackagesForCar, selectedPackageId]);

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('09:00');
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('21:00');
  const [pickupLocation, setPickupLocation] = useState('Proddatur, Kadapa District');
  const [expectedDistance, setExpectedDistance] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);

  const activeCarObj = cars.find((c) => c.id === selectedCar) || cars[0];
  const activePkgObj =
    selectedPackageId === 'custom'
      ? null
      : availablePackagesForCar.find((p) => p.id === selectedPackageId) || null;

  // Automatic calculation of package price, included KM, extra KM, and estimated amount
  const calculation = useMemo(() => {
    if (!activePkgObj) {
      return {
        packageLabel: 'Custom / Confirm Tariff with Owner',
        basePrice: null,
        includedKm: null,
        extraKm: 0,
        extraCharge: 0,
        estimatedTotal: null
      };
    }

    const basePrice = Number(activePkgObj.price) || 0;
    const includedKm = Number(activePkgObj.includedKm) || 0;
    const ratePerExtraKm = Number(activePkgObj.extraKmCharge) || 0;
    const dist = Number(expectedDistance) || 0;
    const extraKm = dist > includedKm ? dist - includedKm : 0;
    const extraCharge = extraKm * ratePerExtraKm;
    const estimatedTotal = basePrice + extraCharge;

    return {
      packageLabel: `${activePkgObj.name} (${formatCurrency(basePrice)} / ${includedKm} KM)`,
      basePrice,
      includedKm,
      extraKm,
      extraCharge,
      estimatedTotal
    };
  }, [activePkgObj, expectedDistance]);

  // Check if dates overlap with any Confirmed booking for this vehicle
  const overlapWarning = useMemo(() => {
    if (!selectedCar || !pickupDate || !pickupTime || !returnDate || !returnTime) return false;
    const reqStart = `${pickupDate}T${pickupTime}`;
    const reqEnd = `${returnDate}T${returnTime}`;
    return bookings.some(
      (b) =>
        b.carId === selectedCar &&
        b.status === 'Confirmed' &&
        checkDateOverlap(
          reqStart,
          reqEnd,
          `${b.pickupDate}T${b.pickupTime}`,
          `${b.returnDate}T${b.returnTime}`
        )
    );
  }, [bookings, selectedCar, pickupDate, pickupTime, returnDate, returnTime]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('Please enter your Full Name.');
      return;
    }
    if (!mobileNumber.trim() || mobileNumber.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit Mobile Number.');
      return;
    }
    if (!selectedCar) {
      setFormError('Please select a vehicle.');
      return;
    }
    if (!pickupDate || !pickupTime || !returnDate || !returnTime) {
      setFormError('Please select both Pickup and Return dates and times.');
      return;
    }

    const startMs = new Date(`${pickupDate}T${pickupTime}`).getTime();
    const endMs = new Date(`${returnDate}T${returnTime}`).getTime();
    if (endMs <= startMs) {
      setFormError('Return Date & Time must be after Pickup Date & Time.');
      return;
    }
    if (!pickupLocation.trim()) {
      setFormError('Please enter your Pickup Location.');
      return;
    }

    setSubmitting(true);
    try {
      const bookingRef = generateBookingRef();
      const payload = {
        bookingRef,
        customerName: fullName.trim(),
        mobileNumber: mobileNumber.trim(),
        email: email.trim(),
        carId: activeCarObj?.id || selectedCar,
        carModel: activeCarObj?.model || 'Selected Car',
        packageId: activePkgObj?.id || 'custom',
        packageName: calculation.packageLabel,
        packagePrice: calculation.basePrice,
        includedKm: calculation.includedKm,
        extraKm: calculation.extraKm,
        estimatedAmount: calculation.estimatedTotal,
        pickupDate,
        pickupTime,
        returnDate,
        returnTime,
        pickupLocation: pickupLocation.trim(),
        expectedDistance: expectedDistance ? Number(expectedDistance) : null,
        additionalRequirements: additionalRequirements.trim()
      };

      const saved = await onCreateBooking(payload);
      setSubmittedBooking(saved);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  // Build pre-filled WhatsApp message for a submitted booking
  const buildBookingWhatsAppLink = (b) => {
    const estPriceText =
      b.estimatedAmount !== null && b.estimatedAmount !== undefined
        ? formatCurrency(b.estimatedAmount)
        : 'Confirm Tariff with Owner';

    const message = [
      `*GARUDA SELF DRIVE CARS - BOOKING REQUEST*`,
      `Booking Reference ID: ${b.bookingRef}`,
      `Customer Name: ${b.customerName}`,
      `Contact Number: ${b.mobileNumber}`,
      `Selected Car: ${b.carModel}`,
      `Rental Package: ${b.packageName}`,
      `Pickup Date & Time: ${b.pickupDate} at ${b.pickupTime}`,
      `Return Date & Time: ${b.returnDate} at ${b.returnTime}`,
      `Pickup Location: ${b.pickupLocation}`,
      `Estimated Price: ${estPriceText}`,
      b.additionalRequirements ? `Notes: ${b.additionalRequirements}` : '',
      `---`,
      `Please confirm vehicle availability.`
    ]
      .filter(Boolean)
      .join('\n');

    return buildWhatsAppUrl(message);
  };

  // --------------------------------------------------------------------------
  // POST-SUBMISSION CONFIRMATION VIEW
  // --------------------------------------------------------------------------
  if (submittedBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl border-2 border-[#061022] shadow-2xl overflow-hidden">
          <div className="bg-[#061022] text-white p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#F5B800] text-[#061022] flex items-center justify-center mx-auto mb-4 shadow-lg">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#F5B800]/20 text-[#F5B800] border border-[#F5B800]/40 text-xs font-extrabold uppercase tracking-wider">
              Request Logged • Pending Owner Confirmation
            </span>
            <h1 className="text-2xl sm:text-3xl font-black mt-3">
              Booking Reference: <span className="text-[#F5B800]">{submittedBooking.bookingRef}</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg font-bold text-white bg-white/10 rounded-2xl p-4 border border-white/15">
              "Your booking request has been received. Our team will contact you to confirm vehicle
              availability."
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Summary Table */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500">Customer Name</span>
                <span className="font-bold text-slate-900">{submittedBooking.customerName}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500">Mobile Number</span>
                <span className="font-bold text-slate-900">{submittedBooking.mobileNumber}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500">Selected Car</span>
                <span className="font-extrabold text-[#061022]">{submittedBooking.carModel}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500">Rental Package</span>
                <span className="font-bold text-slate-900 text-right">
                  {submittedBooking.packageName}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500">Pickup</span>
                <span className="font-bold text-slate-900">
                  {submittedBooking.pickupDate} at {submittedBooking.pickupTime}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500">Return</span>
                <span className="font-bold text-slate-900">
                  {submittedBooking.returnDate} at {submittedBooking.returnTime}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <span className="text-slate-500">Pickup Location</span>
                <span className="font-bold text-slate-900 text-right">
                  {submittedBooking.pickupLocation}
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-1">
                <span className="text-slate-600 font-bold">Estimated Rental Amount</span>
                <span className="text-lg font-black text-amber-600">
                  {submittedBooking.estimatedAmount !== null
                    ? formatCurrency(submittedBooking.estimatedAmount)
                    : 'To be confirmed by Owner'}
                </span>
              </div>
            </div>

            {/* Instant WhatsApp Send Button */}
            <div className="space-y-3">
              <a
                href={buildBookingWhatsAppLink(submittedBooking)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-base shadow-lg transition flex items-center justify-center gap-2.5"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Send Booking Details via WhatsApp Now</span>
              </a>

              <p className="text-xs text-center text-slate-500">
                No advance payment required online. You will discuss and settle payment directly
                with the owner after availability confirmation.
              </p>
            </div>

            {/* Direct Call Buttons for all 4 Numbers */}
            <div className="pt-4 border-t border-slate-200">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 text-center">
                Or Call Garuda Directly in Proddatur
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {settings.phones.map((phone, idx) => (
                  <a
                    key={idx}
                    href={`tel:${sanitizePhoneForTel(phone)}`}
                    className="py-3 px-4 rounded-xl bg-[#061022] hover:bg-[#102547] text-white font-bold text-sm flex items-center justify-center gap-2 transition"
                  >
                    <PhoneCall className="w-4 h-4 text-[#F5B800]" />
                    <span>Call {phone}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => {
                  setSubmittedBooking(null);
                  navigateTo('home');
                }}
                className="text-sm font-bold text-[#061022] hover:text-amber-600 underline"
              >
                Return to Homepage
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // BOOKING FORM VIEW
  // --------------------------------------------------------------------------
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="bg-[#061022] text-white rounded-3xl p-8 sm:p-10 mb-8 border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#F5B800]">
              Self-Drive Reservation Request • ₹0 Online Advance
            </span>
            <h1 className="text-3xl sm:text-4xl font-black mt-2">Book Your Self-Drive Car</h1>
            <p className="text-slate-300 mt-2 text-sm sm:text-base max-w-2xl">
              Submit your booking request below. No online payment gateway or advance payment is
              required—our Proddatur team will contact you to confirm vehicle availability.
            </p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-[#F5B800]/15 border border-[#F5B800]/40 text-[#F5B800] text-xs font-bold">
            <p>100% Self-Drive Rental</p>
            <p className="text-white font-normal mt-0.5">Settle payment directly with owner</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Column */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
        >
          {formError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Section 1: Customer Details */}
          <div>
            <h2 className="text-lg font-extrabold text-[#061022] border-b border-slate-100 pb-3 mb-4">
              1. Customer Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="e.g., +91 98765 43210"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Rental Details */}
          <div>
            <h2 className="text-lg font-extrabold text-[#061022] border-b border-slate-100 pb-3 mb-4">
              2. Vehicle & Rental Schedule
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Select Car <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedCar}
                  onChange={(e) => setSelectedCar(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:outline-none focus:border-[#061022]"
                >
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.model}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Select Rental Package <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedPackageId}
                  onChange={(e) => setSelectedPackageId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:outline-none focus:border-[#061022]"
                >
                  {availablePackagesForCar.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} — {formatCurrency(pkg.price)} ({pkg.includedKm} KM)
                    </option>
                  ))}
                  <option value="custom">Custom Duration / Confirm Tariff with Owner</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Pickup Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Pickup Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  required
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Return Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Return Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  required
                  value={returnTime}
                  onChange={(e) => setReturnTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>

              {overlapWarning && (
                <div className="sm:col-span-2 p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <span>
                    Notice: This vehicle currently has a confirmed booking during part of your
                    selected schedule. You can still submit your request and our team will suggest
                    the nearest available slot or alternative car.
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Pickup Location <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder="e.g., Proddatur Bus Stand / Your Address"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Expected Distance (KM) <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={expectedDistance}
                  onChange={(e) => setExpectedDistance(e.target.value)}
                  placeholder="e.g., 300"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Additional Requirements <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={additionalRequirements}
                  onChange={(e) => setAdditionalRequirements(e.target.value)}
                  placeholder="Mention destination city, preferred fuel/transmission variant, or any special notes..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] hover:from-[#FFD23F] hover:to-[#F5B800] text-[#061022] font-extrabold text-base shadow-xl shadow-amber-500/20 transition disabled:opacity-60"
            >
              {submitting ? 'Submitting Booking Request...' : 'Submit Booking Request'}
            </button>
            <p className="text-xs text-slate-500 text-center mt-3">
              By submitting, you request vehicle availability confirmation. No advance payment is
              charged.
            </p>
          </div>
        </form>

        {/* Right Live Calculation & Summary Column */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="bg-[#061022] text-white rounded-3xl p-6 sm:p-7 border border-[#F5B800]/40 shadow-xl">
            <h3 className="text-lg font-extrabold text-[#F5B800] flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <span>Automatic Booking Estimate</span>
            </h3>

            <div className="mt-5 space-y-3.5 text-sm">
              <div className="flex justify-between gap-3 border-b border-slate-800 pb-3">
                <span className="text-slate-400">Selected Vehicle</span>
                <span className="font-extrabold text-white text-right">
                  {activeCarObj?.model || '—'}
                </span>
              </div>

              <div className="flex justify-between gap-3 border-b border-slate-800 pb-3">
                <span className="text-slate-400">Rental Package Price</span>
                <span className="font-bold text-white">
                  {calculation.basePrice !== null
                    ? formatCurrency(calculation.basePrice)
                    : 'Confirmed by Owner'}
                </span>
              </div>

              <div className="flex justify-between gap-3 border-b border-slate-800 pb-3">
                <span className="text-slate-400">Included Kilometres</span>
                <span className="font-bold text-white">
                  {calculation.includedKm !== null ? `${calculation.includedKm} KM` : 'As per Quote'}
                </span>
              </div>

              <div className="flex justify-between gap-3 border-b border-slate-800 pb-3">
                <span className="text-slate-400">Extra Kilometres</span>
                <span className="font-bold text-amber-300">
                  {calculation.extraKm > 0
                    ? `${calculation.extraKm} KM (+${formatCurrency(calculation.extraCharge)})`
                    : '0 KM'}
                </span>
              </div>

              <div className="pt-2 flex items-baseline justify-between gap-3">
                <span className="text-base font-bold text-slate-200">Estimated Rental Amount</span>
                <span className="text-2xl sm:text-3xl font-black text-[#F5B800]">
                  {calculation.estimatedTotal !== null
                    ? formatCurrency(calculation.estimatedTotal)
                    : 'Quote on Call'}
                </span>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs text-slate-300">
              <p className="font-bold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Zero Advance Payment Online
              </p>
              <p>
                Submitting this form does not automatically lock the vehicle until our team calls
                you to confirm availability and verify your Driving Licence.
              </p>
            </div>
          </div>

          {/* Direct Help Box */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Prefer Instant Phone / WhatsApp Booking?
            </p>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {settings.phones.map((phone, i) => (
                <a
                  key={i}
                  href={`tel:${sanitizePhoneForTel(phone)}`}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-[#061022] text-slate-900 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Phone className="w-3.5 h-3.5 text-amber-600" />
                  <span>{phone}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 6: ABOUT US PAGE
// ============================================================================
function AboutUsPage({ settings, navigateTo, buildWhatsAppUrl }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      {/* Brand Story Hero */}
      <div className="bg-[#061022] text-white rounded-3xl p-8 sm:p-12 border border-slate-800 relative overflow-hidden">
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-3">
            <GarudaLogo size="lg" />
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#F5B800]">
                About Our Brand
              </span>
              <h1 className="text-3xl sm:text-4xl font-black">{settings.businessName}</h1>
            </div>
          </div>

          <p className="text-xl font-bold text-[#F5B800] pt-2">
            "{settings.tagline} {settings.secondaryTagline}"
          </p>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {settings.aboutDescription}
          </p>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              onClick={() => navigateTo('cars')}
              className="px-6 py-3.5 rounded-xl bg-[#F5B800] hover:bg-[#FFD23F] text-[#061022] font-extrabold text-sm transition"
            >
              Explore Our Fleet
            </button>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm inline-flex items-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" />
              Chat With Owner
            </a>
          </div>
        </div>
      </div>

      {/* Self-Drive Business Model Clarification */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold uppercase">
            Our Business Model
          </span>
          <h2 className="text-2xl font-black text-[#061022] mt-3">
            Pure Self-Drive Freedom — Not a Taxi Service
          </h2>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
            At <strong>GARUDA SELF DRIVE CARS</strong>, we hand the keys directly to you. Unlike
            traditional chauffeur-driven cab agencies, you enjoy complete privacy with your family,
            flexible stopovers, and full control of your schedule across Proddatur, Kadapa,
            Tirupati, Hyderabad, Bengaluru, and beyond.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          <span className="px-3 py-1 rounded-full bg-slate-100 text-[#061022] text-xs font-extrabold uppercase">
            Rental Policy & Documents
          </span>
          <h2 className="text-2xl font-black text-[#061022] mt-3">
            Transparent Handover & Verification
          </h2>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">{settings.rentalPolicy}</p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 7: CONTACT US PAGE
// ============================================================================
function ContactUsPage({ settings, navigateTo, buildWhatsAppUrl }) {
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderMsg, setSenderMsg] = useState('');

  const handleQuickWhatsAppInquiry = (e) => {
    e.preventDefault();
    const msg = [
      `*GARUDA SELF DRIVE CARS - WEBSITE INQUIRY*`,
      senderName ? `Name: ${senderName}` : '',
      senderPhone ? `Phone: ${senderPhone}` : '',
      `Message: ${senderMsg || 'I would like to inquire about self-drive car rental in Proddatur.'}`
    ]
      .filter(Boolean)
      .join('\n');

    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="bg-[#061022] text-white rounded-3xl p-8 sm:p-10 border border-slate-800">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#F5B800]">
          Reach Us Directly • Proddatur
        </span>
        <h1 className="text-3xl sm:text-4xl font-black mt-2">Contact Garuda Self Drive Cars</h1>
        <p className="text-slate-300 mt-2 text-sm sm:text-base max-w-2xl">
          Call any of our four direct contact numbers or message us on WhatsApp for instant
          assistance with self-drive bookings in Proddatur, Kadapa District.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Contact Details & 4 Call Buttons */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-black text-[#061022]">Direct Owner Contact Numbers</h2>
              <p className="text-xs text-slate-500 mt-1">
                Tap any button below to place a direct phone call.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4">
                {settings.phones.map((phone, idx) => (
                  <a
                    key={idx}
                    href={`tel:${sanitizePhoneForTel(phone)}`}
                    className="p-4 rounded-2xl bg-[#061022] hover:bg-[#102547] text-white border border-slate-800 flex items-center justify-between group transition shadow-md"
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase text-[#F5B800]">
                        Call Line {idx + 1}
                      </p>
                      <p className="text-base font-extrabold mt-0.5">{phone}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#F5B800] text-[#061022] flex items-center justify-center group-hover:scale-105 transition">
                      <PhoneCall className="w-5 h-5" />
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* WhatsApp Contact Card */}
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase text-emerald-800">
                  Official WhatsApp Desk
                </span>
                <p className="text-lg font-black text-emerald-950 mt-0.5">
                  {settings.whatsappNumber}
                </p>
                <p className="text-xs text-emerald-700 mt-0.5">{settings.whatsappNote}</p>
              </div>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow-md transition whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Now</span>
              </a>
            </div>

            {/* Location Card */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#061022] text-[#F5B800] flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#061022]">Business Location</h3>
                <p className="text-sm text-slate-700 mt-1">{settings.location}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    settings.location
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:underline mt-2"
                >
                  <span>Open Proddatur Location in Google Maps</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Quick WhatsApp Message Box */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleQuickWhatsAppInquiry}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4"
          >
            <h2 className="text-xl font-black text-[#061022]">Send a Quick Inquiry</h2>
            <p className="text-xs text-slate-500">
              Fill in your message and send it directly to our WhatsApp desk in one tap.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Name</label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                placeholder="Your mobile number"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Car & Travel Dates Inquiry
              </label>
              <textarea
                rows={4}
                required
                value={senderMsg}
                onChange={(e) => setSenderMsg(e.target.value)}
                placeholder="e.g., Need Brezza or Innova Crysta in Proddatur this weekend..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-md transition inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send via WhatsApp</span>
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => navigateTo('book')}
                className="text-xs font-bold text-[#061022] hover:text-amber-600 underline"
              >
                Or fill out the full Online Booking Form →
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 8: SECURE OWNER ADMIN DASHBOARD
// ============================================================================
function AdminDashboardPage({
  isAuthenticated,
  currentAdmin,
  adminUsers,
  onLogin,
  onLogout,
  bookings,
  onUpdateBookingStatus,
  cars,
  onSaveCar,
  onDeleteCar,
  packages,
  onSavePackage,
  onDeletePackage,
  settings,
  onSaveSettings,
  buildWhatsAppUrl
}) {
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('bookings');

  // Booking filters & detail modal
  const [statusFilter, setStatusFilter] = useState('All');
  const [bookingSearch, setBookingSearch] = useState('');
  const [inspectBooking, setInspectBooking] = useState(null);

  // Car Editor state
  const [editingCar, setEditingCar] = useState(null);
  const [showCarForm, setShowCarForm] = useState(false);

  // Package Editor state
  const [editingPkg, setEditingPkg] = useState(null);
  const [showPkgForm, setShowPkgForm] = useState(false);

  // Settings Editor state
  const [draftSettings, setDraftSettings] = useState(settings);
  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  // --------------------------------------------------------------------------
  // ADMIN LOGIN GATE
  // --------------------------------------------------------------------------
  if (!isAuthenticated) {
    const handleAdminLogin = (e) => {
      e.preventDefault();
      setLoginError('');
      const matched = adminUsers.find(
        (u) =>
          u.username.toLowerCase() === loginUser.trim().toLowerCase() &&
          u.password === loginPass
      );
      if (matched) {
        onLogin(matched);
      } else {
        setLoginError('Invalid Admin Username or Password.');
      }
    };

    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-[#061022] text-white rounded-3xl p-8 border border-[#F5B800]/40 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <GarudaLogo size="lg" />
            <h1 className="text-2xl font-black mt-4">Owner Admin Login</h1>
            <p className="text-xs text-slate-400 mt-1">
              {settings.businessName} • Management Portal
            </p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-red-950/90 border border-red-700 text-red-200 text-xs font-semibold">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Admin Username
              </label>
              <input
                type="text"
                required
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="Enter admin username"
                className="w-full px-4 py-3 rounded-xl bg-[#0B1D3A] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#F5B800]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-xl bg-[#0B1D3A] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#F5B800]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#F5B800] hover:bg-[#FFD23F] text-[#061022] font-extrabold text-sm transition shadow-lg"
            >
              Sign In to Dashboard
            </button>
          </form>

          {/* Owner Access Helper */}
          <div className="mt-6 pt-5 border-t border-slate-800 text-xs text-slate-400 space-y-1.5">
            <p className="font-bold text-[#F5B800]">Owner Portal Access Credentials:</p>
            <p>
              Username: <code className="text-white font-mono">garuda.admin</code>
            </p>
            <p>
              Password: <code className="text-white font-mono">Garuda@2026</code>
            </p>
            <button
              type="button"
              onClick={() => {
                setLoginUser('garuda.admin');
                setLoginPass('Garuda@2026');
              }}
              className="mt-2 inline-block text-[#F5B800] hover:underline font-semibold"
            >
              Auto-fill Owner Credentials
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // DASHBOARD METRICS
  // --------------------------------------------------------------------------
  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === 'Pending').length,
    confirmed: bookings.filter((b) => b.status === 'Confirmed').length,
    completed: bookings.filter((b) => b.status === 'Completed').length,
    cancelled: bookings.filter((b) => b.status === 'Cancelled' || b.status === 'Rejected').length
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Cancelled'
        ? b.status === 'Cancelled' || b.status === 'Rejected'
        : b.status === statusFilter);
    const q = bookingSearch.toLowerCase();
    const matchesQuery =
      !q ||
      (b.bookingRef || '').toLowerCase().includes(q) ||
      (b.customerName || '').toLowerCase().includes(q) ||
      (b.mobileNumber || '').toLowerCase().includes(q) ||
      (b.carModel || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  // Handle Car Image Upload via FileReader (resized canvas to keep lightweight)
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 800;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setEditingCar((prev) => ({ ...prev, image: dataUrl }));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Admin Header */}
      <div className="bg-[#061022] text-white rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GarudaLogo size="md" />
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#F5B800]">
              Owner Control Center • {currentAdmin?.role || 'Admin'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black">Garuda Admin Dashboard</h1>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-red-600 text-white text-xs font-bold inline-flex items-center gap-2 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* 5 Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Requests</p>
          <p className="text-3xl font-black text-[#061022] mt-1">{stats.total}</p>
        </div>
        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200 shadow-sm">
          <p className="text-xs font-bold text-amber-800 uppercase">Pending</p>
          <p className="text-3xl font-black text-amber-600 mt-1">{stats.pending}</p>
        </div>
        <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-200 shadow-sm">
          <p className="text-xs font-bold text-emerald-800 uppercase">Confirmed</p>
          <p className="text-3xl font-black text-emerald-600 mt-1">{stats.confirmed}</p>
        </div>
        <div className="bg-blue-50 rounded-2xl p-5 border border-blue-200 shadow-sm">
          <p className="text-xs font-bold text-blue-800 uppercase">Completed</p>
          <p className="text-3xl font-black text-blue-600 mt-1">{stats.completed}</p>
        </div>
        <div className="bg-slate-100 rounded-2xl p-5 border border-slate-200 shadow-sm col-span-2 sm:col-span-1">
          <p className="text-xs font-bold text-slate-600 uppercase">Cancelled / Rejected</p>
          <p className="text-3xl font-black text-slate-700 mt-1">{stats.cancelled}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'bookings', label: `Bookings (${bookings.length})`, icon: Calendar },
          { id: 'cars', label: `Fleet & Cars (${cars.length})`, icon: Car },
          { id: 'pricing', label: `Pricing & Packages (${packages.length})`, icon: Wallet },
          { id: 'settings', label: 'Business Settings', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition ${
                activeTab === tab.id
                  ? 'bg-[#061022] text-[#F5B800] shadow-md'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: BOOKING MANAGEMENT                                            */}
      {/* ==================================================================== */}
      {activeTab === 'bookings' && (
        <div className="space-y-5">
          {/* Search & Status Filter */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search by Ref ID, customer name, mobile, or car..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#061022]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    statusFilter === st
                      ? 'bg-[#061022] text-[#F5B800]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800">No Booking Requests Found</h3>
              <p className="text-sm text-slate-500 mt-1">
                Customer booking requests submitted through the Book Now page will appear here in
                real time.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((b) => {
                const badgeClass =
                  b.status === 'Confirmed'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : b.status === 'Completed'
                    ? 'bg-blue-100 text-blue-800 border-blue-200'
                    : b.status === 'Cancelled' || b.status === 'Rejected'
                    ? 'bg-red-100 text-red-800 border-red-200'
                    : 'bg-amber-100 text-amber-800 border-amber-200';

                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded bg-[#061022] text-[#F5B800]">
                          {b.bookingRef}
                        </span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded border ${badgeClass}`}>
                          {b.status}
                        </span>
                        <span className="text-sm font-extrabold text-[#061022]">{b.carModel}</span>
                      </div>

                      <p className="text-sm font-bold text-slate-800">
                        {b.customerName} •{' '}
                        <a
                          href={`tel:${sanitizePhoneForTel(b.mobileNumber)}`}
                          className="text-amber-700 hover:underline"
                        >
                          {b.mobileNumber}
                        </a>
                      </p>

                      <p className="text-xs text-slate-600">
                        <strong>Pickup:</strong> {b.pickupDate} {b.pickupTime} →{' '}
                        <strong>Return:</strong> {b.returnDate} {b.returnTime} •{' '}
                        <strong>Loc:</strong> {b.pickupLocation}
                      </p>

                      <p className="text-xs text-slate-500">
                        <strong>Package:</strong> {b.packageName} •{' '}
                        <strong>Est. Amount:</strong>{' '}
                        {b.estimatedAmount !== null
                          ? formatCurrency(b.estimatedAmount)
                          : 'Quote on Confirmation'}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setInspectBooking(b)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>

                      {b.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => onUpdateBookingStatus(b.id, 'Confirmed')}
                            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Confirm
                          </button>
                          <button
                            onClick={() => onUpdateBookingStatus(b.id, 'Rejected')}
                            className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      )}

                      {b.status === 'Confirmed' && (
                        <>
                          <button
                            onClick={() => onUpdateBookingStatus(b.id, 'Completed')}
                            className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Mark Completed
                          </button>
                          <button
                            onClick={() => onUpdateBookingStatus(b.id, 'Cancelled')}
                            className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold"
                          >
                            Cancel
                          </button>
                        </>
                      )}

                      <a
                        href={`https://wa.me/${sanitizePhoneForWhatsApp(
                          b.mobileNumber
                        )}?text=${encodeURIComponent(
                          `Hello ${b.customerName}, regarding your GARUDA SELF DRIVE CARS booking (${b.bookingRef}) for ${b.carModel}: Status is currently *${b.status}*.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-xs font-bold inline-flex items-center gap-1 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Booking Details Modal */}
          {inspectBooking && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-xs font-bold text-amber-600">Booking Inspection</span>
                    <h3 className="text-xl font-black text-[#061022]">
                      {inspectBooking.bookingRef}
                    </h3>
                  </div>
                  <button
                    onClick={() => setInspectBooking(null)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5 text-sm">
                  <p>
                    <strong>Customer:</strong> {inspectBooking.customerName}
                  </p>
                  <p>
                    <strong>Mobile:</strong> {inspectBooking.mobileNumber}
                  </p>
                  {inspectBooking.email && (
                    <p>
                      <strong>Email:</strong> {inspectBooking.email}
                    </p>
                  )}
                  <p>
                    <strong>Vehicle:</strong> {inspectBooking.carModel}
                  </p>
                  <p>
                    <strong>Package:</strong> {inspectBooking.packageName}
                  </p>
                  <p>
                    <strong>Pickup:</strong> {inspectBooking.pickupDate} at{' '}
                    {inspectBooking.pickupTime}
                  </p>
                  <p>
                    <strong>Return:</strong> {inspectBooking.returnDate} at{' '}
                    {inspectBooking.returnTime}
                  </p>
                  <p>
                    <strong>Pickup Location:</strong> {inspectBooking.pickupLocation}
                  </p>
                  {inspectBooking.expectedDistance && (
                    <p>
                      <strong>Expected Distance:</strong> {inspectBooking.expectedDistance} KM
                    </p>
                  )}
                  <p>
                    <strong>Estimated Total:</strong>{' '}
                    {inspectBooking.estimatedAmount !== null
                      ? formatCurrency(inspectBooking.estimatedAmount)
                      : 'Confirm with Owner'}
                  </p>
                  {inspectBooking.additionalRequirements && (
                    <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      <strong>Customer Notes:</strong> {inspectBooking.additionalRequirements}
                    </p>
                  )}
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    onClick={() => setInspectBooking(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#061022] text-white font-bold text-xs"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: CAR & FLEET MANAGEMENT                                        */}
      {/* ==================================================================== */}
      {activeTab === 'cars' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-[#061022]">Manage Self-Drive Vehicles</h2>
              <p className="text-xs text-slate-500">
                Add new cars, verify & update actual specifications, upload photos, or toggle
                availability.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingCar({
                  model: '',
                  category: 'SUV',
                  seating: '',
                  fuelType: '',
                  transmission: '',
                  acInfo: 'AC Equipped',
                  specsVerified: true,
                  availability: 'Available',
                  enabled: true,
                  image: '',
                  description: ''
                });
                setShowCarForm(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#F5B800] hover:bg-[#FFD23F] text-[#061022] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Car</span>
            </button>
          </div>

          {/* Add / Edit Car Modal Form */}
          {showCarForm && editingCar && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#061022] shadow-xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-[#061022]">
                  {editingCar.id ? `Edit ${editingCar.model}` : 'Add New Self-Drive Car'}
                </h3>
                <button
                  onClick={() => {
                    setShowCarForm(false);
                    setEditingCar(null);
                  }}
                  className="p-2 rounded-xl bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Car Model Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCar.model}
                    onChange={(e) => setEditingCar({ ...editingCar, model: e.target.value })}
                    placeholder="e.g., Maruti Suzuki Swift"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={editingCar.category}
                    onChange={(e) => setEditingCar({ ...editingCar, category: e.target.value })}
                    placeholder="e.g., Hatchback / SUV / MPV"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Availability Status
                  </label>
                  <select
                    value={editingCar.availability}
                    onChange={(e) =>
                      setEditingCar({ ...editingCar, availability: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Available">Available</option>
                    <option value="Booked">Booked</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Seating Capacity
                  </label>
                  <input
                    type="text"
                    value={editingCar.seating}
                    onChange={(e) => setEditingCar({ ...editingCar, seating: e.target.value })}
                    placeholder="e.g., 5 Seater / 7 Seater"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Fuel Type</label>
                  <input
                    type="text"
                    value={editingCar.fuelType}
                    onChange={(e) => setEditingCar({ ...editingCar, fuelType: e.target.value })}
                    placeholder="e.g., Petrol / Diesel"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Transmission
                  </label>
                  <input
                    type="text"
                    value={editingCar.transmission}
                    onChange={(e) =>
                      setEditingCar({ ...editingCar, transmission: e.target.value })
                    }
                    placeholder="e.g., Manual / Automatic"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    AC Information
                  </label>
                  <input
                    type="text"
                    value={editingCar.acInfo}
                    onChange={(e) => setEditingCar({ ...editingCar, acInfo: e.target.value })}
                    placeholder="e.g., Dual Zone AC / Full AC"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vehicle Image URL or Upload Photo
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={editingCar.image}
                      onChange={(e) => setEditingCar({ ...editingCar, image: e.target.value })}
                      placeholder="Paste image URL or upload file →"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                    />
                    <label className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5">
                      <Upload className="w-4 h-4" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editingCar.description}
                    onChange={(e) =>
                      setEditingCar({ ...editingCar, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="sm:col-span-3 flex flex-wrap gap-6">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editingCar.specsVerified}
                      onChange={(e) =>
                        setEditingCar({ ...editingCar, specsVerified: e.target.checked })
                      }
                      className="rounded"
                    />
                    <span>Mark Specifications as Owner-Verified</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingCar.enabled !== false}
                      onChange={(e) =>
                        setEditingCar({ ...editingCar, enabled: e.target.checked })
                      }
                      className="rounded"
                    />
                    <span>Show on Public Website</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCarForm(false);
                    setEditingCar(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingCar.model.trim()) return;
                    onSaveCar(editingCar, Boolean(editingCar.id));
                    setShowCarForm(false);
                    setEditingCar(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#061022] text-[#F5B800] font-extrabold text-xs"
                >
                  Save Vehicle
                </button>
              </div>
            </div>
          )}

          {/* Fleet List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car) => (
              <div
                key={car.id}
                className={`bg-white rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                  car.enabled === false ? 'border-red-200 opacity-70' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="rounded-xl overflow-hidden mb-3 relative">
                    <VehicleImage
                      src={car.image}
                      alt={car.model}
                      category={car.category}
                      className="w-full h-40 object-cover"
                    />
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#061022]/90 text-[#F5B800] text-[10px] font-bold">
                      {car.availability}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-[#061022]">{car.model}</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {car.seating} • {car.fuelType} • {car.transmission}
                  </p>
                  <p className="text-[11px] mt-1 font-semibold text-amber-700">
                    {car.enabled === false ? 'Disabled (Hidden from site)' : 'Active on Website'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setEditingCar({ ...car });
                      setShowCarForm(true);
                    }}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#061022] text-white font-bold text-xs inline-flex items-center justify-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => onSaveCar({ ...car, enabled: car.enabled === false }, true)}
                    className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
                  >
                    {car.enabled === false ? 'Enable' : 'Disable'}
                  </button>
                  <button
                    onClick={() => onDeleteCar(car.id)}
                    className="py-2 px-3 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white font-bold text-xs transition"
                    aria-label="Delete vehicle"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: PRICING & RENTAL PACKAGES MANAGEMENT                          */}
      {/* ==================================================================== */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-[#061022]">Pricing & Package Management</h2>
              <p className="text-xs text-slate-500">
                Update 12-Hour / 24-Hour packages, KM limits, extra KM charges, or add packages for
                other cars.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingPkg({
                  carId: cars[0]?.id || 'car-brezza',
                  carModel: cars[0]?.model || 'Maruti Suzuki Brezza',
                  name: '',
                  durationLabel: '24 Hours',
                  price: 0,
                  includedKm: 300,
                  extraKmCharge: 14,
                  active: true,
                  notes: ''
                });
                setShowPkgForm(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#F5B800] hover:bg-[#FFD23F] text-[#061022] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add Rental Package</span>
            </button>
          </div>

          {showPkgForm && editingPkg && (
            <div className="bg-white rounded-3xl p-6 border-2 border-[#061022] shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-[#061022]">
                  {editingPkg.id ? `Edit ${editingPkg.name}` : 'Create New Rental Package'}
                </h3>
                <button
                  onClick={() => {
                    setShowPkgForm(false);
                    setEditingPkg(null);
                  }}
                  className="p-2 rounded-xl bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Assigned Vehicle
                  </label>
                  <select
                    value={editingPkg.carId}
                    onChange={(e) => {
                      const cId = e.target.value;
                      const cObj = cars.find((c) => c.id === cId);
                      setEditingPkg({
                        ...editingPkg,
                        carId: cId,
                        carModel: cObj ? cObj.model : 'All Vehicles'
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    {cars.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.model}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Package Title *
                  </label>
                  <input
                    type="text"
                    value={editingPkg.name}
                    onChange={(e) => setEditingPkg({ ...editingPkg, name: e.target.value })}
                    placeholder="e.g., BREZZA – 12 HOURS"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Duration Label *
                  </label>
                  <input
                    type="text"
                    value={editingPkg.durationLabel}
                    onChange={(e) =>
                      setEditingPkg({ ...editingPkg, durationLabel: e.target.value })
                    }
                    placeholder="e.g., 12 Hours / 24 Hours / 48 Hours"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Rental Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editingPkg.price}
                    onChange={(e) =>
                      setEditingPkg({ ...editingPkg, price: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Included Distance (KM) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editingPkg.includedKm}
                    onChange={(e) =>
                      setEditingPkg({ ...editingPkg, includedKm: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Extra Distance Charge (₹/KM) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editingPkg.extraKmCharge}
                    onChange={(e) =>
                      setEditingPkg({ ...editingPkg, extraKmCharge: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Package Notes
                  </label>
                  <input
                    type="text"
                    value={editingPkg.notes || ''}
                    onChange={(e) => setEditingPkg({ ...editingPkg, notes: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPkgForm(false);
                    setEditingPkg(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingPkg.name.trim()) return;
                    onSavePackage(editingPkg, Boolean(editingPkg.id));
                    setShowPkgForm(false);
                    setEditingPkg(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#061022] text-[#F5B800] text-xs font-extrabold"
                >
                  Save Package
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-amber-600">
                      {pkg.carModel} • {pkg.durationLabel}
                    </span>
                    <span className="text-xl font-black text-[#061022]">
                      {formatCurrency(pkg.price)}
                    </span>
                  </div>
                  <h4 className="text-lg font-extrabold text-slate-900 mt-1">{pkg.name}</h4>
                  <p className="text-xs text-slate-600 mt-2">
                    Included Distance: <strong>{pkg.includedKm} KM</strong> • Extra Charge:{' '}
                    <strong>₹{pkg.extraKmCharge}/KM</strong>
                  </p>
                </div>

                <div className="flex gap-2 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setEditingPkg({ ...pkg });
                      setShowPkgForm(true);
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#061022] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Package & Price
                  </button>
                  <button
                    onClick={() => onDeletePackage(pkg.id)}
                    className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white font-bold text-xs transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: BUSINESS SETTINGS (NUMBERS, WHATSAPP, LOCATION, POLICY)       */}
      {/* ==================================================================== */}
      {activeTab === 'settings' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveSettings(draftSettings);
          }}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
        >
          <div>
            <h2 className="text-xl font-black text-[#061022]">Business Contact & Location Settings</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes saved here immediately update the header, footer, Call Now buttons, and
              WhatsApp booking links across the entire website.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {draftSettings.phones.map((ph, index) => (
              <div key={index}>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Number {index + 1}
                </label>
                <input
                  type="text"
                  value={ph}
                  onChange={(e) => {
                    const updated = [...draftSettings.phones];
                    updated[index] = e.target.value;
                    setDraftSettings({ ...draftSettings, phones: updated });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
                />
              </div>
            ))}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Primary WhatsApp Number
              </label>
              <input
                type="text"
                value={draftSettings.whatsappNumber}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Business Location
              </label>
              <input
                type="text"
                value={draftSettings.location}
                onChange={(e) => setDraftSettings({ ...draftSettings, location: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                About Business Information
              </label>
              <textarea
                rows={3}
                value={draftSettings.aboutDescription}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, aboutDescription: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Owner Rental & Document Policy
              </label>
              <textarea
                rows={3}
                value={draftSettings.rentalPolicy}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, rentalPolicy: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] text-[#061022] font-extrabold text-sm shadow-md"
            >
              Save Business Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

// ============================================================================
// PAGE 9: GARUDA AI TRIP PLANNER & SELF-DRIVE CONCIERGE (GEMINI AI + HISTORY)
// ============================================================================
function GarudaAIAssistantPage({
  settings,
  cars,
  packages,
  aiHistory,
  setAiHistory,
  navigateTo,
  buildWhatsAppUrl
}) {
  const [promptInput, setPromptInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const quickPrompts = [
    'Plan a 1-day self-drive trip from Proddatur to Gandikota & Belum Caves with KM estimate',
    'Compare Brezza 12-Hour vs 24-Hour packages for a 360 KM family trip',
    'Which car in your Proddatur fleet is best for a 6-member family trip to Tirupati?',
    'What documents and deposit rules apply when picking up a self-drive car?'
  ];

  const handleAskGemini = async (customQuery) => {
    const query = (customQuery !== undefined ? customQuery : promptInput).trim();
    if (!query || isLoading) return;

    setErrorMsg('');
    if (customQuery === undefined) setPromptInput('');

    const userEntry = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      text: query,
      timestamp: new Date().toISOString()
    };

    const updatedHistoryWithUser = [...aiHistory, userEntry];
    setAiHistory(updatedHistoryWithUser);
    setIsLoading(true);

    try {
      const { text, sources } = await callGarudaGeminiAI({
        userPrompt: query,
        chatHistory: aiHistory,
        settings,
        cars,
        packages
      });

      const modelEntry = {
        id: `msg-${Date.now()}-m`,
        role: 'model',
        text,
        sources,
        timestamp: new Date().toISOString()
      };

      setAiHistory((prev) => [...prev, modelEntry]);
    } catch (err) {
      setErrorMsg(
        'Garuda AI could not connect right now. Please try again or contact our Proddatur desk directly via Call / WhatsApp.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setAiHistory([]);
    setErrorMsg('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="bg-[#061022] text-white rounded-3xl p-8 sm:p-10 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5B800]/15 border border-[#F5B800]/40 text-[#F5B800] text-xs font-extrabold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Powered by Gemini AI • Self-Drive Trip Concierge</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black">Garuda AI Trip & Car Assistant</h1>
          <p className="text-slate-300 mt-2 text-sm sm:text-base leading-relaxed">
            Ask anything about self-drive routes from Proddatur, estimated round-trip kilometres,
            Brezza 12-Hour & 24-Hour package math, or fleet suitability. Your AI chat history is
            saved automatically on this device.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigateTo('book')}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] text-[#061022] font-extrabold text-xs sm:text-sm shadow-lg"
          >
            Book a Car Now
          </button>
          {aiHistory.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="px-4 py-3 rounded-xl bg-white/10 hover:bg-red-600/80 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear AI History</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Quick Prompts & Saved AI History Index */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#061022] flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-600" />
              <span>Popular Trip & Car Prompts</span>
            </h2>
            <div className="space-y-2">
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  disabled={isLoading}
                  onClick={() => handleAskGemini(qp)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-[#061022] text-slate-800 hover:text-white border border-slate-200 hover:border-[#061022] text-xs font-semibold leading-relaxed transition disabled:opacity-50"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>

          {/* Saved Prompt History Summary */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#061022] flex items-center gap-2">
                <History className="w-4 h-4 text-amber-600" />
                <span>Recent AI Questions ({aiHistory.filter((m) => m.role === 'user').length})</span>
              </h2>
            </div>

            {aiHistory.filter((m) => m.role === 'user').length === 0 ? (
              <p className="text-xs text-slate-500">
                Your past AI trip plans and questions will appear here for quick reference.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {aiHistory
                  .filter((m) => m.role === 'user')
                  .slice()
                  .reverse()
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <p className="font-semibold text-slate-800 line-clamp-2">{item.text}</p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-[10px] text-slate-400">
                          {new Date(item.timestamp).toLocaleString('en-IN', {
                            dateStyle: 'short',
                            timeStyle: 'short'
                          })}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAskGemini(item.text)}
                          disabled={isLoading}
                          className="text-[11px] font-bold text-amber-700 hover:underline"
                        >
                          Ask Again
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Interactive AI Conversation */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="bg-[#0A1931] text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5B800] text-[#061022] flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold">Garuda Self-Drive AI Concierge</h3>
                <p className="text-[11px] text-slate-300">
                  Real-time route distances & Proddatur fleet guidance
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Online
            </span>
          </div>

          {/* Chat Messages Feed */}
          <div className="p-6 space-y-5 min-h-[380px] max-h-[540px] overflow-y-auto bg-slate-50/70">
            {aiHistory.length === 0 ? (
              <div className="text-center py-12 max-w-md mx-auto space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-[#061022] text-[#F5B800] flex items-center justify-center mx-auto shadow-md">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h4 className="text-lg font-extrabold text-[#061022]">
                  Where are you driving from Proddatur?
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Type a destination, group size, or rental duration below—or tap any sample prompt
                  on the left—to get an instant self-drive trip plan and package estimate.
                </p>
              </div>
            ) : (
              aiHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                      msg.role === 'user'
                        ? 'bg-[#061022] text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1.5">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          msg.role === 'user' ? 'text-[#F5B800]' : 'text-amber-700'
                        }`}
                      >
                        {msg.role === 'user' ? 'You' : 'Garuda AI'}
                      </span>
                      <span
                        className={`text-[10px] ${
                          msg.role === 'user' ? 'text-slate-400' : 'text-slate-400'
                        }`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    <div className="whitespace-pre-line text-xs sm:text-sm">{msg.text}</div>

                    {/* Search Grounding Sources if returned */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-100">
                        <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                          Route / Info Sources:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.slice(0, 3).map((src, i) => (
                            <a
                              key={i}
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                            >
                              <span className="truncate max-w-[160px]">{src.title}</span>
                              <ExternalLink className="w-3 h-3 flex-shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.role === 'model' && (
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => navigateTo('book')}
                          className="px-3 py-1.5 rounded-lg bg-[#F5B800] hover:bg-[#FFD23F] text-[#061022] font-extrabold text-xs transition"
                        >
                          Proceed to Booking Form →
                        </button>
                        <a
                          href={buildWhatsAppUrl(
                            'Hello Garuda Self Drive Cars, I planned a self-drive trip using Garuda AI and would like to confirm car availability in Proddatur.'
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600 hover:text-white font-bold text-xs transition"
                        >
                          Confirm on WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-600 flex items-center gap-2.5 shadow-sm">
                  <RefreshCw className="w-4 h-4 text-amber-600 animate-spin" />
                  <span>Garuda AI is calculating routes & checking fleet options...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskGemini();
            }}
            className="p-4 bg-white border-t border-slate-200 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Ask about Proddatur trip distances, Brezza packages, or vehicle options..."
              className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
            />
            <button
              type="submit"
              disabled={isLoading || !promptInput.trim()}
              className="px-5 py-3 rounded-xl bg-[#061022] hover:bg-[#102547] text-[#F5B800] font-extrabold text-sm inline-flex items-center gap-2 transition disabled:opacity-50"
            >
              <span>Ask AI</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 10: CUSTOMER BOOKING HISTORY ("MY BOOKINGS")
// ============================================================================
function BookingHistoryPage({
  settings,
  bookings,
  savedCustomerBookings,
  navigateTo,
  buildWhatsAppUrl
}) {
  const [lookupQuery, setLookupQuery] = useState('');

  // Merge local saved bookings with live status updates from the central bookings database
  const mergedHistory = useMemo(() => {
    const map = new Map();

    // First populate from device's saved booking history
    savedCustomerBookings.forEach((localItem) => {
      const liveMatch = bookings.find((b) => b.bookingRef === localItem.bookingRef);
      map.set(localItem.bookingRef, liveMatch ? { ...localItem, ...liveMatch } : localItem);
    });

    // If the user searches by Mobile Number or Booking Reference ID, include matching records from live DB
    const q = lookupQuery.trim().toLowerCase();
    if (q.length >= 4) {
      bookings.forEach((b) => {
        const refMatch = (b.bookingRef || '').toLowerCase().includes(q);
        const phoneDigits = (b.mobileNumber || '').replace(/\D/g, '');
        const queryDigits = q.replace(/\D/g, '');
        const phoneMatch = queryDigits.length >= 4 && phoneDigits.includes(queryDigits);
        if (refMatch || phoneMatch) {
          map.set(b.bookingRef, b);
        }
      });
    }

    return Array.from(map.values()).sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '')
    );
  }, [bookings, savedCustomerBookings, lookupQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="bg-[#061022] text-white rounded-3xl p-8 sm:p-10 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#F5B800]">
            Track Requests & Past Trips
          </span>
          <h1 className="text-3xl sm:text-4xl font-black mt-2">My Booking History</h1>
          <p className="text-slate-300 mt-2 text-sm sm:text-base max-w-2xl">
            View your submitted self-drive booking requests, check live confirmation status from
            our Proddatur team, or look up any booking using your Mobile Number or Reference ID.
          </p>
        </div>
        <button
          onClick={() => navigateTo('book')}
          className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#F5B800] to-[#FFD23F] text-[#061022] font-extrabold text-sm shadow-lg self-start md:self-auto"
        >
          + New Booking Request
        </button>
      </div>

      {/* Lookup Search Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
          Find Booking by Mobile Number or Reference ID (e.g., GRD-2026-XXXX)
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={lookupQuery}
            onChange={(e) => setLookupQuery(e.target.value)}
            placeholder="Enter your 10-digit mobile number or GRD reference ID..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#061022]"
          />
        </div>
      </div>

      {/* History List */}
      {mergedHistory.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <History className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-[#061022]">No Booking History Yet</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Bookings you submit on this device appear here automatically. You can also enter your
            mobile number above to retrieve past bookings.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigateTo('book')}
              className="px-6 py-3 rounded-xl bg-[#061022] text-[#F5B800] font-extrabold text-sm"
            >
              Request Your First Self-Drive Car
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mergedHistory.map((b) => {
            const badgeStyle =
              b.status === 'Confirmed'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                : b.status === 'Completed'
                ? 'bg-blue-100 text-blue-800 border-blue-200'
                : b.status === 'Cancelled' || b.status === 'Rejected'
                ? 'bg-red-100 text-red-800 border-red-200'
                : 'bg-amber-100 text-amber-800 border-amber-200';

            const waFollowUp = buildWhatsAppUrl(
              `Hello Garuda Self Drive Cars, checking status on my booking ${b.bookingRef} (${b.carModel}) for ${b.pickupDate} at ${b.pickupTime}.`
            );

            return (
              <div
                key={b.bookingRef}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold px-3 py-1 rounded-lg bg-[#061022] text-[#F5B800]">
                      {b.bookingRef}
                    </span>
                    <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${badgeStyle}`}>
                      {b.status || 'Pending'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black text-[#061022]">{b.carModel}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{b.packageName}</p>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Customer</span>
                      <span className="font-bold text-slate-800">
                        {b.customerName} ({b.mobileNumber})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Pickup</span>
                      <span className="font-bold text-slate-800">
                        {b.pickupDate} at {b.pickupTime}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Return</span>
                      <span className="font-bold text-slate-800">
                        {b.returnDate} at {b.returnTime}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Pickup Location</span>
                      <span className="font-bold text-slate-800">{b.pickupLocation}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-200">
                      <span className="text-slate-600 font-bold">Estimated Amount</span>
                      <span className="font-black text-amber-700">
                        {b.estimatedAmount !== null && b.estimatedAmount !== undefined
                          ? formatCurrency(b.estimatedAmount)
                          : 'Quote by Owner'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={waFollowUp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Status</span>
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      navigateTo('book', {
                        carId: b.carId,
                        packageId: b.packageId || 'custom'
                      })
                    }
                    className="py-2.5 px-4 rounded-xl bg-[#061022] hover:bg-[#102547] text-[#F5B800] font-extrabold text-xs transition"
                  >
                    Book Again
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}