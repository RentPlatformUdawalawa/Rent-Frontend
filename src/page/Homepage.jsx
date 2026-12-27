import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bike,
  MapPin,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Star,
  ArrowRight,
  CheckCircle2,
  Compass,
  Zap,
  MessageSquare,
  AlertCircle,
  X,
  Navigation,
  FileText,
  ShieldCheck,
  CreditCard,
  Ticket,
  Car,
  Droplets,
  Utensils,
  Sparkles,
  Users,
  Instagram,
  TreePine,
  Wallet,
  CupSoda,
  CircleDot,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { toast } from "react-toastify";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "https://rent-backend-pw7s.onrender.com") + "/api";

const resolveImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http://localhost:5000")) {
    return image.replace("http://localhost:5000", "https://rent-backend-pw7s.onrender.com");
  }
  if (image.startsWith("http://rent-backend-pw7s.onrender.com")) {
    return image.replace("http://rent-backend-pw7s.onrender.com", "https://rent-backend-pw7s.onrender.com");
  }
  return image;
};

const fallbackImageForCategory = (category) => {
  const emoji = category === "scooter" ? "🛵" : category === "threewheeler" ? "🛺" : "🚲";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#17233b"/><text x="400" y="280" text-anchor="middle" font-size="150">${emoji}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const TOUR_PACKAGES = [
  {
    id: "dam-ride",
    badge: "01. DAM RIDE",
    title: "Bicycle Rental",
    subtitle: "4 Hours Scenic Dam Trail",
    duration: "4 Hours",
    timeSlots: ["5:00 AM – 9:00 AM", "3:00 PM – 7:00 PM"],
    image: "/images/safari_vibe_AI.png",
    accent: "emerald",
    highlights: [
      "Udawalawe Reservoir",
      "Reservoir Bund",
      "4 km Dam Road",
      "Photo Opportunities",
      "Enjoy Nature",
    ],
    pricingOptions: [{ label: "Per Bicycle", people: 1, price: 600 }],
    flatPrice: 600,
  },
  {
    id: "half-day",
    badge: "02. HALF DAY",
    title: "Udawalawe Village Experience",
    subtitle: "Guided Tour Package",
    duration: "2:30 PM – 8:30 PM (6 Hours)",
    timeSlots: ["2:30 PM – 8:30 PM (6 Hours)"],
    image: "/images/fleet_vibe.png",
    accent: "amber",
    highlights: [
      "Katupila Wewa Boat Safari (Bird Watching)",
      "Udawalawe Dam (Sunset)",
      "Luxury Udawalawe Restaurant (Dinner)",
      "Modern Billiards – Pool Game",
      "Free Tuk-tuk Drop-off",
    ],
    pricingOptions: [
      { label: "1 Person", people: 1, price: 10000 },
      { label: "2 People", people: 2, price: 19000 },
      { label: "3 People", people: 3, price: 27000 },
    ],
  },
  {
    id: "full-day",
    badge: "03. FULL DAY",
    title: "Udawalawe Village Experience",
    subtitle: "Guided Full Day Tour",
    duration: "10:00 AM – 9:00 PM (11 Hours)",
    timeSlots: ["10:00 AM – 9:00 PM (11 Hours)"],
    image: "/images/hero_bg.png",
    accent: "teal",
    popular: true,
    highlights: [
      "Katupila Wewa Boat Safari (Bird Watching)",
      "Flying Fox Point",
      "King Coconut Break",
      "Udawalawe Dam (Sunset)",
      "Elephant Transit Home",
      "Luxury Udawalawe Restaurant (Dinner)",
      "Modern Billiards – Pool Game",
      "Free Tuk-tuk Drop-off",
    ],
    pricingOptions: [
      { label: "1 Person", people: 1, price: 12000 },
      { label: "2 People", people: 2, price: 22000 },
      { label: "3 People", people: 3, price: 30000 },
    ],
  },
];

const PACKAGE_INCLUSIONS = [
  { icon: Ticket, label: "All Tickets" },
  { icon: Car, label: "Transport" },
  { icon: CupSoda, label: "King Coconut" },
  { icon: Droplets, label: "Drinking Water" },
  { icon: Sparkles, label: "Beer or Juice" },
  { icon: Utensils, label: "Dinner" },
  { icon: CircleDot, label: "Billiards Game" },
  { icon: Navigation, label: "Free Tuk-tuk Drop-off" },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [bicycles, setBicycles] = useState([]);
  const [bookedVehicleNumbers, setBookedVehicleNumbers] = useState(new Set());
  const [vehicleTab, setVehicleTab] = useState("bicycle");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedBicycle, setSelectedBicycle] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [bookingSuccessData, setBookingSuccessData] = useState(null);

  const [selectedTierByPkg, setSelectedTierByPkg] = useState({
    "dam-ride": 0,
    "half-day": 0,
    "full-day": 0,
  });
  const [packageModal, setPackageModal] = useState(null);
  const [pkgBookingForm, setPkgBookingForm] = useState({
    guestName: "",
    phone: "",
    date: "",
    timeSlot: "",
    tierIndex: 0,
    vehicleNumber: "",
    paymentMethod: "cash",
    notes: "",
  });
  const [submittingBooking, setSubmittingBooking] = useState(false);

  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [bookingForm, setBookingForm] = useState({
    name: "",
    email: "",
    phone: "",
    startTime: "",
    endTime: "",
    rentalType: "hourly",
    paymentMethod: "cash",
    timeSlot: "",
    notes: "",
  });

  useEffect(() => {
    fetchBicycles();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
          }
        });
      },
      { threshold: 0.06 }
    );

    const elements = document.querySelectorAll(".reveal-on-scroll");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const fetchBicycles = async () => {
    try {
      const res = await fetch(`${API_BASE}/bicycles`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const vehicles = Array.isArray(data) ? data : [];
      setBicycles(vehicles);

      const availabilityResults = await Promise.all(
        vehicles.map(async (bike) => {
          try {
            const availabilityRes = await fetch(
              `${API_BASE}/bicycles/${bike.bicyclenumber}/availability`
            );
            if (!availabilityRes.ok) return { bicyclenumber: bike.bicyclenumber, booked: false };
            const slots = await availabilityRes.json();
            return {
              bicyclenumber: bike.bicyclenumber,
              booked: Array.isArray(slots) && slots.length > 0,
            };
          } catch {
            return { bicyclenumber: bike.bicyclenumber, booked: false };
          }
        })
      );

      setBookedVehicleNumbers(
        new Set(
          availabilityResults
            .filter((item) => item.booked)
            .map((item) => item.bicyclenumber)
        )
      );
    } catch (error) {
      console.error("Error fetching bicycles:", error);
      setBicycles([]);
    }
  };

  const fetchAvailability = async (bicyclenumber) => {
    setCheckingAvailability(true);
    try {
      const res = await fetch(`${API_BASE}/bicycles/${bicyclenumber}/availability`);
      if (res.ok) {
        const data = await res.json();
        setBookedSlots(Array.isArray(data) ? data : []);
      } else {
        setBookedSlots([]);
      }
    } catch (err) {
      console.error("Error checking availability:", err);
      setBookedSlots([]);
    } finally {
      setCheckingAvailability(false);
    }
  };

  useEffect(() => {
    if (!bookingForm.startTime || !bookingForm.endTime) {
      setAvailabilityError("");
      return;
    }

    const selStart = new Date(bookingForm.startTime);
    const selEnd = new Date(bookingForm.endTime);

    if (selEnd <= selStart) {
      setAvailabilityError("End date & time must be after Start date & time.");
      return;
    }

    const overlap = bookedSlots.some((slot) => {
      const slotStart = new Date(slot.startTime);
      const slotEnd = slot.endTime
        ? new Date(slot.endTime)
        : new Date(slotStart.getTime() + 24 * 60 * 60 * 1000);
      return selStart < slotEnd && selEnd > slotStart;
    });

    if (overlap) {
      setAvailabilityError(
        "⚠️ Selected vehicle is ALREADY RESERVED during this time window. Please select another date or vehicle."
      );
    } else {
      setAvailabilityError("");
    }
  }, [bookingForm.startTime, bookingForm.endTime, bookedSlots]);

  const calculateTotalCost = () => {
    if (!bookingForm.startTime || !bookingForm.endTime || !selectedBicycle) return null;
    const start = new Date(bookingForm.startTime);
    const end = new Date(bookingForm.endTime);
    if (end <= start) return null;

    const durationHours = (end - start) / (1000 * 60 * 60);
    const durationDays = (end - start) / (1000 * 60 * 60 * 24);
    const durationWeeks = (end - start) / (1000 * 60 * 60 * 24 * 7);

    switch (bookingForm.rentalType) {
      case "dam_ride": {
        const blocks = Math.max(1, Math.ceil(durationHours / 4));
        return blocks * 600;
      }
      case "hourly": {
        const rawHourly = Math.max(1, Math.ceil(durationHours)) * selectedBicycle.pricePerHour;
        const maxDailyCap = Math.max(1, Math.ceil(durationDays)) * selectedBicycle.pricePerDay;
        return Math.min(rawHourly, maxDailyCap);
      }
      case "daily": {
        const rawDaily = Math.max(1, Math.ceil(durationDays)) * selectedBicycle.pricePerDay;
        const maxWeeklyCap = Math.max(1, Math.ceil(durationWeeks)) * selectedBicycle.pricePerWeek;
        return Math.min(rawDaily, maxWeeklyCap);
      }
      case "weekly":
        return Math.max(1, Math.ceil(durationWeeks)) * selectedBicycle.pricePerWeek;
      default:
        return null;
    }
  };

  const openBookingModal = (bike) => {
    const userStored = localStorage.getItem("user");
    const user = userStored ? JSON.parse(userStored) : null;

    if (!user) {
      toast.info("Please login or create an account to book a vehicle.");
      navigate("/login");
      return;
    }

    setSelectedBicycle(bike);
    setBookingForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      startTime: "",
      endTime: "",
      rentalType: (bike.vehicleCategory || "bicycle") === "bicycle" ? "dam_ride" : "hourly",
      paymentMethod: "cash",
      timeSlot: "",
      notes: "",
    });
    setAvailabilityError("");
    fetchAvailability(bike.bicyclenumber);
    setShowBooking(true);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingForm.phone.trim()) {
      toast.error("Phone number is required to place an order.");
      return;
    }

    if (!bookingForm.startTime || !bookingForm.endTime) {
      toast.error("Please select both start and end time.");
      return;
    }

    if (availabilityError) {
      toast.error("Cannot complete booking: Date slot unavailable.");
      return;
    }

    setSubmittingBooking(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookingKind: "vehicle",
          userEmail: bookingForm.email,
          name: bookingForm.name,
          phone: bookingForm.phone,
          bicyclenumber: selectedBicycle.bicyclenumber,
          startTime: bookingForm.startTime,
          endTime: bookingForm.endTime,
          rentalType: bookingForm.rentalType,
          paymentMethod: bookingForm.paymentMethod,
          timeSlot: bookingForm.timeSlot,
          notes: bookingForm.notes,
        }),
      });

      const result = await res.json();
      if (res.ok) {
        toast.success("🎉 Booking Confirmed! Saved to your DAM TOURS account.");
        setBookingSuccessData({
          orderId: result._id || `DAM-${Math.floor(100000 + Math.random() * 900000)}`,
          bikeName: selectedBicycle.name,
          bicyclenumber: selectedBicycle.bicyclenumber,
          startTime: bookingForm.startTime,
          endTime: bookingForm.endTime,
          rentalType: bookingForm.rentalType,
          paymentMethod: bookingForm.paymentMethod,
          totalCost: result.totalCost ?? calculateTotalCost(),
          userName: bookingForm.name,
          phone: bookingForm.phone,
        });
        setShowBooking(false);
        setBookedVehicleNumbers((current) => {
          const next = new Set(current);
          next.add(selectedBicycle.bicyclenumber);
          return next;
        });
        fetchBicycles();
      } else {
        toast.error(result.error || "Booking failed.");
      }
    } catch {
      toast.error("Network connection error. Please try again.");
    } finally {
      setSubmittingBooking(false);
    }
  };

  const openPackageModal = (pkg) => {
    const userStored = localStorage.getItem("user");
    const user = userStored ? JSON.parse(userStored) : null;
    const today = new Date().toISOString().slice(0, 10);

    setPackageModal(pkg);
    setPkgBookingForm({
      guestName: user?.name || "",
      phone: user?.phone || "",
      date: today,
      timeSlot: pkg.timeSlots[0],
      tierIndex: selectedTierByPkg[pkg.id] || 0,
      vehicleNumber: "",
      paymentMethod: "cash",
      notes: "",
    });
  };

  const buildPackageTimes = (pkg, dateStr, timeSlot) => {
    const baseDate = dateStr || new Date().toISOString().slice(0, 10);
    if (pkg.id === "dam-ride") {
      const isMorning = timeSlot.startsWith("5:00 AM");
      return {
        startTime: new Date(`${baseDate}T${isMorning ? "05:00" : "15:00"}:00`).toISOString(),
        endTime: new Date(`${baseDate}T${isMorning ? "09:00" : "19:00"}:00`).toISOString(),
      };
    }
    if (pkg.id === "half-day") {
      return {
        startTime: new Date(`${baseDate}T14:30:00`).toISOString(),
        endTime: new Date(`${baseDate}T20:30:00`).toISOString(),
      };
    }
    return {
      startTime: new Date(`${baseDate}T10:00:00`).toISOString(),
      endTime: new Date(`${baseDate}T21:00:00`).toISOString(),
    };
  };

  const handlePackageOnlineSubmit = async (e) => {
    e.preventDefault();
    if (!packageModal) return;

    const token = localStorage.getItem("token");
    const userStored = localStorage.getItem("user");
    if (!token || !userStored) {
      toast.info("Please login to save your booking online, or click Book via WhatsApp below.");
      navigate("/login");
      return;
    }

    if (!pkgBookingForm.phone.trim()) {
      toast.error("Please enter your phone / WhatsApp number.");
      return;
    }

    if (!pkgBookingForm.vehicleNumber) {
      toast.error("Please select a vehicle for your package.");
      return;
    }

    const chosenTier =
      packageModal.pricingOptions[pkgBookingForm.tierIndex] || packageModal.pricingOptions[0];
    const { startTime, endTime } = buildPackageTimes(
      packageModal,
      pkgBookingForm.date,
      pkgBookingForm.timeSlot
    );

    setSubmittingBooking(true);
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookingKind: "package",
          packageId: packageModal.id,
          bicyclenumber: pkgBookingForm.vehicleNumber,
          peopleCount: chosenTier.people,
          timeSlot: pkgBookingForm.timeSlot,
          notes: pkgBookingForm.notes,
          phone: pkgBookingForm.phone,
          paymentMethod: pkgBookingForm.paymentMethod,
          startTime,
          endTime,
        }),
      });

      const result = await res.json();
      if (res.ok) {
        toast.success("🎉 Tour Package Confirmed & Saved!");
        setBookingSuccessData({
          orderId: result._id || `DAM-${Math.floor(100000 + Math.random() * 900000)}`,
          bikeName: `${packageModal.badge} — ${packageModal.title} (${chosenTier.label}) · ${
            bicycles.find((vehicle) => vehicle.bicyclenumber === pkgBookingForm.vehicleNumber)?.name ||
            pkgBookingForm.vehicleNumber
          }`,
          bicyclenumber: result.bicyclenumber || pkgBookingForm.vehicleNumber,
          startTime,
          endTime,
          rentalType: packageModal.id,
          paymentMethod: pkgBookingForm.paymentMethod,
          timeSlot: pkgBookingForm.timeSlot,
          totalCost: result.totalCost ?? chosenTier.price,
          userName: pkgBookingForm.guestName,
          phone: pkgBookingForm.phone,
        });
        setBookedVehicleNumbers((current) =>
          new Set([...current, result.bicyclenumber || pkgBookingForm.vehicleNumber])
        );
        fetchBicycles();
        setPackageModal(null);
      } else {
        toast.error(result.error || "Package booking failed.");
      }
    } catch {
      toast.error("Network connection error. Please try again.");
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handlePackageWhatsAppOnly = () => {
    if (!packageModal) return;
    if (!pkgBookingForm.vehicleNumber) {
      toast.error("Please select a vehicle for your package.");
      return;
    }

    const chosenTier =
      packageModal.pricingOptions[pkgBookingForm.tierIndex] || packageModal.pricingOptions[0];
    const message = [
      `Hello DAM TOURS! 🚲`,
      `I would like to book this package:`,
      `• Package: ${packageModal.badge} - ${packageModal.title}`,
      `• Option: ${chosenTier.label} (LKR ${chosenTier.price.toLocaleString()})`,
      `• Vehicle: ${bicycles.find((vehicle) => vehicle.bicyclenumber === pkgBookingForm.vehicleNumber)?.name || pkgBookingForm.vehicleNumber}`,
      `• Date: ${pkgBookingForm.date || "Flexible"}`,
      `• Time: ${pkgBookingForm.timeSlot}`,
      `• Payment: ${pkgBookingForm.paymentMethod === "card" ? "Card (VISA/Mastercard)" : "Cash"}`,
      pkgBookingForm.guestName ? `• Name: ${pkgBookingForm.guestName}` : null,
      pkgBookingForm.phone ? `• Phone: ${pkgBookingForm.phone}` : null,
      pkgBookingForm.notes ? `• Notes: ${pkgBookingForm.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      `https://wa.me/94769131967?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setPackageModal(null);
  };

  const getUpcomingAvailability = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      const dayStart = new Date(date);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const booked = bookedSlots.some((slot) => {
        const slotStart = new Date(slot.startTime);
        const slotEnd = slot.endTime
          ? new Date(slot.endTime)
          : new Date(slotStart.getTime() + 24 * 60 * 60 * 1000);
        return slotStart <= dayEnd && slotEnd >= dayStart;
      });

      return { date, booked };
    });
  };

  const applyDamRidePreset = (slotType, dateInput = null) => {
    const baseDate = dateInput
      ? new Date(dateInput)
      : bookingForm.startTime
      ? new Date(bookingForm.startTime)
      : new Date();
    const yyyyMmDd = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(baseDate.getDate()).padStart(2, "0")}`;

    const isMorning = slotType === "morning";
    const startTime = `${yyyyMmDd}T${isMorning ? "05:00" : "15:00"}`;
    const endTime = `${yyyyMmDd}T${isMorning ? "09:00" : "19:00"}`;

    setBookingForm((prev) => ({
      ...prev,
      rentalType: "dam_ride",
      timeSlot: isMorning ? "5:00 AM – 9:00 AM" : "3:00 PM – 7:00 PM",
      startTime,
      endTime,
    }));
  };

  const selectAvailabilityDay = (date) => {
    if (bookingForm.rentalType === "dam_ride") {
      applyDamRidePreset("afternoon", date);
      return;
    }

    const toLocalInput = (value) => {
      const offset = value.getTimezoneOffset() * 60000;
      return new Date(value.getTime() - offset).toISOString().slice(0, 16);
    };
    const start = new Date(date);
    start.setHours(9, 0, 0, 0);
    const end = new Date(date);
    end.setHours(17, 0, 0, 0);

    setBookingForm({
      ...bookingForm,
      startTime: toLocalInput(start),
      endTime: toLocalInput(end),
    });
  };

  const TYPE_FILTERS = {
    bicycle: ["All", "Mountain", "Road", "Hybrid"],
    threewheeler: ["All", "Standard", "Tourist", "AC"],
    scooter: ["All", "Electric", "Petrol", "Other"],
  };

  const getVehicleStatus = (bike) => {
    if (!bike.isAvailable) return "Unavailable";
    if (bike.isBooked || bookedVehicleNumbers.has(bike.bicyclenumber)) return "Booked";
    return "Ready for Rental";
  };

  const filteredBicycles = bicycles
    .filter((b) => (b.vehicleCategory || "bicycle") === vehicleTab)
    .filter((b) => selectedCategory === "All" || b.type?.toLowerCase() === selectedCategory.toLowerCase());

  const nowISO = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans scroll-smooth selection:bg-emerald-500/30 transition-colors duration-300">
      <Navbar />

      {/* ==================== HERO SECTION ==================== */}
      <section id="hero" className="relative min-h-[82vh] flex items-center overflow-hidden py-16 lg:py-20 px-4">
        {/* Background scenery */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero_bg.png"
            alt="Udawalawe Elephant & Lake Landscape"
            className="w-full h-full object-cover filter brightness-75 dark:brightness-50"
          />
          <div className="absolute inset-0 bg-slate-950/55"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Content */}
          <div className="lg:col-span-7 text-left animate-slide-up">
            {/* Brand + Location Pill */}
            <div className="inline-flex items-center gap-2.5 mb-6 px-4 py-2 bg-white/10 border border-white/20 backdrop-blur-sm rounded-full">
              <MapPin size={15} className="text-emerald-300 shrink-0" />
              <span className="text-white/90 font-semibold text-xs">
                Near Luxury Cafe Restaurant, Udawalawe
              </span>
            </div>

            <p className="text-white/70 font-semibold uppercase tracking-[0.18em] text-xs sm:text-sm mb-3">
              DAM TOURS • Bicycle & Vehicle Rentals
            </p>

            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-bold text-white mb-5 tracking-tight leading-[1.06]">
              Explore Udawalawe <br />
              <span className="text-emerald-300">Your Way</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-200 mb-8 max-w-2xl leading-relaxed">
              <span className="font-semibold text-white">Discover Udawalawe on two wheels.</span>{" "}
              From our LKR 600 Dam Ride to guided Half-Day & Full-Day Village Experiences — ride freely along reservoir bunds, boat safaris & wildlife trails.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 mb-9 max-w-2xl">
              {[
                { icon: Bike, text: "Rent a Bicycle & Explore Freely" },
                { icon: Car, text: "Vehicle Rentals for Your Journey" },
                { icon: TreePine, text: "Enjoy the Natural Beauty of Udawalawe" },
                { icon: Wallet, text: "Affordable Rates & Great Service" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3"
                >
                  <div className="text-emerald-300 shrink-0">
                    <item.icon size={17} />
                  </div>
                  <span className="text-sm text-white/90">{item.text}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#packages"
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-white px-7 py-3.5 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2.5 group"
              >
                <Compass size={20} />
                Explore Tour Packages
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </a>

              <a
                href="#fleet"
                className="w-full sm:w-auto bg-white/10 hover:bg-white/15 text-white px-7 py-3.5 rounded-xl font-semibold text-sm transition-colors border border-white/25 flex items-center justify-center gap-2"
              >
                <Zap size={18} />
                Rent a Vehicle
              </a>

              <a
                href="https://wa.me/94769131967?text=Hi%20DAM%20TOURS!%20I%20would%20like%20to%20inquire%20about%20bicycle%20rentals%20or%20tour%20packages%20in%20Udawalawe."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto text-white/80 hover:text-white px-4 py-3.5 font-medium text-sm transition-colors flex items-center justify-center gap-2.5"
              >
                <MessageSquare size={18} className="text-emerald-400" />
                076 913 1967
              </a>
            </div>
          </div>

          {/* Featured tour image */}
          <div className="lg:col-span-5 hidden lg:block relative">
            <div className="relative h-[420px] w-full">
              <div className="absolute top-4 right-2 w-80 bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-lg z-10">
                <img
                  src="/images/safari_vibe_AI.png"
                  alt="Udawalawe Dam Ride Cycling"
                  className="w-full h-56 object-cover rounded-xl"
                />
                <div className="pt-3 px-1.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Most Popular Ride
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Dam Ride — 4 Hours
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold text-xs">
                    LKR 600
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SIGNATURE TOUR PACKAGES (FROM DAM TOURS FLYER) ==================== */}
      <section
        id="packages"
        className="reveal-on-scroll py-20 px-4 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm mb-3 block">
              DAM TOURS Packages
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
              Choose your experience
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg mt-3">
              Whether you want a peaceful 4-hour bicycle ride along the reservoir bund or an all-inclusive guided village & wildlife tour.
            </p>
          </div>

          {/* 3 Packages Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {TOUR_PACKAGES.map((pkg) => {
              const selectedIdx = selectedTierByPkg[pkg.id] || 0;
              const activeTier = pkg.pricingOptions[selectedIdx] || pkg.pricingOptions[0];

              return (
                <div
                  key={pkg.id}
                  className={`relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col justify-between bg-white dark:bg-slate-950 ${
                    pkg.accent === "amber"
                      ? "ring-1 ring-amber-400/30"
                      : pkg.accent === "teal"
                      ? "ring-1 ring-teal-400/30"
                      : "ring-1 ring-emerald-400/30"
                  }`}
                >
                  {pkg.popular && (
                    <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-white/90 text-slate-900 font-semibold text-xs">
                      Popular
                    </div>
                  )}

                  <div>
                    {/* Package Header Image */}
                    <div className="h-52 relative overflow-hidden">
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                      <div className="absolute bottom-4 left-5 right-5">
                        <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-white font-medium text-xs mb-1.5">
                          {pkg.badge}
                        </span>
                        <h3 className="text-2xl font-black text-white leading-tight">
                          {pkg.title}
                        </h3>
                        <p className="text-white/75 text-sm mt-0.5">{pkg.subtitle}</p>
                      </div>
                    </div>

                    {/* Package Body */}
                    <div className="p-6 space-y-5">
                      {/* Time Badge */}
                      <div className="flex items-center gap-2.5 bg-slate-100 dark:bg-slate-900 rounded-xl px-4 py-3 text-slate-700 dark:text-slate-200">
                        <Clock size={18} className="text-slate-500 shrink-0" />
                        <div className="text-sm font-medium leading-snug">
                          {pkg.id === "dam-ride" ? (
                            <>
                              <span className="block font-black">4 Hours</span>
                              <span className="text-slate-600 dark:text-slate-300">
                                5:00 AM – 9:00 AM or 3:00 PM – 7:00 PM
                              </span>
                            </>
                          ) : (
                            <span>Tour Time: {pkg.duration}</span>
                          )}
                        </div>
                      </div>

                      {/* Highlights */}
                      <ul className="space-y-2.5">
                        {pkg.highlights.map((item, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 font-medium">
                            <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Pricing + Book Button */}
                  <div className="p-6 pt-0 space-y-4">
                    {pkg.pricingOptions.length === 1 ? (
                      <div className="bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white rounded-xl p-4 text-center">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Only
                        </p>
                        <p className="text-2xl font-bold tracking-tight">
                          LKR {pkg.flatPrice.toLocaleString()}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Users size={13} className="text-emerald-500" /> Select Group Size:
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {pkg.pricingOptions.map((opt, idx) => (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() =>
                                setSelectedTierByPkg((prev) => ({ ...prev, [pkg.id]: idx }))
                              }
                              className={`p-2.5 rounded-lg border text-center transition-colors ${
                                selectedIdx === idx
                                  ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-600 dark:border-emerald-400 text-emerald-800 dark:text-emerald-200"
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400"
                              }`}
                            >
                              <span className="block text-[10px] font-bold uppercase">
                                {opt.label}
                              </span>
                              <span className="block text-xs font-black mt-0.5">
                                LKR {opt.price.toLocaleString()}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => openPackageModal(pkg)}
                      className="w-full py-3.5 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageSquare size={17} />
                      Book {pkg.badge.split(" ").slice(1).join(" ")} — LKR{" "}
                      {activeTier.price.toLocaleString()}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* What's Included Strip (Half Day & Full Day) */}
          <div className="mt-12 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  What&apos;s Included?
                </h3>
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mt-0.5">
                  For Half Day &amp; Full Day Packages Only
                </p>
              </div>
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                <CreditCard size={18} className="text-emerald-500" />
                <span className="text-xs font-black text-slate-800 dark:text-slate-200">
                  Card Payment Available:
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold">
                  VISA
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold">
                  Mastercard
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {PACKAGE_INCLUSIONS.map((inc, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5 text-center flex flex-col items-center justify-center gap-2 hover:border-emerald-500/40 transition-all group"
                >
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 group-hover:scale-110 transition-transform">
                    <inc.icon size={18} />
                  </div>
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 leading-tight">
                    {inc.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== VEHICLE FLEET (LIVE ONLINE BOOKING) ==================== */}
      <section
        id="fleet"
        className="reveal-on-scroll py-20 px-4 bg-slate-50 dark:bg-slate-950 transition-colors"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-14 gap-6">
            <div>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm block mb-2">
                DAM TOURS Online Fleet
              </span>
              <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
                Choose your ride
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg max-w-xl mt-2">
                {vehicleTab === "bicycle"
                  ? "All bicycles are fully inspected, tuned, and equipped with helmets, water bottle holders & safety locks."
                  : vehicleTab === "scooter"
                  ? "All scooters are serviced, safety-checked, and ready for convenient Udawalawe rides."
                  : "All three-wheelers are well-maintained, licensed, and equipped for comfortable village & park trips."}
              </p>
            </div>

            {/* Vehicle Category Tabs */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => { setVehicleTab("bicycle"); setSelectedCategory("All"); }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                    vehicleTab === "bicycle"
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Bike size={18} /> Bicycles
                </button>
                <button
                  onClick={() => { setVehicleTab("threewheeler"); setSelectedCategory("All"); }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                    vehicleTab === "threewheeler"
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Car size={18} /> Three Wheelers
                </button>
                <button
                  onClick={() => { setVehicleTab("scooter"); setSelectedCategory("All"); }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                    vehicleTab === "scooter"
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Zap size={18} /> Scooters
                </button>
              </div>

              {/* Sub-type Filter */}
              <div className="flex flex-wrap gap-2">
                {TYPE_FILTERS[vehicleTab].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedCategory === cat
                        ? "bg-emerald-600 text-white"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBicycles.map((bike) => (
              <div
                key={bike._id}
                className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="h-60 relative overflow-hidden bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center">
                    {bike.image ? (
                      <img
                        src={resolveImageUrl(bike.image)}
                        alt={bike.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = fallbackImageForCategory(bike.vehicleCategory);
                        }}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
                        {bike.vehicleCategory === "threewheeler"
                          ? <Car size={72} />
                          : bike.vehicleCategory === "scooter"
                          ? <Zap size={72} />
                          : <Bike size={80} className="group-hover:text-emerald-500 transition-colors" />}
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1.5 bg-slate-900/90 text-white rounded-full text-[11px] font-black uppercase tracking-wider shadow-md backdrop-blur-sm">
                        {bike.type || "Adventure"}
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold backdrop-blur-md ${
                          getVehicleStatus(bike) === "Unavailable"
                            ? "bg-red-500/20 border border-red-500/40 text-red-700 dark:text-red-400"
                            : getVehicleStatus(bike) === "Booked"
                            ? "bg-slate-100 border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                            : "bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-300"
                        }`}
                      >
                        {getVehicleStatus(bike)}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {bike.name}
                        </h3>
                        <p className="text-slate-400 dark:text-slate-500 font-mono text-xs mt-1">
                          {bike.vehicleCategory === "threewheeler" ? "3W" : bike.vehicleCategory === "scooter" ? "SC" : "Bike"} ID: #{bike.bicyclenumber}
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredBicycles.length === 0 && (
            <div className="text-center py-16 bg-white dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 mt-8">
              {vehicleTab === "threewheeler"
                ? <Car size={56} className="mx-auto mb-4 text-slate-400 dark:text-slate-600" />
                : vehicleTab === "scooter"
                ? <Zap size={56} className="mx-auto mb-4 text-slate-400 dark:text-slate-600" />
                : <Bike size={56} className="mx-auto text-slate-400 dark:text-slate-600 mb-4" />}
              <p className="text-slate-600 dark:text-slate-300 font-bold text-lg">
                {vehicleTab === "threewheeler"
                  ? "No three-wheelers listed online yet — WhatsApp us for instant booking!"
                  : vehicleTab === "scooter"
                  ? "No scooters listed online yet — WhatsApp us for instant booking!"
                  : `No bicycles found for "${selectedCategory}".`}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ==================== WHY CHOOSE DAM TOURS ==================== */}
      <section
        id="experience"
        className="reveal-on-scroll py-20 px-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 transition-colors"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <div>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm block mb-2">
              Why Choose DAM TOURS?
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight leading-[1.1] mb-6">
              Make your trip unforgettable
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
              Located right near Luxury Cafe Restaurant in Udawalawe, DAM TOURS gives travelers complete freedom to experience lakeside sunsets, Katupila Wewa bird watching, elephants, and village life.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {[
                { title: "Explore at your own pace", desc: "Flexible 4hr, half-day & full-day rides" },
                { title: "Perfect for tourists & locals", desc: "Friendly local guidance & safe routes" },
                { title: "Experience wildlife & nature", desc: "Dam bunds, reservoir & Elephant Transit Home" },
                { title: "Travel smart, travel better", desc: "Clean gear, tuk-tuk drop-off & card payments" },
              ].map((feat, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3"
                >
                  <CheckCircle2 className="text-emerald-500 w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-black text-slate-900 dark:text-white">{feat.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
              <Sparkles size={18} className="text-emerald-500" />
              <span className="font-black text-sm italic text-slate-900 dark:text-white">
                &ldquo;Travel More... Live More...&rdquo;
              </span>
            </div>
          </div>

          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 group card-modern-hover">
            <img
              src="/images/safari_vibe_AI.png"
              alt="DAM TOURS Udawalawe Dam Ride"
              className="w-full h-[430px] object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent flex items-end p-8">
              <div className="text-white">
                <span className="px-3 py-1.5 bg-white/15 text-white text-xs font-medium rounded-full inline-block">
                  4 km Dam Road • Reservoir Bund
                </span>
                <h3 className="text-2xl font-bold mt-2">Udawalawe Reservoir Sunset Ride</h3>
                <p className="text-slate-300 text-xs mt-1">
                  Start at 5:00 AM for misty mornings or 3:00 PM for golden hour sunsets.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== REVIEWS SECTION ==================== */}
      <section id="reviews" className="reveal-on-scroll py-20 px-4 bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm block mb-2">
              Guest Feedback
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
              What riders say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah & Mark",
                location: "United Kingdom 🇬🇧",
                review: "The Half Day Village Experience with DAM TOURS was unreal! Boat safari at Katupila Wewa, sunset on the dam, dinner and pool game — worth every rupee.",
                rating: 5,
                tag: "Half Day Tour",
              },
              {
                name: "Julien Dupont",
                location: "France 🇫🇷",
                review: "Did the 4-hour Dam Ride at 3 PM for just LKR 600. Great mountain bikes, super friendly owner and amazing reservoir views!",
                rating: 5,
                tag: "Dam Ride",
              },
              {
                name: "Dilshan & Friends",
                location: "Colombo, Sri Lanka 🇱🇰",
                review: "Full Day package covered everything — King coconut, Flying Fox point, Elephant Transit Home, dinner and free tuk-tuk drop-off!",
                rating: 5,
                tag: "Full Day Tour",
              },
            ].map((rev, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex text-slate-400 gap-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} size={18} className="fill-current" />
                      ))}
                    </div>
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-bold uppercase border border-emerald-500/20">
                      {rev.tag}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6 italic">
                    &ldquo;{rev.review}&rdquo;
                  </p>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-between items-center">
                  <p className="font-bold text-slate-900 dark:text-white text-sm">{rev.name}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{rev.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CONTACT & MAP ==================== */}
      <section id="contact" className="reveal-on-scroll py-20 px-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm block mb-2">
              Location &amp; Contact
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
              Find DAM TOURS
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 p-8 rounded-3xl flex flex-col justify-between card-modern-hover">
              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">DAM TOURS Hub</h3>
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    Bicycle &amp; Vehicle Rentals
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500 shrink-0">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Address</p>
                      <p className="text-slate-800 dark:text-slate-200 font-semibold text-sm">
                        Near Luxury Cafe Restaurant, Udawalawe, Sri Lanka
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500 shrink-0">
                      <Phone size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Phone / WhatsApp</p>
                      <a
                        href="tel:+94769131967"
                        className="text-slate-800 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold text-sm transition-colors"
                      >
                        076 913 1967 (+94 76 913 1967)
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500 shrink-0">
                      <Mail size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Email</p>
                      <a
                        href="mailto:damtours100@gmail.com"
                        className="text-slate-800 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold text-sm transition-colors break-all"
                      >
                        damtours100@gmail.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0">
                      <Instagram size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Instagram</p>
                      <a
                        href="https://www.instagram.com/damtour_s"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-800 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold text-sm transition-colors"
                      >
                        @damtour_s
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500 shrink-0">
                      <Clock size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Operating Hours</p>
                      <p className="text-slate-800 dark:text-slate-200 font-semibold text-sm">
                        5:00 AM – 9:00 PM (Daily)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mt-6">
                <a
                  href="https://wa.me/94769131967?text=Hi%20DAM%20TOURS!%20I%20want%20to%20inquire%20about%20renting%20a%20bicycle%20or%20tour%20package."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-4 rounded-2xl font-black text-center text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                >
                  <MessageSquare size={18} /> WhatsApp Us Now
                </a>
                <a
                  href="https://maps.app.goo.gl/TecSC4R79z12yKcP6"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 py-3.5 rounded-2xl font-bold text-center text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Navigation size={16} className="text-emerald-500" /> Open in Google Maps
                </a>
              </div>
            </div>

            {/* Google Map Embed */}
            <div className="lg:col-span-2 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl overflow-hidden min-h-[420px] shadow-sm relative card-modern-hover">
              <iframe
                title="DAM TOURS Udawalawe Location Map"
                src="https://maps.google.com/maps?cid=9128377719347648777&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: "420px" }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== PACKAGE WHATSAPP BOOKING MODAL ==================== */}
      {packageModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden my-8">
            <div className="px-7 py-5 flex justify-between items-center text-white bg-slate-900 dark:bg-slate-800">
              <div>
                <span className="font-medium text-xs text-white/70">
                  {packageModal.badge}
                </span>
                <h3 className="text-xl font-semibold">{packageModal.title}</h3>
              </div>
              <button
                onClick={() => setPackageModal(null)}
                className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePackageOnlineSubmit} className="p-6 sm:p-7 space-y-5 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                  Select Option / Group Size
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {packageModal.pricingOptions.map((opt, idx) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setPkgBookingForm({ ...pkgBookingForm, tierIndex: idx })}
                      className={`p-3 rounded-xl border text-center transition-colors ${
                        pkgBookingForm.tierIndex === idx
                          ? "border-emerald-600 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <span className="block text-xs font-medium">{opt.label}</span>
                      <span className="block text-sm font-semibold mt-0.5">
                        LKR {opt.price.toLocaleString()}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                  Select Vehicle
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                  {bicycles.map((vehicle) => {
                    const status = getVehicleStatus(vehicle);
                    const isSelectable = vehicle.isAvailable && status === "Ready for Rental";
                    const isSelected = pkgBookingForm.vehicleNumber === vehicle.bicyclenumber;

                    return (
                      <button
                        key={vehicle._id || vehicle.bicyclenumber}
                        type="button"
                        disabled={!isSelectable}
                        onClick={() =>
                          setPkgBookingForm({
                            ...pkgBookingForm,
                            vehicleNumber: vehicle.bicyclenumber,
                          })
                        }
                        className={`w-full text-left rounded-xl border overflow-hidden transition-all ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 ring-2 ring-emerald-500/20"
                            : isSelectable
                            ? "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-emerald-400"
                            : "border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/60 opacity-60 cursor-not-allowed"
                        }`}
                      >
                        <div className="flex items-center gap-3 p-2.5">
                          <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                            {vehicle.image ? (
                              <img
                                src={resolveImageUrl(vehicle.image)}
                                alt={vehicle.name}
                                className="w-full h-full object-cover"
                                onError={(event) => {
                                  event.currentTarget.onerror = null;
                                  event.currentTarget.src = fallbackImageForCategory(vehicle.vehicleCategory);
                                }}
                              />
                            ) : vehicle.vehicleCategory === "threewheeler" ? (
                              <Car size={30} className="text-slate-400" />
                            ) : vehicle.vehicleCategory === "scooter" ? (
                              <Zap size={30} className="text-slate-400" />
                            ) : (
                              <Bike size={34} className="text-slate-400" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-black text-slate-900 dark:text-white truncate">
                              {vehicle.name}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                              #{vehicle.bicyclenumber} • {vehicle.type || "Vehicle"}
                            </p>
                            <span
                              className={`inline-flex mt-1.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                status === "Ready for Rental"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                  : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                              }`}
                            >
                              {status}
                            </span>
                          </div>
                          {isSelected && (
                            <CheckCircle2 size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {bicycles.filter((vehicle) => getVehicleStatus(vehicle) === "Ready for Rental").length === 0 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                    No vehicles are currently available.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().slice(0, 10)}
                    value={pkgBookingForm.date}
                    onChange={(e) => setPkgBookingForm({ ...pkgBookingForm, date: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                    Time Slot
                  </label>
                  <select
                    value={pkgBookingForm.timeSlot}
                    onChange={(e) =>
                      setPkgBookingForm({ ...pkgBookingForm, timeSlot: e.target.value })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 text-sm font-semibold"
                  >
                    {packageModal.timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={pkgBookingForm.guestName}
                    onChange={(e) =>
                      setPkgBookingForm({ ...pkgBookingForm, guestName: e.target.value })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+94 76 913 1967"
                    value={pkgBookingForm.phone}
                    onChange={(e) =>
                      setPkgBookingForm({ ...pkgBookingForm, phone: e.target.value })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 text-sm font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "cash", label: "Cash on Arrival", sub: "Pay at DAM TOURS" },
                    { id: "card", label: "Card Payment", sub: "VISA / Mastercard" },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPkgBookingForm({ ...pkgBookingForm, paymentMethod: pm.id })}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        pkgBookingForm.paymentMethod === pm.id
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 shadow-sm"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <span className="block text-xs font-black">{pm.label}</span>
                      <span className="block text-[10px] opacity-75">{pm.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                  Pickup / Special Requests (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Hotel name or pickup details"
                  value={pkgBookingForm.notes}
                  onChange={(e) => setPkgBookingForm({ ...pkgBookingForm, notes: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 text-sm font-semibold"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors disabled:opacity-50"
                >
                  <CheckCircle2 size={18} />
                  {submittingBooking ? "Saving..." : "Confirm Online Booking"}
                </button>
                <button
                  type="button"
                  onClick={handlePackageWhatsAppOnly}
                  className="sm:w-auto px-5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors"
                >
                  <MessageSquare size={16} className="text-emerald-500" /> WhatsApp Quick Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== VEHICLE BOOKING MODAL ==================== */}
      {showBooking && selectedBicycle && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-start sm:items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden my-6">
            <div
              className="px-6 sm:px-8 py-5 flex justify-between items-center text-white bg-slate-900 dark:bg-slate-800"
            >
              <div>
                <span className="font-black text-xs uppercase tracking-widest opacity-90">
                  {selectedBicycle.vehicleCategory === "threewheeler"
                    ? "🛺 Reserve Three-Wheeler"
                    : selectedBicycle.vehicleCategory === "scooter"
                    ? "🛵 Reserve Scooter"
                    : "🚲 Reserve Bicycle"}{" "}
                  #{selectedBicycle.bicyclenumber}
                </span>
                <h3 className="text-2xl font-black">{selectedBicycle.name}</h3>
              </div>
              <button
                onClick={() => setShowBooking(false)}
                className="bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} className="p-6 sm:p-8 space-y-5 max-h-[82vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <User size={14} className="text-emerald-500" /> Full Name
                  </label>
                  <input
                    readOnly
                    type="text"
                    className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl py-3 px-4 font-semibold text-sm cursor-not-allowed"
                    value={bookingForm.name}
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Phone size={14} className="text-emerald-500" /> Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="+94 76 913 1967"
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 font-semibold text-sm focus:ring-2 focus:ring-emerald-500/50"
                    value={bookingForm.phone}
                    onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5 text-left sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail size={14} className="text-emerald-500" /> Email Address
                  </label>
                  <input
                    readOnly
                    type="email"
                    className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl py-3 px-4 font-semibold text-sm cursor-not-allowed"
                    value={bookingForm.email}
                  />
                </div>
              </div>

              <div className="space-y-2 text-left">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Select Rental Tier
                </label>
                <div className={`grid gap-3 ${(selectedBicycle.vehicleCategory || "bicycle") === "bicycle" ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
                  {[
                    ...((selectedBicycle.vehicleCategory || "bicycle") === "bicycle"
                      ? [{ type: "dam_ride", label: "Dam Ride (4h)", rate: 600, badge: "Flyer Offer" }]
                      : []),
                    { type: "hourly", label: "Hourly", rate: selectedBicycle.pricePerHour },
                    { type: "daily", label: "Daily", rate: selectedBicycle.pricePerDay },
                    { type: "weekly", label: "Weekly", rate: selectedBicycle.pricePerWeek },
                  ].map((tier) => (
                    <button
                      key={tier.type}
                      type="button"
                      onClick={() => {
                        if (tier.type === "dam_ride") {
                          applyDamRidePreset("afternoon");
                        } else {
                          setBookingForm({ ...bookingForm, rentalType: tier.type, timeSlot: "" });
                        }
                      }}
                      className={`p-3 rounded-2xl border text-center transition-all relative ${
                        bookingForm.rentalType === tier.type
                          ? "border-emerald-600 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                      }`}
                    >
                      {tier.badge && (
                        <span className="block text-[9px] font-semibold uppercase text-emerald-600 dark:text-emerald-400 mb-0.5">
                          ★ {tier.badge}
                        </span>
                      )}
                      <p className="text-xs uppercase font-bold">{tier.label}</p>
                      <p className="text-sm font-black mt-0.5">Rs.{tier.rate}</p>
                    </button>
                  ))}
                </div>

                {bookingForm.rentalType === "dam_ride" && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => applyDamRidePreset("morning")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        bookingForm.timeSlot === "5:00 AM – 9:00 AM"
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      Morning: 5:00 AM – 9:00 AM
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDamRidePreset("afternoon")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        bookingForm.timeSlot === "3:00 PM – 7:00 PM"
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      Sunset: 3:00 PM – 7:00 PM
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar size={14} className="text-emerald-500" /> Start Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    min={nowISO}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 text-sm font-semibold focus:ring-2 focus:ring-emerald-500/50"
                    value={bookingForm.startTime}
                    onChange={(e) => setBookingForm({ ...bookingForm, startTime: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock size={14} className="text-emerald-500" /> Return Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    min={bookingForm.startTime || nowISO}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 text-sm font-semibold focus:ring-2 focus:ring-emerald-500/50"
                    value={bookingForm.endTime}
                    onChange={(e) => setBookingForm({ ...bookingForm, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2 text-left">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Available rental days
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {getUpcomingAvailability().map(({ date, booked }) => (
                    <button
                      key={date.toISOString()}
                      type="button"
                      disabled={booked}
                      onClick={() => selectAvailabilityDay(date)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        booked
                          ? "border-red-200 bg-red-50 text-red-400 dark:border-red-500/20 dark:bg-red-500/10"
                          : "border-slate-200 bg-white text-slate-700 hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      <span className="block font-black">
                        {date.toLocaleDateString(undefined, { weekday: "short" })}
                      </span>
                      <span className="block">
                        {date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>
                      <span className="block mt-1 text-[10px] font-bold uppercase">
                        {booked ? "Booked" : "Available"}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400">
                  {bookingForm.rentalType === "dam_ride"
                    ? "Select an available day to set Dam Ride (4h). Use the Morning or Sunset preset above."
                    : "Select an available day to prefill 9:00 AM–5:00 PM. You can adjust the times above."}
                </p>
              </div>

              <div className="space-y-2 text-left">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard size={14} className="text-emerald-500" /> Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "cash", label: "Cash on Pickup", sub: "Pay at DAM TOURS Hub" },
                    { id: "card", label: "Card Payment", sub: "VISA / Mastercard Accepted" },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setBookingForm({ ...bookingForm, paymentMethod: pm.id })}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        bookingForm.paymentMethod === pm.id
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 shadow-sm"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <span className="block text-xs font-black">{pm.label}</span>
                      <span className="block text-[10px] opacity-75">{pm.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {availabilityError && (
                <div className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 text-xs font-bold">
                  <AlertCircle size={20} className="shrink-0" />
                  <span>{availabilityError}</span>
                </div>
              )}

              {calculateTotalCost() !== null && !availabilityError && (
                <div className="p-5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Calculated Total
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Tier: {bookingForm.rentalType.replace("_", " ").toUpperCase()} •{" "}
                      {bookingForm.paymentMethod === "card" ? "Card (VISA/MC)" : "Cash"}
                    </p>
                  </div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    LKR {calculateTotalCost().toLocaleString()}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={!!availabilityError || checkingAvailability || submittingBooking}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3.5 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
              >
                <CheckCircle2 size={20} /> {submittingBooking ? "Confirming..." : "Confirm Booking Now"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== SUCCESS CARD MODAL ==================== */}
      {bookingSuccessData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-xl p-8 text-center">
            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={36} />
            </div>

            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
              Booking Confirmed!
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 mb-6">
              Your DAM TOURS reservation is saved in our system:
            </p>

            <div className="bg-slate-50 dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 text-left space-y-3 mb-6">
              <div className="flex justify-between gap-4 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase shrink-0">Order ID:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white truncate">{bookingSuccessData.orderId}</span>
              </div>
              <div className="flex justify-between gap-4 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase shrink-0">Reservation:</span>
                <span className="font-bold text-slate-900 dark:text-white text-right">
                  {bookingSuccessData.bikeName} (#{bookingSuccessData.bicyclenumber})
                </span>
              </div>
              <div className="flex justify-between gap-4 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase shrink-0">Start:</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right">
                  {new Date(bookingSuccessData.startTime).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-4 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase shrink-0">End:</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right">
                  {new Date(bookingSuccessData.endTime).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-4 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase shrink-0">Payment:</span>
                <span className="font-bold text-slate-900 dark:text-white uppercase">
                  {bookingSuccessData.paymentMethod === "card" ? "Card (VISA / Mastercard)" : "Cash on Arrival"}
                </span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-emerald-600 dark:text-emerald-400 font-black uppercase">Total Cost:</span>
                <span className="font-black text-emerald-600 dark:text-emerald-400 text-lg">
                  LKR {Number(bookingSuccessData.totalCost || 0).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={`https://wa.me/94769131967?text=${encodeURIComponent(
                  `Hi DAM TOURS! My booking is confirmed:\nOrder ID: ${bookingSuccessData.orderId}\nItem: ${bookingSuccessData.bikeName} (#${bookingSuccessData.bicyclenumber})\nStart: ${new Date(
                    bookingSuccessData.startTime
                  ).toLocaleString()}\nTotal: LKR ${bookingSuccessData.totalCost}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3.5 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <MessageSquare size={17} /> Send Confirmation Copy via WhatsApp
              </a>
              <button
                onClick={() => setBookingSuccessData(null)}
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white py-3.5 rounded-xl font-semibold text-sm transition-colors hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Done &amp; Return to Homepage
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PRIVACY MODAL ==================== */}
      {showPrivacyModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-xl p-8 text-left max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="text-emerald-500" /> Privacy Policy
              </h3>
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                At <strong>DAM TOURS — Bicycle &amp; Vehicle Rentals</strong>, we respect your personal privacy. Data collected (Name, Email, Phone, Booking Times) is strictly used for managing your rental or tour reservation and emergency support.
              </p>
              <p>
                <strong>1. Data Protection:</strong> We do not share or sell customer data to third-party advertisers.
              </p>
              <p>
                <strong>2. Security:</strong> Encrypted tokens and secure database protocols protect user credentials.
              </p>
              <p>
                <strong>3. Contact:</strong> For data removal requests, email damtours100@gmail.com or call +94 76 913 1967.
              </p>
            </div>
            <button
              onClick={() => setShowPrivacyModal(false)}
              className="w-full mt-6 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-semibold text-sm"
            >
              Understand &amp; Close
            </button>
          </div>
        </div>
      )}

      {/* ==================== TERMS MODAL ==================== */}
      {showTermsModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-xl p-8 text-left max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="text-emerald-500" /> Rental Terms &amp; Rules
              </h3>
              <button
                onClick={() => setShowTermsModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                <strong>1. Identification Required:</strong> A valid Passport or National Identity Card (NIC) must be presented upon vehicle pickup at DAM TOURS, Near Luxury Cafe Restaurant, Udawalawe.
              </p>
              <p>
                <strong>2. Safety Gear:</strong> Helmets provided must be worn during bicycle and scooter rides.
              </p>
              <p>
                <strong>3. Damage Policy:</strong> Riders are responsible for physical damage caused by reckless riding.
              </p>
              <p>
                <strong>4. Payments:</strong> Cash and Card Payments (VISA / Mastercard) are accepted.
              </p>
            </div>
            <button
              onClick={() => setShowTermsModal(false)}
              className="w-full mt-6 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-semibold text-sm"
            >
              Agree &amp; Close
            </button>
          </div>
        </div>
      )}

      {/* ==================== FOOTER ==================== */}
      <footer className="bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 pt-16 pb-8 px-4 border-t border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-emerald-600 p-2.5 rounded-xl">
                <Bike className="text-white" size={22} />
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-none">
                  DAM <span className="text-emerald-500">TOURS</span>
                </h4>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
                  Bicycle &amp; Vehicle Rentals
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Discover the Beauty of Udawalawe on Two Wheels. Travel More... Live More...
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold">
                VISA
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold">
                Mastercard
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Card Payment Available
              </span>
            </div>
          </div>

          <div>
            <h5 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-widest mb-4">
              Quick Links
            </h5>
            <ul className="space-y-2 text-xs">
              <li><a href="#packages" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Tour Packages</a></li>
              <li><a href="#fleet" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Vehicle Fleet</a></li>
              <li><a href="#experience" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Why DAM TOURS</a></li>
              <li><a href="#reviews" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Guest Reviews</a></li>
              <li><a href="#contact" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Location &amp; Map</a></li>
            </ul>
          </div>

          <div>
            <h5 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-widest mb-4">
              Legal &amp; Trust
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => setShowPrivacyModal(true)}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => setShowTermsModal(true)}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-left"
                >
                  Rental Terms &amp; Conditions
                </button>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/damtour_s"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5"
                >
                  <Instagram size={13} /> @damtour_s
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-widest mb-4">
              DAM TOURS Office
            </h5>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              Near Luxury Cafe Restaurant, Udawalawe, Sri Lanka.<br />
              Phone: +94 76 913 1967<br />
              Email: damtours100@gmail.com
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-200 dark:border-slate-800 pt-6 text-center text-xs text-slate-400 dark:text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} DAM TOURS — Bicycle &amp; Vehicle Rentals. All rights reserved.</p>
          <p className="italic font-semibold text-emerald-500">Travel More... Live More...</p>
        </div>
      </footer>
    </div>
  );
}
