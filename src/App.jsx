import MatchTracker from './MatchTracker';
import React, { useState, useEffect, useMemo } from 'react';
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
import {
  Trophy,
  Calendar,
  Users,
  Camera,
  LayoutDashboard,
  Plus,
  Edit3,
  Trash2,
  Check,
  X,
  Shield,
  MapPin,
  Clock,
  Award,
  Image as ImageIcon,
  Settings,
  Save,
  ChevronRight,
  Lock,
  Unlock,
  RefreshCw,
  AlertCircle,
  ClipboardCheck,
  UserCheck,
  UserX,
  Clock3,
  Download,
  StickyNote
} from 'lucide-react';

// ==========================================
// 1. CONFIGURACIÓN E INICIALIZACIÓN FIREBASE
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDvgVj5K6e16xJrqcQvcmilPUszXoMtx88",
  authDomain: "vikingos-blanca-fs.firebaseapp.com",
  projectId: "vikingos-blanca-fs",
  storageBucket: "vikingos-blanca-fs.firebasestorage.app",
  messagingSenderId: "136290527424",
  appId: "1:136290527424:web:73dda1ee2c4a1d5647a525"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'ad-lorqui-preferente';

// ==========================================
// 2. DATOS INICIALES POR DEFECTO (AD LORQUÍ)
// ==========================================
const INITIAL_TEAM_CONFIG = {
  clubName: "AD Lorquí",
  teamName: "AD LORQUÍ",
  category: "Preferente Fútbol 11, Grupo Único",
  season: "Temporada 2026-2027",
  customLogoUrl: "/escudo.png",
  backgroundImageUrl: "",
  coachPin: "JESUS",
  familyPin: "Lorqui_2026",
  deletedMatchIds: [],
  nextMatch: {
    opponent: "CIUDAD DE CALASPARRA C.F- PROBICASA",
    date: "2026-09-06",
    time: "11:00",
    venue: "CAMPO ATLETISMO CALASPARRA (CEA)",
    mapsUrl: "",
    isHome: false,
    round: "Jornada 1"
  }
};

const INITIAL_STANDINGS = [
  { id: "team-lorqui", name: "AD LORQUÍ", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: true },
  { id: "team-1", name: "CIUDAD DE CALASPARRA C.F- PROBICASA", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-2", name: "CLUB DE FUTBOL LORCA DEPORTIVA", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-3", name: "ESCUELA DE FUTBOL DOLORENSE", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-4", name: "E.F. ALHAMA RIEGOS LEBOR", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-5", name: "ALGEZARES- DASS AUTO DIPERSA", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-6", name: "MULEÑO C.F.", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-7", name: "CLUB DEPORTIVO CIEZA SAD", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-8", name: "ABARAN C.F.", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-9", name: "REAL MURCIA C.F. SAD", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-10", name: "UNION DEPORTIVA CARAVACA", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-11", name: "CLUB DEPORTIVO HOYA DEL CAMPO", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-12", name: "DEPORTIVO MURCIA FÚTBOL CLUB", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-13", name: "UNION DEPORTIVA PINATAR", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-14", name: "CLUB DEPORTIVO LUMBRERAS", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-15", name: "YECLANO DEPORTIVO B", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-16", name: "C.D BENIEL", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false },
  { id: "team-17", name: "ARCHENA FC M.M.G. MAQUINARIA", pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, isOwn: false }
];

const INITIAL_MATCHES = [
  { id: "j1", round: "Jornada 1", opponent: "CIUDAD DE CALASPARRA C.F- PROBICASA", date: "2026-09-06", time: "11:00", venue: "CAMPO ATLETISMO CALASPARRA (CEA)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j2", round: "Jornada 2", opponent: "CLUB DE FUTBOL LORCA DEPORTIVA", date: "2026-09-13", time: "16:00", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j3", round: "Jornada 3", opponent: "ESCUELA DE FUTBOL DOLORENSE", date: "2026-09-20", time: "18:00", venue: "SAN JUAN BOSCO COLEGIO SALESIANOS (CEA)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j4", round: "Jornada 4", opponent: "E.F. ALHAMA RIEGOS LEBOR", date: "2026-09-27", time: "20:00", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j5", round: "Jornada 5", opponent: "ALGEZARES- DASS AUTO DIPERSA", date: "2026-10-03", time: "20:12", venue: "POLIDEPORTIVO MPAL. DE LA ALBERCA (CEA)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j6", round: "Jornada 6", opponent: "MULEÑO C.F.", date: "2026-10-10", time: "16:00", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j7", round: "Jornada 7", opponent: "CLUB DEPORTIVO CIEZA SAD", date: "2026-10-17", time: "17:00", venue: "CAMPO MPAL. \"LA ARBOLEJA\" (CEA)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j8", round: "Jornada 8", opponent: "ABARAN C.F.", date: "2026-10-25", time: "16:00", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j9", round: "Jornada 9", opponent: "REAL MURCIA C.F. SAD", date: "2026-11-01", time: "10:00", venue: "CAMPUS UNIVERSITARIO (CEA)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j10", round: "Jornada 10", opponent: "UNION DEPORTIVA CARAVACA", date: "2026-11-08", time: "16:00", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j11", round: "Jornada 11", opponent: "CLUB DEPORTIVO HOYA DEL CAMPO", date: "2026-11-15", time: "17:00", venue: "CAMPO DE FÚTBOL EL CHINARRAL (CEA)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j12", round: "Jornada 12", opponent: "DEPORTIVO MURCIA FÚTBOL CLUB", date: "2026-11-22", time: "16:00", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j13", round: "Jornada 13", opponent: "UNION DEPORTIVA PINATAR", date: "2026-11-29", time: "16:15", venue: "COMPLEJO DEPORTIVO \"JOSE ANTONIO PEREZ\" SAN PEDRO DEL PINATAR", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j14", round: "Jornada 14", opponent: "CLUB DEPORTIVO LUMBRERAS", date: "2026-12-05", time: "17:00", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j15", round: "Jornada 15", opponent: "YECLANO DEPORTIVO B", date: "2026-12-13", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j16", round: "Jornada 16", opponent: "C.D BENIEL", date: "2026-12-20", time: "", venue: "CRISTIAN PORTUGUÉS - PORTU (CEA)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j17", round: "Jornada 17", opponent: "ARCHENA FC M.M.G. MAQUINARIA", date: "2027-01-10", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j18", round: "Jornada 18", opponent: "CIUDAD DE CALASPARRA C.F- PROBICASA", date: "2027-01-17", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j19", round: "Jornada 19", opponent: "CLUB DE FUTBOL LORCA DEPORTIVA", date: "2027-01-24", time: "", venue: "CAMPO DE FUTBOL \"LOS TOLLOS\" (TIE)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j20", round: "Jornada 20", opponent: "ESCUELA DE FUTBOL DOLORENSE", date: "2027-01-31", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j21", round: "Jornada 21", opponent: "E.F. ALHAMA RIEGOS LEBOR", date: "2027-02-07", time: "", venue: "CAMPO DE FÚTBOL \"JOSÉ MARÍA SORIANO MUÑOZ 'KUBALA'\" (CEA)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j22", round: "Jornada 22", opponent: "ALGEZARES- DASS AUTO DIPERSA", date: "2027-02-14", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j23", round: "Jornada 23", opponent: "MULEÑO C.F.", date: "2027-02-21", time: "", venue: "MPAL. DE DEPORTES DE MULA", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j24", round: "Jornada 24", opponent: "CLUB DEPORTIVO CIEZA SAD", date: "2027-02-28", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j25", round: "Jornada 25", opponent: "ABARAN C.F.", date: "2027-03-07", time: "", venue: "POLIDEPORTIVO MPAL. DE ABARAN (CEA)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j26", round: "Jornada 26", opponent: "REAL MURCIA C.F. SAD", date: "2027-03-14", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j27", round: "Jornada 27", opponent: "UNION DEPORTIVA CARAVACA", date: "2027-03-21", time: "", venue: "MPAL. ANTONIO MARTINEZ \"EL MORAO\"", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j28", round: "Jornada 28", opponent: "CLUB DEPORTIVO HOYA DEL CAMPO", date: "2027-04-04", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j29", round: "Jornada 29", opponent: "DEPORTIVO MURCIA FÚTBOL CLUB", date: "2027-04-11", time: "", venue: "CAMPO MPAL. DE CORVERA \"JOSE MANUEL AROCA\" (TIE)", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j30", round: "Jornada 30", opponent: "UNION DEPORTIVA PINATAR", date: "2027-04-18", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j31", round: "Jornada 31", opponent: "CLUB DEPORTIVO LUMBRERAS", date: "2027-04-25", time: "", venue: "POLIDEPORTIVO MPAL. PUERTO LUMBRERAS", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j32", round: "Jornada 32", opponent: "YECLANO DEPORTIVO B", date: "2027-05-02", time: "", venue: "POLIDEPORTIVO MPAL.\"JUAN PALAO AZORIN\" LAS POZAS", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" },
  { id: "j33", round: "Jornada 33", opponent: "C.D BENIEL", date: "2027-05-09", time: "", venue: "MPAL. DE LORQUI \"JUAN DE LA CIERVA\" (Campo de abajo) (CEA)", gf: 0, gc: 0, isHome: true, status: "scheduled", scorers: "" },
  { id: "j34", round: "Jornada 34", opponent: "ARCHENA FC M.M.G. MAQUINARIA", date: "2027-05-16", time: "", venue: "MPAL. DE ARCHENA \"ANDRES ABENZA\"", gf: 0, gc: 0, isHome: false, status: "scheduled", scorers: "" }
];

const INITIAL_PLAYERS = [
  { id: "p-1", number: 1, name: "Gabri", position: "Portero", goals: 0, assists: 0 },
  { id: "p-2", number: 2, name: "V.Segura", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-3", number: 3, name: "Pepe", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-4", number: 4, name: "Villa", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-5", number: 5, name: "Rode", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-6", number: 6, name: "Juanfran", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-7", number: 7, name: "Pelli", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-8", number: 8, name: "Verdu", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-9", number: 9, name: "Kike", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-10", number: 10, name: "Carrillo", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-11", number: 11, name: "Juanan", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-12", number: 12, name: "Aroca", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-13", number: 13, name: "Segura", position: "Portero", goals: 0, assists: 0 },
  { id: "p-14", number: 14, name: "Matias", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-15", number: 15, name: "F. Amar", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-16", number: 16, name: "J.Leal", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-17", number: 17, name: "Juanda", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-18", number: 18, name: "Alexis", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-20", number: 20, name: "Miguel Ángel", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-21", number: 21, name: "Aaron", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-23", number: 23, name: "RT", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-28", number: 28, name: "Santi", position: "Jugador", goals: 0, assists: 0 },
  { id: "p-77", number: 77, name: "Almela", position: "Jugador", goals: 0, assists: 0 }
];

// Escudo del AD Lorquí (rojo grana #7A1C24 y blanco grisáceo #F1F3F5)
function ClubCrest({ customLogoUrl, className = "w-12 h-12" }) {
  const [imgError, setImgError] = useState(false);

  if (customLogoUrl && !imgError) {
    return (
      <img
        src={customLogoUrl}
        alt="Escudo AD Lorquí"
        onError={() => setImgError(true)}
        className={`${className} object-contain shrink-0`}
      />
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 180 200"
      className={`${className} object-contain shrink-0 drop-shadow-sm`}
      aria-label="Escudo AD Lorquí"
    >
      <path
        d="M28 24 H152 V98 C152 146 122 174 90 186 C58 174 28 146 28 98 Z"
        fill="#7A1C24"
        stroke="#F1F3F5"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M36 32 H144 V97 C144 140 118 165 90 176 C62 165 36 140 36 97 Z"
        fill="none"
        stroke="#E2E6EA"
        strokeWidth="2"
        opacity="0.7"
      />
      <text
        x="90"
        y="78"
        fontSize="24"
        fontWeight="900"
        fill="#F1F3F5"
        textAnchor="middle"
        fontFamily="sans-serif"
        letterSpacing="1.5"
      >
        AD
      </text>
      <text
        x="90"
        y="112"
        fontSize="22"
        fontWeight="900"
        fill="#F1F3F5"
        textAnchor="middle"
        fontFamily="sans-serif"
        letterSpacing="1"
      >
        LORQUÍ
      </text>
      <circle cx="90" cy="142" r="14" fill="#F1F3F5" stroke="#561218" strokeWidth="2.5" />
      <polygon points="90,134 96,139 94,147 86,147 84,139" fill="#7A1C24" />
    </svg>
  );
}

// Componente universal para mostrar el escudo de cualquier equipo
function TeamBadge({ teamName, standings, ownTeamName, ownLogoUrl, size = "md" }) {
  const sizeClasses = {
    sm: "w-7 h-7 p-0.5 text-[10px]",
    md: "w-10 h-10 p-1 text-xs",
    lg: "w-14 h-14 p-1.5 text-sm"
  }[size] || "w-10 h-10 p-1 text-xs";

  const normalized = (teamName || "").trim().toUpperCase();
  if (!normalized || normalized === "DESCANSA") {
    return (
      <div className={`${sizeClasses} rounded-xl bg-slate-200/70 border border-slate-300/70 flex items-center justify-center font-bold text-slate-400 shrink-0`}>
        —
      </div>
    );
  }

  const matchedTeam = standings?.find(
    (t) => (t.name || "").trim().toUpperCase() === normalized
  );
  const isOwn =
    matchedTeam?.isOwn ||
    normalized === (ownTeamName || "").trim().toUpperCase() ||
    normalized.includes("LORQUÍ") ||
    normalized.includes("LORQUI");

  if (isOwn) {
    return (
      <div className={`${sizeClasses} rounded-xl bg-[#F1F3F5] border border-[#7A1C24]/35 shadow-sm flex items-center justify-center shrink-0`}>
        <ClubCrest customLogoUrl={ownLogoUrl || matchedTeam?.logoUrl} className="w-full h-full" />
      </div>
    );
  }

  if (matchedTeam?.logoUrl) {
    return (
      <div className={`${sizeClasses} rounded-xl bg-[#F1F3F5] border border-slate-200 shadow-sm flex items-center justify-center shrink-0 overflow-hidden`}>
        <img
          src={matchedTeam.logoUrl}
          alt={`Escudo ${teamName}`}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const initials = normalized
    .replace(/C\.F\.|C\.D\.|E\.F\.|F\.C\.|SAD|CLUB|DE|FUTBOL|FÚTBOL/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("") || normalized.slice(0, 2);

  return (
    <div className={`${sizeClasses} rounded-xl bg-[#F1F3F5] border border-slate-300 flex items-center justify-center font-extrabold text-[#7A1C24] shrink-0`}>
      {initials}
    </div>
  );
}

const INITIAL_PHOTOS = [
  {
    id: "ph-1",
    title: "AD Lorquí — Temporada Preferente Fútbol 11",
    date: "2026-09-06",
    category: "Equipo",
    imageUrl: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%237A1C24'/%3E%3Cstop offset='100%25' stop-color='%233d0c11'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='450' fill='url(%23g)'/%3E%3Crect x='40' y='35' width='720' height='380' rx='18' fill='none' stroke='%23F1F3F5' stroke-opacity='0.3' stroke-width='4'/%3E%3Cline x1='400' y1='35' x2='400' y2='415' stroke='%23F1F3F5' stroke-opacity='0.3' stroke-width='4'/%3E%3Ccircle cx='400' cy='225' r='65' fill='none' stroke='%23F1F3F5' stroke-opacity='0.3' stroke-width='4'/%3E%3Ctext x='400' y='205' font-family='sans-serif' font-size='38' font-weight='900' fill='%23F1F3F5' text-anchor='middle'%3EAD LORQUÍ%3C/text%3E%3Ctext x='400' y='255' font-family='sans-serif' font-size='20' font-weight='700' fill='%23E2E6EA' text-anchor='middle'%3EPreferente Fútbol 11 • Temporada 2026-2027%3C/text%3E%3C/svg%3E"
  }
];

function formatDateES(dateString) {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// ==========================================
// 3. COMPONENTE PRINCIPAL DE LA APLICACIÓN
// ==========================================
export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState(null);

  const [siteUnlocked, setSiteUnlocked] = useState(false);
  const [sitePinInput, setSitePinInput] = useState("");
  const [sitePinError, setSitePinError] = useState("");

  const [coachMode, setCoachMode] = useState(false);
  const [showCoachPinModal, setShowCoachPinModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [activeTab, setActiveTab] = useState("inicio");

  const [teamConfig, setTeamConfig] = useState(INITIAL_TEAM_CONFIG);
  const [standings, setStandings] = useState(INITIAL_STANDINGS);
  const [matches, setMatches] = useState(INITIAL_MATCHES);
  const [rivalResults, setRivalResults] = useState([]);
  const [players, setPlayers] = useState(INITIAL_PLAYERS);
  const [photos, setPhotos] = useState(INITIAL_PHOTOS);
  const [attendanceSessions, setAttendanceSessions] = useState([]);
  const [matchStatsList, setMatchStatsList] = useState([]);

  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [attendanceType, setAttendanceType] = useState("Entrenamiento");
  const [attendanceNotes, setAttendanceNotes] = useState("");
  const [attendanceRecords, setAttendanceRecords] = useState({});

  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [expandedRoundRivals, setExpandedRoundRivals] = useState({ "Jornada 1": true });
  const [showRivalResultModal, setShowRivalResultModal] = useState(false);
  const [editingRivalResult, setEditingRivalResult] = useState(null);
  const [defaultRivalRound, setDefaultRivalRound] = useState("Jornada 1");
  const [defaultRivalDate, setDefaultRivalDate] = useState("");
  const [showTeamSettingsModal, setShowTeamSettingsModal] = useState(false);
  const [showNextMatchModal, setShowNextMatchModal] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);
  const [showTeamStandingModal, setShowTeamStandingModal] = useState(false);
  const [editingStandingTeam, setEditingStandingTeam] = useState(null);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ------------------------------------------
  // 4. AUTENTICACIÓN INICIAL FIREBASE
  // ------------------------------------------
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== "undefined" && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Error de autenticación:", err);
        setSyncError("No se pudo conectar con el servidor de datos.");
        setLoading(false);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "1" || window.location.hash === "#admin") {
      setShowCoachPinModal(true);
    }

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "e") {
        e.preventDefault();
        if (coachMode) {
          setCoachMode(false);
          if (['asistencia', 'directo', 'estadisticas'].includes(activeTab)) {
            setActiveTab('inicio');
          }
          showToast("Panel de entrenador cerrado");
        } else {
          setPinInput("");
          setPinError("");
          setShowCoachPinModal(true);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [coachMode, activeTab]);

  // ------------------------------------------
  // 5. SUSCRIPCIÓN EN TIEMPO REAL A FIRESTORE
  // ------------------------------------------
  useEffect(() => {
    if (!user) return;

    const basePath = `artifacts/${appId}/public/data`;
    let latestDeletedMatchIds = new Set();
    let matchesInitializedOnce = false;

    const configRef = doc(db, `${basePath}/team_config`, "main");
    const unsubConfig = onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const deletedArr = Array.isArray(data.deletedMatchIds) ? data.deletedMatchIds : [];
          latestDeletedMatchIds = new Set(deletedArr);
          const updates = {};
          if (!data.coachPin) {
            updates.coachPin = "JESUS";
          }
          if (!data.familyPin) {
            updates.familyPin = "Lorqui_2026";
          }
          if (Object.keys(updates).length > 0) {
            setDoc(configRef, updates, { merge: true }).catch(console.error);
          }
          setTeamConfig((prev) => ({
            ...prev,
            ...data,
            ...updates,
            deletedMatchIds: deletedArr
          }));
        } else {
          setDoc(configRef, INITIAL_TEAM_CONFIG).catch(console.error);
        }
      },
      (err) => console.error("Error leyendo configuración:", err)
    );

    const standingsRef = collection(db, `${basePath}/standings`);
    const unsubStandings = onSnapshot(
      standingsRef,
      (snap) => {
        if (snap.empty) {
          INITIAL_STANDINGS.forEach((team) => {
            setDoc(doc(standingsRef, team.id), team).catch(console.error);
          });
        } else {
          setStandings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.error("Error leyendo clasificación:", err)
    );

    const matchesRef = collection(db, `${basePath}/matches`);
    const unsubMatches = onSnapshot(
      matchesRef,
      (snap) => {
        const currentList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

        if (snap.empty && !matchesInitializedOnce && latestDeletedMatchIds.size === 0) {
          matchesInitializedOnce = true;
          INITIAL_MATCHES.forEach((m) => {
            setDoc(doc(matchesRef, m.id), m).catch(console.error);
          });
          setMatches(INITIAL_MATCHES);
          return;
        }

        matchesInitializedOnce = true;
        setMatches(currentList);
      },
      (err) => console.error("Error leyendo partidos:", err)
    );

    const playersRef = collection(db, `${basePath}/players`);
    const unsubPlayers = onSnapshot(
      playersRef,
      (snap) => {
        if (snap.empty) {
          INITIAL_PLAYERS.forEach((p) => {
            setDoc(doc(playersRef, p.id), p).catch(console.error);
          });
        } else {
          setPlayers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.error("Error leyendo plantilla:", err)
    );

    const photosRef = collection(db, `${basePath}/photos`);
    const unsubPhotos = onSnapshot(
      photosRef,
      (snap) => {
        if (snap.empty) {
          INITIAL_PHOTOS.forEach((ph) => {
            setDoc(doc(photosRef, ph.id), ph).catch(console.error);
          });
        } else {
          setPhotos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.error("Error leyendo fotos:", err)
    );

    const attendanceRef = collection(db, `${basePath}/attendance`);
    const unsubAttendance = onSnapshot(
      attendanceRef,
      (snap) => {
        setAttendanceSessions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error("Error leyendo asistencia:", err)
    );

    const rivalResultsRef = collection(db, `${basePath}/rival_results`);
    const unsubRivalResults = onSnapshot(
      rivalResultsRef,
      (snap) => {
        setRivalResults(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error("Error leyendo resultados de rivales:", err)
    );

    const matchStatsRef = collection(db, `${basePath}/match_stats`);
    const unsubMatchStats = onSnapshot(
      matchStatsRef,
      (snap) => {
        setMatchStatsList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error("Error leyendo estadísticas de partidos:", err)
    );

    return () => {
      unsubConfig();
      unsubStandings();
      unsubMatches();
      unsubPlayers();
      unsubPhotos();
      unsubAttendance();
      unsubRivalResults();
      unsubMatchStats();
    };
  }, [user]);

  // ------------------------------------------
  // 6. CÁLCULOS DERIVADOS Y ORDENACIÓN
  // ------------------------------------------
  const basePath = `artifacts/${appId}/public/data`;

  const syncStandingsFromAllResults = async (latestMatchesList, latestRivalResultsList) => {
    const statsByTeamName = {};

    standings.forEach((t) => {
      const key = (t.name || "").trim().toUpperCase();
      statsByTeamName[key] = { pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0 };
    });

    const ownKey = (
      standings.find((t) => t.isOwn)?.name ||
      teamConfig.teamName ||
      "AD LORQUÍ"
    ).trim().toUpperCase();

    const applyMatchResult = (homeName, awayName, homeGoals, awayGoals) => {
      const hKey = (homeName || "").trim().toUpperCase();
      const aKey = (awayName || "").trim().toUpperCase();
      if (!hKey || !aKey || hKey === "DESCANSA" || aKey === "DESCANSA") return;

      const gh = Number(homeGoals) || 0;
      const ga = Number(awayGoals) || 0;

      if (statsByTeamName[hKey]) {
        statsByTeamName[hKey].pj += 1;
        statsByTeamName[hKey].gf += gh;
        statsByTeamName[hKey].gc += ga;
        if (gh > ga) statsByTeamName[hKey].g += 1;
        else if (gh === ga) statsByTeamName[hKey].e += 1;
        else statsByTeamName[hKey].p += 1;
      }

      if (statsByTeamName[aKey]) {
        statsByTeamName[aKey].pj += 1;
        statsByTeamName[aKey].gf += ga;
        statsByTeamName[aKey].gc += gh;
        if (ga > gh) statsByTeamName[aKey].g += 1;
        else if (ga === gh) statsByTeamName[aKey].e += 1;
        else statsByTeamName[aKey].p += 1;
      }
    };

    latestMatchesList.forEach((m) => {
      if (m.status !== "played" || m.isFriendly) return;
      const oppKey = (m.opponent || "").trim().toUpperCase();
      if (!oppKey || oppKey === "DESCANSA") return;
      const gf = Number(m.gf) || 0;
      const gc = Number(m.gc) || 0;
      if (m.isHome) {
        applyMatchResult(ownKey, oppKey, gf, gc);
      } else {
        applyMatchResult(oppKey, ownKey, gc, gf);
      }
    });

    latestRivalResultsList.forEach((r) => {
      if (r.isBye) return;
      const hKey = (r.home || "").trim().toUpperCase();
      const aKey = (r.away || "").trim().toUpperCase();
      if (!hKey || !aKey || hKey === "DESCANSA" || aKey === "DESCANSA") return;
      if (hKey === ownKey || aKey === ownKey) return;
      applyMatchResult(hKey, aKey, r.scoreHome, r.scoreAway);
    });

    await Promise.all(
      standings.map((team) => {
        const key = (team.name || "").trim().toUpperCase();
        const computed = statsByTeamName[key];
        if (!computed) return Promise.resolve();
        return updateDoc(doc(db, `${basePath}/standings`, team.id), computed);
      })
    );
  };

  const handleSaveLiveMatchToPortal = async (actaFinal) => {
    try {
      const scorersSummary = actaFinal.players
        .filter((p) => p.goals > 0)
        .map((p) => (p.goals > 1 ? `${p.name} (${p.goals})` : p.name))
        .join(", ");

      const matchesRef = collection(db, `${basePath}/matches`);
      let nextMatchesList = [...matches];

      if (!actaFinal.isFriendly) {
        if (actaFinal.matchId) {
          const targetMatch = matches.find((m) => m.id === actaFinal.matchId);
          const updatedPayload = {
            round: actaFinal.jornada || targetMatch?.round || "Jornada",
            opponent: actaFinal.rival,
            date: actaFinal.date || targetMatch?.date || new Date().toISOString().split("T")[0],
            time: actaFinal.time !== undefined ? actaFinal.time : (targetMatch?.time || ""),
            isHome: actaFinal.isHome,
            status: "played",
            gf: Number(actaFinal.homeScore),
            gc: Number(actaFinal.awayScore),
            scorers: scorersSummary
          };
          await updateDoc(doc(matchesRef, actaFinal.matchId), updatedPayload);
          nextMatchesList = matches.map((m) => (m.id === actaFinal.matchId ? { ...m, ...updatedPayload } : m));
        } else {
          const newPayload = {
            round: actaFinal.jornada || "Jornada",
            opponent: actaFinal.rival,
            date: actaFinal.date || new Date().toISOString().split("T")[0],
            time: actaFinal.time || "",
            isHome: actaFinal.isHome,
            status: "played",
            gf: Number(actaFinal.homeScore),
            gc: Number(actaFinal.awayScore),
            scorers: scorersSummary
          };
          const created = await addDoc(matchesRef, newPayload);
          nextMatchesList = [...matches, { id: created.id, ...newPayload }];
        }
      }

      const playersRef = collection(db, `${basePath}/players`);
      await Promise.all(
        actaFinal.players.map((liveP) => {
          if ((liveP.goals || 0) === 0 && (liveP.assists || 0) === 0) return Promise.resolve();
          const existingPlayer = players.find((p) => p.id === liveP.id);
          if (!existingPlayer) return Promise.resolve();
          return updateDoc(doc(playersRef, existingPlayer.id), {
            goals: (Number(existingPlayer.goals) || 0) + (Number(liveP.goals) || 0),
            assists: (Number(existingPlayer.assists) || 0) + (Number(liveP.assists) || 0)
          });
        })
      );

      const statsRef = collection(db, `${basePath}/match_stats`);
      const playerStatsPayload = actaFinal.players.map((p) => ({
        id: p.id,
        number: p.number,
        name: p.name,
        position: p.position || "Jugador",
        secondsPlayed: Number(p.secondsPlayed) || 0,
        goals: Number(p.goals) || 0,
        assists: Number(p.assists) || 0,
        saves: Number(p.saves) || 0,
        shotsTaken: Number(p.shotsTaken) || 0,
        shotsOnTarget: Number(p.shotsOnTarget) || 0,
        yellowCards: Number(p.yellowCards) || 0,
        redCards: Number(p.redCards) || 0,
        note: (p.note || "").trim()
      }));

      await addDoc(statsRef, {
        matchId: actaFinal.matchId || null,
        round: actaFinal.jornada || "Jornada",
        date: actaFinal.date || new Date().toISOString().split("T")[0],
        time: actaFinal.time || "",
        opponent: actaFinal.rival || "Rival",
        isHome: Boolean(actaFinal.isHome),
        isFriendly: Boolean(actaFinal.isFriendly),
        gf: Number(actaFinal.homeScore) || 0,
        gc: Number(actaFinal.awayScore) || 0,
        teamStats: actaFinal.teamStats || {
          cornersConceded: 0,
          cornersWon: 0,
          shotsConceded: 0,
          shotsOnTargetConceded: 0,
          abpConceded: 0,
          abpWon: 0
        },
        playerStats: playerStatsPayload,
        createdAt: new Date().toISOString()
      });

      if (!actaFinal.isFriendly) {
        await syncStandingsFromAllResults(nextMatchesList, rivalResults);
        showToast("¡Acta guardada en Resultados, Plantilla, Estadísticas y Clasificación!");
      } else {
        showToast("¡Amistoso guardado (sin sumar a la liga ni clasificación)!");
      }
    } catch (err) {
      console.error(err);
      showToast("Error al guardar el acta", "error");
    }
  };

  const handleSaveMatchStatsDoc = async (statsDocData, existingId = null) => {
    try {
      const statsRef = collection(db, `${basePath}/match_stats`);
      if (existingId) {
        await setDoc(doc(statsRef, existingId), statsDocData, { merge: true });
        showToast("Estadísticas y notas del partido actualizadas");
      } else {
        await addDoc(statsRef, {
          ...statsDocData,
          createdAt: new Date().toISOString()
        });
        showToast("Partido guardado en Estadísticas Privadas");
      }
    } catch (err) {
      console.error(err);
      showToast("Error al guardar estadísticas del partido", "error");
    }
  };

  const handleDeleteMatchStatsDoc = (docId, label) => {
    setConfirmDialog({
      title: "Confirmar borrar",
      message: `¿Seguro que quieres borrar las estadísticas de ${label}?`,
      confirmLabel: "Sí, borrar",
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, `${basePath}/match_stats`, docId));
          setMatchStatsList((prev) => prev.filter((item) => item.id !== docId));
          showToast("Registro de estadísticas eliminado");
        } catch (err) {
          console.error(err);
          showToast("Error al eliminar estadísticas", "error");
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  const sortedStandings = useMemo(() => {
    return [...standings]
      .map((team) => {
        const pj = Number(team.pj) || 0;
        const g = Number(team.g) || 0;
        const e = Number(team.e) || 0;
        const p = Number(team.p) || 0;
        const gf = Number(team.gf) || 0;
        const gc = Number(team.gc) || 0;
        const pts = g * 3 + e;
        const dg = gf - gc;
        return { ...team, pj, g, e, p, gf, gc, pts, dg };
      })
      .sort((a, b) => {
        if (b.pts !== a.pts) return b.pts - a.pts;
        if (b.dg !== a.dg) return b.dg - a.dg;
        return b.gf - a.gf;
      });
  }, [standings]);

  const ownTeamStanding = useMemo(() => {
    const idx = sortedStandings.findIndex((t) => t.isOwn);
    if (idx === -1) return null;
    return { ...sortedStandings[idx], position: idx + 1 };
  }, [sortedStandings]);

  const sortedMatches = useMemo(() => {
    const deletedSet = new Set(Array.isArray(teamConfig.deletedMatchIds) ? teamConfig.deletedMatchIds : []);
    return [...matches]
      .filter((m) => !deletedSet.has(m.id))
      .sort((a, b) => {
        const numA = parseInt((a.round || "").replace(/\D/g, ""), 10) || 0;
        const numB = parseInt((b.round || "").replace(/\D/g, ""), 10) || 0;
        if (numA !== numB) return numA - numB;
        return (a.date || "").localeCompare(b.date || "");
      });
  }, [matches, teamConfig.deletedMatchIds]);

  const lastPlayedMatch = useMemo(() => {
    const played = sortedMatches.filter((m) => m.status === "played");
    return played.length > 0 ? played[played.length - 1] : null;
  }, [sortedMatches]);

  const currentFeaturedMatch = useMemo(() => {
    const playable = sortedMatches.filter(
      (m) => (m.opponent || "").trim().toUpperCase() !== "DESCANSA"
    );
    if (playable.length === 0) return null;

    const now = new Date();
    const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const pending = playable.filter((m) => m.status !== "played");
    const pool = pending.length > 0 ? pending : playable;

    return [...pool].sort((a, b) => {
      const msA = a.date ? new Date(a.date + "T00:00:00").getTime() : Number.POSITIVE_INFINITY;
      const msB = b.date ? new Date(b.date + "T00:00:00").getTime() : Number.POSITIVE_INFINITY;
      const futA = msA >= todayMs;
      const futB = msB >= todayMs;
      if (futA && !futB) return -1;
      if (!futA && futB) return 1;
      return Math.abs(msA - todayMs) - Math.abs(msB - todayMs);
    })[0];
  }, [sortedMatches]);

  const activeHomeMatch = currentFeaturedMatch;

  const recentForm = useMemo(() => {
    return sortedMatches
      .filter((m) => m.status === "played")
      .slice(-5)
      .map((m) => {
        const gf = Number(m.gf) || 0;
        const gc = Number(m.gc) || 0;
        if (gf > gc) return { res: "V", label: "Victoria", color: "bg-emerald-500 text-white", match: m };
        if (gf === gc) return { res: "E", label: "Empate", color: "bg-amber-400 text-slate-950", match: m };
        return { res: "D", label: "Derrota", color: "bg-rose-500 text-white", match: m };
      });
  }, [sortedMatches]);

  const sortedPlayers = useMemo(() => {
    return [...players].sort((a, b) => (Number(a.number) || 0) - (Number(b.number) || 0));
  }, [players]);

  const sortedPhotos = useMemo(() => {
    return [...photos].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [photos]);

  const sortedAttendanceSessions = useMemo(() => {
    return [...attendanceSessions].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [attendanceSessions]);

  const sortedRivalResults = useMemo(() => {
    return [...rivalResults].sort((a, b) => {
      const numA = parseInt((a.round || "").replace(/\D/g, ""), 10) || 0;
      const numB = parseInt((b.round || "").replace(/\D/g, ""), 10) || 0;
      if (numB !== numA) return numB - numA;
      return (b.date || "").localeCompare(a.date || "");
    });
  }, [rivalResults]);

  useEffect(() => {
    const existing = attendanceSessions.find(
      (s) => s.date === attendanceDate && s.type === attendanceType
    );
    if (existing) {
      setAttendanceNotes(existing.notes || "");
      setAttendanceRecords(existing.records || {});
    } else {
      setAttendanceNotes("");
      const defaultMap = {};
      players.forEach((p) => {
        defaultMap[p.id] = "present";
      });
      setAttendanceRecords(defaultMap);
    }
  }, [attendanceDate, attendanceType, attendanceSessions, players]);

  const playerAttendanceStats = useMemo(() => {
    const stats = {};
    players.forEach((p) => {
      stats[p.id] = { present: 0, justified: 0, absent: 0, total: 0, pct: 0 };
    });
    attendanceSessions.forEach((session) => {
      const recs = session.records || {};
      players.forEach((p) => {
        const status = recs[p.id];
        if (status) {
          stats[p.id].total += 1;
          if (status === "present") stats[p.id].present += 1;
          else if (status === "justified") stats[p.id].justified += 1;
          else if (status === "absent") stats[p.id].absent += 1;
        }
      });
    });
    Object.keys(stats).forEach((pid) => {
      const s = stats[pid];
      s.pct = s.total > 0 ? Math.round((s.present / s.total) * 100) : 100;
    });
    return stats;
  }, [players, attendanceSessions]);

  // ------------------------------------------
  // 7. ACCIONES CRUD Y CONTROL DE ENTRENADOR
  // ------------------------------------------
  const handleToggleCoachMode = () => {
    if (coachMode) {
      setCoachMode(false);
      if (['asistencia', 'directo', 'estadisticas'].includes(activeTab)) {
        setActiveTab('inicio');
      }
      showToast("Modo Entrenador bloqueado (Solo Lectura)");
    } else {
      setPinInput("");
      setPinError("");
      setShowCoachPinModal(true);
    }
  };

  const handleVerifyCoachPin = (e) => {
    e.preventDefault();
    const expectedPin = teamConfig.coachPin || "JESUS";
    if (pinInput.trim() === expectedPin) {
      setCoachMode(true);
      setShowCoachPinModal(false);
      setPinInput("");
      setPinError("");
      showToast("Modo Entrenador activado");
    } else {
      setPinError("Clave incorrecta. Inténtalo de nuevo.");
    }
  };

  const handleVerifySitePin = (e) => {
    e.preventDefault();
    const entered = sitePinInput.trim();
    const expectedFamily = teamConfig.familyPin || "Lorqui_2026";
    const expectedCoach = teamConfig.coachPin || "JESUS";
    if (entered === expectedFamily) {
      setSiteUnlocked(true);
      setSitePinInput("");
      setSitePinError("");
    } else if (entered === expectedCoach) {
      setSiteUnlocked(true);
      setCoachMode(true);
      setSitePinInput("");
      setSitePinError("");
      showToast("Bienvenido, Entrenador");
    } else {
      setSitePinError("Clave incorrecta. Solicítala al entrenador del equipo.");
    }
  };

  const handleSaveTeamConfig = async (updatedConfig) => {
    try {
      await setDoc(doc(db, `${basePath}/team_config`, "main"), updatedConfig, { merge: true });
      if (updatedConfig.teamName) {
        const ownTeam = standings.find((t) => t.isOwn);
        if (ownTeam && ownTeam.name !== updatedConfig.teamName) {
          await updateDoc(doc(db, `${basePath}/standings`, ownTeam.id), { name: updatedConfig.teamName });
        }
      }
      if (updatedConfig.nextMatch) {
        const nm = updatedConfig.nextMatch;
        const matchingCal = matches.find(
          (m) =>
            (m.round || "").trim().toLowerCase() === (nm.round || "").trim().toLowerCase() ||
            (m.opponent || "").trim().toUpperCase() === (nm.opponent || "").trim().toUpperCase()
        );
        if (matchingCal) {
          await updateDoc(doc(db, `${basePath}/matches`, matchingCal.id), {
            date: nm.date || matchingCal.date,
            time: nm.time !== undefined ? nm.time : (matchingCal.time || ""),
            opponent: nm.opponent || matchingCal.opponent,
            isHome: nm.isHome !== undefined ? nm.isHome : matchingCal.isHome
          });
        }
      }
      setShowTeamSettingsModal(false);
      setShowNextMatchModal(false);
      showToast("Configuración guardada correctamente");
    } catch (err) {
      console.error(err);
      showToast("Error al guardar la configuración", "error");
    }
  };

  const handleQuickMatchBgUpload = (matchItem, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = async () => {
        try {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 900;
          const scaleSize = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
          canvas.width = img.width * scaleSize;
          canvas.height = img.height * scaleSize;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.78);
          await updateDoc(doc(db, `${basePath}/matches`, matchItem.id), {
            bgImageUrl: compressedDataUrl
          });
          showToast("Foto de fondo del resultado actualizada");
        } catch (err) {
          console.error(err);
          showToast("Error al guardar la foto del resultado", "error");
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveMatchBg = async (matchItem) => {
    try {
      await updateDoc(doc(db, `${basePath}/matches`, matchItem.id), {
        bgImageUrl: ""
      });
      showToast("Foto de fondo eliminada del resultado");
    } catch (err) {
      console.error(err);
      showToast("Error al quitar la foto", "error");
    }
  };

  const handleSaveMatch = async (matchData, shouldSyncStandings) => {
    try {
      const matchesRef = collection(db, `${basePath}/matches`);
      let nextMatchesList = [];
      if (editingMatch) {
        await updateDoc(doc(matchesRef, editingMatch.id), matchData);
        nextMatchesList = matches.map((m) => (m.id === editingMatch.id ? { ...m, ...matchData } : m));
        showToast("Partido y clasificación actualizados");
      } else {
        const docRef = await addDoc(matchesRef, matchData);
        nextMatchesList = [...matches, { id: docRef.id, ...matchData }];
        showToast("Partido añadido y clasificación actualizada");
      }

      if (shouldSyncStandings) {
        await syncStandingsFromAllResults(nextMatchesList, rivalResults);
      }

      setShowMatchModal(false);
      setEditingMatch(null);
    } catch (err) {
      console.error(err);
      showToast("Error al guardar el partido", "error");
    }
  };

  const handleDeleteMatch = (matchItem) => {
    const targetId = typeof matchItem === "string" ? matchItem : matchItem?.id;
    const label =
      typeof matchItem === "object" && matchItem
        ? `${matchItem.round || "Partido"} vs ${matchItem.opponent || ""}`
        : "este partido";

    if (!targetId) return;

    setConfirmDialog({
      title: "Confirmar borrar",
      message: `¿Seguro que quieres borrar ${label}? El partido desaparecerá del calendario y se actualizará la clasificación.`,
      confirmLabel: "Sí, borrar partido",
      onConfirm: async () => {
        try {
          const prevDeleted = Array.isArray(teamConfig.deletedMatchIds)
            ? teamConfig.deletedMatchIds
            : [];
          const nextDeleted = Array.from(new Set([...prevDeleted, targetId]));

          await setDoc(
            doc(db, `${basePath}/team_config`, "main"),
            { deletedMatchIds: nextDeleted },
            { merge: true }
          );

          await deleteDoc(doc(db, `${basePath}/matches`, targetId));

          const remainingMatches = matches.filter((m) => m.id !== targetId);
          setMatches(remainingMatches);
          await syncStandingsFromAllResults(remainingMatches, rivalResults);
          showToast("Partido borrado correctamente");
        } catch (err) {
          console.error(err);
          showToast("Error al borrar el partido", "error");
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleSaveStandingTeam = async (teamData) => {
    try {
      const standingsRef = collection(db, `${basePath}/standings`);
      if (editingStandingTeam) {
        await updateDoc(doc(standingsRef, editingStandingTeam.id), teamData);
        showToast("Clasificación actualizada");
      } else {
        await addDoc(standingsRef, teamData);
        showToast("Equipo añadido a la tabla");
      }
      setShowTeamStandingModal(false);
      setEditingStandingTeam(null);
    } catch (err) {
      console.error(err);
      showToast("Error al guardar equipo", "error");
    }
  };

  const handleDeleteStandingTeam = (team) => {
    setConfirmDialog({
      title: "Confirmar borrar",
      message: `¿Quieres quitar a ${team.name} de la clasificación?`,
      confirmLabel: "Sí, eliminar",
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, `${basePath}/standings`, team.id));
          showToast("Equipo eliminado");
        } catch (err) {
          console.error(err);
          showToast("Error al eliminar equipo", "error");
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleSavePlayer = async (playerData) => {
    try {
      const playersRef = collection(db, `${basePath}/players`);
      if (editingPlayer) {
        await updateDoc(doc(playersRef, editingPlayer.id), playerData);
        showToast("Ficha del jugador actualizada");
      } else {
        await addDoc(playersRef, playerData);
        showToast("Jugador añadido a la plantilla");
      }
      setShowPlayerModal(false);
      setEditingPlayer(null);
    } catch (err) {
      console.error(err);
      showToast("Error al guardar jugador", "error");
    }
  };

  const handleQuickStatPlayer = async (player, field, delta) => {
    try {
      const nextVal = Math.max(0, (Number(player[field]) || 0) + delta);
      await updateDoc(doc(db, `${basePath}/players`, player.id), { [field]: nextVal });
    } catch (err) {
      console.error(err);
      showToast("Error al actualizar estadística", "error");
    }
  };

  const handleDeletePlayer = (player) => {
    setConfirmDialog({
      title: "Confirmar borrar",
      message: `¿Seguro que quieres dar de baja a ${player.name} (#${player.number})?`,
      confirmLabel: "Sí, eliminar",
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, `${basePath}/players`, player.id));
          showToast("Jugador eliminado");
        } catch (err) {
          console.error(err);
          showToast("Error al eliminar jugador", "error");
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleSavePhoto = async (photoData) => {
    try {
      const photosRef = collection(db, `${basePath}/photos`);
      if (editingPhoto) {
        await updateDoc(doc(photosRef, editingPhoto.id), photoData);
        showToast("Foto y datos actualizados");
      } else {
        await addDoc(photosRef, photoData);
        showToast("Foto publicada en la galería");
      }
      setShowPhotoModal(false);
      setEditingPhoto(null);
    } catch (err) {
      console.error(err);
      showToast("Error al subir la foto", "error");
    }
  };

  const handleDeletePhoto = (photo) => {
    setConfirmDialog({
      title: "Confirmar borrar",
      message: `¿Quieres eliminar la foto "${photo.title}" de la galería?`,
      confirmLabel: "Sí, borrar foto",
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, `${basePath}/photos`, photo.id));
          if (lightboxPhoto?.id === photo.id) setLightboxPhoto(null);
          showToast("Foto eliminada");
        } catch (err) {
          console.error(err);
          showToast("Error al eliminar foto", "error");
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleSetPlayerAttendanceStatus = (playerId, status) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [playerId]: status
    }));
  };

  const handleMarkAllAttendance = (status) => {
    const updated = {};
    players.forEach((p) => {
      updated[p.id] = status;
    });
    setAttendanceRecords(updated);
  };

  const handleSaveAttendanceSession = async () => {
    try {
      const docId = `${attendanceDate}_${attendanceType.toLowerCase()}`;
      await setDoc(doc(db, `${basePath}/attendance`, docId), {
        date: attendanceDate,
        type: attendanceType,
        notes: attendanceNotes.trim(),
        records: attendanceRecords,
        updatedAt: new Date().toISOString()
      });
      showToast(`Asistencia del ${formatDateES(attendanceDate)} guardada`);
    } catch (err) {
      console.error(err);
      showToast("Error al guardar la asistencia", "error");
    }
  };

  const handleDeleteAttendanceSession = (session) => {
    setConfirmDialog({
      title: "Confirmar borrar",
      message: `¿Quieres borrar el pase de lista del ${formatDateES(session.date)} (${session.type})?`,
      confirmLabel: "Sí, borrar",
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, `${basePath}/attendance`, session.id));
          showToast("Registro de asistencia eliminado");
        } catch (err) {
          console.error(err);
          showToast("Error al eliminar registro", "error");
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleSaveRivalResult = async (resultData) => {
    try {
      const rivalRef = collection(db, `${basePath}/rival_results`);
      let nextRivalList = [];
      if (editingRivalResult) {
        await updateDoc(doc(rivalRef, editingRivalResult.id), resultData);
        nextRivalList = rivalResults.map((r) => (r.id === editingRivalResult.id ? { ...r, ...resultData } : r));
        showToast("Resultado actualizado en clasificación");
      } else {
        const docRef = await addDoc(rivalRef, resultData);
        nextRivalList = [...rivalResults, { id: docRef.id, ...resultData }];
        showToast("Resultado añadido a la clasificación");
      }
      await syncStandingsFromAllResults(matches, nextRivalList);
      setShowRivalResultModal(false);
      setEditingRivalResult(null);
    } catch (err) {
      console.error(err);
      showToast("Error al guardar resultado de rivales", "error");
    }
  };

  const handleDeleteRivalResult = (item) => {
    setConfirmDialog({
      title: "Confirmar borrar",
      message: `¿Quieres borrar el partido ${item.home} vs ${item.away} (${item.round || 'Liga'})?`,
      confirmLabel: "Sí, borrar",
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, `${basePath}/rival_results`, item.id));
          const remainingRivals = rivalResults.filter((r) => r.id !== item.id);
          await syncStandingsFromAllResults(matches, remainingRivals);
          showToast("Resultado eliminado y tabla actualizada");
        } catch (err) {
          console.error(err);
          showToast("Error al eliminar resultado", "error");
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleExportAttendanceExcel = () => {
    if (sortedAttendanceSessions.length === 0) {
      showToast("No hay sesiones guardadas para exportar", "error");
      return;
    }

    const chronologicalSessions = [...sortedAttendanceSessions].reverse();
    const escapeHtml = (str) =>
      String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const sessionHeaders = chronologicalSessions
      .map(
        (s) =>
          `<th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">${escapeHtml(
            formatDateES(s.date)
          )}<br/><span style="font-size:10px;color:#E2E6EA;">${escapeHtml(s.type)}</span></th>`
      )
      .join("");

    const playerRows = sortedPlayers
      .map((player) => {
        const stats = playerAttendanceStats[player.id] || {
          present: 0,
          justified: 0,
          absent: 0,
          total: 0,
          pct: 0
        };

        const cells = chronologicalSessions
          .map((session) => {
            const st = (session.records || {})[player.id];
            if (st === "present") {
              return `<td style="background:#dcfce7;color:#166534;font-weight:bold;text-align:center;border:1px solid #cbd5e1;padding:6px;">Asiste</td>`;
            }
            if (st === "justified") {
              return `<td style="background:#fef3c7;color:#92400e;font-weight:bold;text-align:center;border:1px solid #cbd5e1;padding:6px;">Justificada</td>`;
            }
            if (st === "absent") {
              return `<td style="background:#fee2e2;color:#991b1b;font-weight:bold;text-align:center;border:1px solid #cbd5e1;padding:6px;">Falta</td>`;
            }
            return `<td style="text-align:center;color:#94a3b8;border:1px solid #cbd5e1;padding:6px;">-</td>`;
          })
          .join("");

        return `
          <tr>
            <td style="text-align:center;font-weight:bold;border:1px solid #cbd5e1;padding:6px;">${escapeHtml(player.number)}</td>
            <td style="font-weight:bold;border:1px solid #cbd5e1;padding:6px;">${escapeHtml(player.name)}</td>
            <td style="border:1px solid #cbd5e1;padding:6px;">${escapeHtml(player.position)}</td>
            ${cells}
            <td style="text-align:center;font-weight:bold;color:#166534;border:1px solid #cbd5e1;padding:6px;">${stats.present}</td>
            <td style="text-align:center;font-weight:bold;color:#92400e;border:1px solid #cbd5e1;padding:6px;">${stats.justified}</td>
            <td style="text-align:center;font-weight:bold;color:#991b1b;border:1px solid #cbd5e1;padding:6px;">${stats.absent}</td>
            <td style="text-align:center;font-weight:bold;background:#F1F3F5;border:1px solid #cbd5e1;padding:6px;">${
              stats.total > 0 ? `${stats.pct}%` : "-"
            }</td>
          </tr>
        `;
      })
      .join("");

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>
        <table>
          <tr>
            <td colspan="${7 + chronologicalSessions.length}" style="font-size:16px;font-weight:bold;background:#7A1C24;color:#F1F3F5;padding:10px;">
              CONTROL DE ASISTENCIA — ${escapeHtml(teamConfig.teamName)} (${escapeHtml(teamConfig.season)})
            </td>
          </tr>
          <tr>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Dorsal</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Jugador</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Posición</th>
            ${sessionHeaders}
            <th style="background:#065f46;color:#ffffff;padding:8px;border:1px solid #cbd5e1;">Total Asiste</th>
            <th style="background:#92400e;color:#ffffff;padding:8px;border:1px solid #cbd5e1;">Justificadas</th>
            <th style="background:#991b1b;color:#ffffff;padding:8px;border:1px solid #cbd5e1;">Faltas</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">% Asistencia</th>
          </tr>
          ${playerRows}
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(["\ufeff", excelHtml], {
      type: "application/vnd.ms-excel;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const todayStr = new Date().toISOString().split("T")[0];
    link.href = url;
    link.setAttribute("download", `Asistencia_AD_Lorqui_${todayStr}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Archivo Excel descargado correctamente");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#7A1C24] text-[#F1F3F5] flex flex-col items-center justify-center p-6">
        <RefreshCw className="w-10 h-10 text-[#F1F3F5] animate-spin mb-4" />
        <p className="text-sm font-semibold text-[#E2E6EA]">Cargando portal de {teamConfig.teamName}...</p>
      </div>
    );
  }

  if (!siteUnlocked) {
    return (
      <div className="min-h-screen bg-slate-950 text-[#F1F3F5] flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(122,28,36,0.38),_transparent_65%)] pointer-events-none" />
        <div className="relative z-10 max-w-md w-full bg-slate-900/95 border border-[#E2E6EA]/20 rounded-3xl p-8 shadow-2xl text-center">
          <div className="w-20 h-20 rounded-2xl bg-[#F1F3F5] p-1.5 mx-auto mb-5 shadow-lg border border-[#7A1C24]/40 flex items-center justify-center">
            <ClubCrest customLogoUrl={teamConfig.customLogoUrl} className="w-16 h-16" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#7A1C24]/30 text-[#F1F3F5] border border-[#7A1C24] mb-3">
            <Lock className="w-3.5 h-3.5" />
            Acceso Privado Autorizado
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F1F3F5]">
            {teamConfig.teamName}
          </h1>
          <p className="text-xs text-[#E2E6EA]/75 mt-1 mb-6">
            {teamConfig.clubName || "AD Lorquí"} • {teamConfig.category}
          </p>

          <form onSubmit={handleVerifySitePin} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold uppercase text-[#E2E6EA]/80 mb-1.5">
                Clave de Acceso a la Página
              </label>
              <input
                type="password"
                required
                autoFocus
                placeholder="Introduce la contraseña"
                value={sitePinInput}
                onChange={(e) => {
                  setSitePinInput(e.target.value);
                  if (sitePinError) setSitePinError("");
                }}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-[#F1F3F5] placeholder-slate-500 focus:ring-2 focus:ring-[#7A1C24] focus:border-[#7A1C24] outline-none text-sm"
              />
              {sitePinError && (
                <p className="text-xs font-semibold text-rose-400 mt-1.5">{sitePinError}</p>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] border border-[#F1F3F5]/25 font-extrabold text-sm shadow-lg transition"
            >
              Entrar al Portal del Equipo
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F3F5] text-slate-800 flex flex-col font-sans relative">
      {teamConfig.backgroundImageUrl && (
        <div className="fixed inset-0 z-0 pointer-events-none">
          <img
            src={teamConfig.backgroundImageUrl}
            alt="Fondo del equipo"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[1px]" />
        </div>
      )}

      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-[#F1F3F5] font-medium transition-all transform ${
          toast.type === 'error' ? 'bg-rose-700' : 'bg-[#7A1C24] border border-[#F1F3F5]/25'
        }`}>
          {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <Check className="w-5 h-5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F1F3F5] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-2">{confirmDialog.title}</h3>
            <p className="text-slate-600 text-sm mb-6">{confirmDialog.message}</p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 font-medium transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium transition shadow-sm"
              >
                {confirmDialog.confirmLabel || "Sí, confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-[#7A1C24] text-[#F1F3F5] shadow-lg sticky top-0 z-30 border-b border-[#F1F3F5]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 gap-4">
            <div className="flex items-center gap-3.5">
              <div
                onDoubleClick={() => {
                  if (!coachMode) {
                    setPinInput("");
                    setPinError("");
                    setShowCoachPinModal(true);
                  }
                }}
                className="w-14 h-14 rounded-2xl bg-[#F1F3F5] p-1 flex items-center justify-center shadow-lg border border-[#F1F3F5]/40 shrink-0 select-none"
              >
                <ClubCrest customLogoUrl={teamConfig.customLogoUrl} className="w-12 h-12" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#F1F3F5]">
                    {teamConfig.teamName}
                  </h1>
                  {coachMode && (
                    <button
                      onClick={() => setShowTeamSettingsModal(true)}
                      title="Editar datos del club y del equipo"
                      className="p-1.5 rounded-lg bg-[#561218] hover:bg-slate-950 text-[#F1F3F5] transition"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#E2E6EA] font-medium">
                  {teamConfig.clubName || 'AD Lorquí'} • {teamConfig.category} ({teamConfig.season})
                </p>
              </div>
            </div>

            {coachMode && (
              <div className="flex items-center gap-3 self-start sm:self-auto">
                <button
                  onClick={handleToggleCoachMode}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm bg-[#F1F3F5] hover:bg-white text-[#7A1C24]"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Salir del Panel Entrenador</span>
                </button>
              </div>
            )}
          </div>

          <nav className="flex overflow-x-auto no-scrollbar gap-1 sm:gap-2 pb-0 -mb-px">
            {[
              { id: 'inicio', label: 'Resumen / Inicio', icon: LayoutDashboard },
              { id: 'resultados', label: 'Resultados y Partidos', icon: Calendar },
              { id: 'clasificacion', label: 'Clasificación', icon: Trophy },
              { id: 'galeria', label: 'Galería de Fotos', icon: Camera },
              { id: 'plantilla', label: 'Plantilla', icon: Users },
              ...(coachMode ? [
                { id: 'asistencia', label: 'Asistencia (Privado)', icon: ClipboardCheck },
                { id: 'estadisticas', label: 'Estadísticas (Privado)', icon: StickyNote },
                { id: 'directo', label: 'Partido en Directo', icon: Clock }
              ] : [])
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-all ${
                    isActive
                      ? 'border-[#F1F3F5] text-[#F1F3F5] bg-[#561218] rounded-t-lg'
                      : 'border-transparent text-[#E2E6EA]/75 hover:text-[#F1F3F5] hover:bg-[#561218]/50 rounded-t-lg'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {syncError && (
          <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{syncError}</span>
          </div>
        )}

        {coachMode && activeTab === 'directo' && (
          <MatchTracker
            teamName={teamConfig.teamName}
            matches={sortedMatches}
            nextMatchConfig={activeHomeMatch}
            players={sortedPlayers}
            onSaveLiveMatch={handleSaveLiveMatchToPortal}
            onClose={() => setActiveTab('inicio')}
          />
        )}

        {coachMode && activeTab === 'estadisticas' && (
          <MatchStatsPanel
            teamName={teamConfig.teamName}
            players={sortedPlayers}
            matches={sortedMatches}
            nextMatchConfig={activeHomeMatch}
            matchStatsList={matchStatsList}
            onSaveMatchStats={handleSaveMatchStatsDoc}
            onDeleteMatchStats={handleDeleteMatchStatsDoc}
          />
        )}

        {activeTab === 'inicio' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-[#7A1C24] via-[#5c1319] to-slate-950 rounded-2xl p-6 text-[#F1F3F5] shadow-xl border border-[#F1F3F5]/20 relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F1F3F5]/15 text-[#F1F3F5] border border-[#F1F3F5]/30">
                    <Calendar className="w-3.5 h-3.5" />
                    Próximo Partido • {activeHomeMatch?.round || 'Jornada'}
                  </span>
                  {coachMode && (
                    <button
                      onClick={() => setShowNextMatchModal(true)}
                      className="flex items-center gap-1 text-xs font-semibold bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg text-[#F1F3F5] transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Editar
                    </button>
                  )}
                </div>

                <div className="my-5 flex items-center justify-between gap-3">
                  <div className="flex-1 text-center flex flex-col items-center">
                    <div className="w-16 h-16 rounded-2xl bg-[#F1F3F5] p-1.5 shadow-md mb-2 flex items-center justify-center">
                      {activeHomeMatch?.isHome ? (
                        <ClubCrest customLogoUrl={teamConfig.customLogoUrl} className="w-13 h-13" />
                      ) : (
                        <TeamBadge
                          teamName={activeHomeMatch?.opponent}
                          standings={standings}
                          ownTeamName={teamConfig.teamName}
                          ownLogoUrl={teamConfig.customLogoUrl}
                          size="lg"
                        />
                      )}
                    </div>
                    <span className="text-[11px] uppercase tracking-wider text-[#E2E6EA]/75 font-semibold block mb-0.5">Local</span>
                    <p className="text-sm sm:text-base font-extrabold leading-tight line-clamp-2">
                      {activeHomeMatch?.isHome ? teamConfig.teamName : activeHomeMatch?.opponent}
                    </p>
                  </div>

                  <div className="px-3 py-2 rounded-xl bg-[#F1F3F5]/15 border border-[#F1F3F5]/30 text-[#F1F3F5] font-black text-base shrink-0">
                    VS
                  </div>

                  <div className="flex-1 text-center flex flex-col items-center">
                    <div className="w-16 h-16 rounded-2xl bg-[#F1F3F5] p-1.5 shadow-md mb-2 flex items-center justify-center">
                      {!activeHomeMatch?.isHome ? (
                        <ClubCrest customLogoUrl={teamConfig.customLogoUrl} className="w-13 h-13" />
                      ) : (
                        <TeamBadge
                          teamName={activeHomeMatch?.opponent}
                          standings={standings}
                          ownTeamName={teamConfig.teamName}
                          ownLogoUrl={teamConfig.customLogoUrl}
                          size="lg"
                        />
                      )}
                    </div>
                    <span className="text-[11px] uppercase tracking-wider text-[#E2E6EA]/75 font-semibold block mb-0.5">Visitante</span>
                    <p className="text-sm sm:text-base font-extrabold leading-tight line-clamp-2">
                      {!activeHomeMatch?.isHome ? teamConfig.teamName : activeHomeMatch?.opponent}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F1F3F5]/20 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E2E6EA]">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#F1F3F5]" />
                    <span>{formatDateES(activeHomeMatch?.date)}{activeHomeMatch?.time ? ` • ${activeHomeMatch.time} h` : ''}</span>
                  </div>
                  <a
                    href={
                      activeHomeMatch?.mapsUrl?.trim()
                        ? activeHomeMatch.mapsUrl.trim()
                        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            activeHomeMatch?.venue || 'Campo Municipal Lorquí'
                          )}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Abrir ubicación en Google Maps"
                    className="inline-flex items-center gap-1.5 text-[#F1F3F5] hover:text-white underline decoration-[#F1F3F5]/50 underline-offset-2 font-semibold transition"
                  >
                    <MapPin className="w-4 h-4 text-[#F1F3F5] shrink-0" />
                    <span>{activeHomeMatch?.venue}</span>
                  </a>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F1F3F5] text-[#7A1C24]">
                      <Award className="w-3.5 h-3.5 text-[#7A1C24]" />
                      Último Resultado {lastPlayedMatch ? `• ${lastPlayedMatch.round}` : ''}
                    </span>
                    <button
                      onClick={() => setActiveTab('resultados')}
                      className="text-xs font-bold text-[#7A1C24] hover:underline flex items-center gap-0.5"
                    >
                      Ver todos <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {lastPlayedMatch ? (
                    <div className="my-4">
                      <div className="flex items-center justify-between gap-3 bg-[#F1F3F5] p-4 rounded-xl border border-slate-200">
                        <div className="flex-1 text-center flex flex-col items-center">
                          <div className="mb-1.5">
                            <TeamBadge
                              teamName={lastPlayedMatch.isHome ? teamConfig.teamName : lastPlayedMatch.opponent}
                              standings={standings}
                              ownTeamName={teamConfig.teamName}
                              ownLogoUrl={teamConfig.customLogoUrl}
                              size="md"
                            />
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2">
                            {lastPlayedMatch.isHome ? teamConfig.teamName : lastPlayedMatch.opponent}
                          </p>
                          <span className="text-[11px] text-slate-500">Local</span>
                        </div>

                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7A1C24] text-[#F1F3F5] font-black text-2xl shadow-inner">
                          <span>{lastPlayedMatch.isHome ? lastPlayedMatch.gf : lastPlayedMatch.gc}</span>
                          <span className="text-[#E2E6EA]/60 text-base">-</span>
                          <span>{lastPlayedMatch.isHome ? lastPlayedMatch.gc : lastPlayedMatch.gf}</span>
                        </div>

                        <div className="flex-1 text-center flex flex-col items-center">
                          <div className="mb-1.5">
                            <TeamBadge
                              teamName={!lastPlayedMatch.isHome ? teamConfig.teamName : lastPlayedMatch.opponent}
                              standings={standings}
                              ownTeamName={teamConfig.teamName}
                              ownLogoUrl={teamConfig.customLogoUrl}
                              size="md"
                            />
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2">
                            {!lastPlayedMatch.isHome ? teamConfig.teamName : lastPlayedMatch.opponent}
                          </p>
                          <span className="text-[11px] text-slate-500">Visitante</span>
                        </div>
                      </div>

                      {lastPlayedMatch.scorers && (
                        <p className="mt-3 text-xs text-slate-700 bg-[#F1F3F5] border border-slate-200 px-3 py-2 rounded-lg">
                          <strong className="text-[#7A1C24]">⚽ Goleadores:</strong> {lastPlayedMatch.scorers}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="py-8 text-center text-slate-400 text-sm">
                      Aún no hay partidos disputados registrados.
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Racha reciente:</span>
                  <div className="flex items-center gap-1.5">
                    {recentForm.length > 0 ? (
                      recentForm.map((item, idx) => (
                        <span
                          key={idx}
                          title={`${item.label} vs ${item.match.opponent} (${item.match.gf}-${item.match.gc})`}
                          className={`w-6 h-6 rounded-md text-xs font-extrabold flex items-center justify-center shadow-xs ${item.color}`}
                        >
                          {item.res}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">Sin partidos jugados</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-[#7A1C24]" />
                      Situación en Liga
                    </h3>
                    <button
                      onClick={() => setActiveTab('clasificacion')}
                      className="text-xs font-bold text-[#7A1C24] hover:underline"
                    >
                      Tabla completa
                    </button>
                  </div>

                  {ownTeamStanding ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 bg-[#F1F3F5] border border-[#7A1C24]/25 p-4 rounded-xl">
                        <div className="w-14 h-14 rounded-2xl bg-[#7A1C24] text-[#F1F3F5] flex flex-col items-center justify-center shadow-md shrink-0">
                          <span className="text-2xl font-black leading-none">{ownTeamStanding.position}º</span>
                          <span className="text-[10px] uppercase font-bold tracking-wider opacity-90">Puesto</span>
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 text-base">{ownTeamStanding.name}</p>
                          <p className="text-sm text-[#7A1C24] font-bold">
                            {ownTeamStanding.pts} Puntos <span className="font-normal text-slate-600">({ownTeamStanding.pj} partidos)</span>
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-[#F1F3F5] p-2.5 rounded-xl border border-slate-200/70">
                          <span className="text-lg font-extrabold text-emerald-700 block">{ownTeamStanding.g}</span>
                          <span className="text-[11px] font-semibold text-slate-500">Victorias</span>
                        </div>
                        <div className="bg-[#F1F3F5] p-2.5 rounded-xl border border-slate-200/70">
                          <span className="text-lg font-extrabold text-amber-700 block">{ownTeamStanding.e}</span>
                          <span className="text-[11px] font-semibold text-slate-500">Empates</span>
                        </div>
                        <div className="bg-[#F1F3F5] p-2.5 rounded-xl border border-slate-200/70">
                          <span className="text-lg font-extrabold text-slate-800 block">
                            {ownTeamStanding.dg > 0 ? `+${ownTeamStanding.dg}` : ownTeamStanding.dg}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">Dif. Goles</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">Equipo no encontrado en la clasificación.</p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Goles a favor: <strong className="text-slate-800">{ownTeamStanding?.gf || 0}</strong></span>
                  <span>Goles en contra: <strong className="text-slate-800">{ownTeamStanding?.gc || 0}</strong></span>
                </div>
              </div>

              <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Camera className="w-5 h-5 text-[#7A1C24]" />
                    Últimas Fotos del Equipo
                  </h3>
                  <div className="flex items-center gap-3">
                    {coachMode && (
                      <button
                        onClick={() => {
                          setEditingPhoto(null);
                          setShowPhotoModal(true);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-xs font-bold transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Subir Foto
                      </button>
                    )}
                    <button
                      onClick={() => setActiveTab('galeria')}
                      className="text-xs font-bold text-[#7A1C24] hover:underline flex items-center gap-0.5"
                    >
                      Ir a la galería <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {sortedPhotos.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {sortedPhotos.slice(0, 3).map((photo) => (
                      <div
                        key={photo.id}
                        className="group relative rounded-xl overflow-hidden aspect-video bg-slate-100 border border-slate-200 cursor-pointer"
                      >
                        <img
                          src={photo.imageUrl}
                          alt={photo.title}
                          onClick={() => setLightboxPhoto(photo)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {coachMode && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingPhoto(photo);
                              setShowPhotoModal(true);
                            }}
                            className="absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/85 hover:bg-[#7A1C24] text-[#F1F3F5] text-[11px] font-bold shadow-md transition"
                          >
                            <Camera className="w-3 h-3" />
                            Cambiar Foto
                          </button>
                        )}
                        <div
                          onClick={() => setLightboxPhoto(photo)}
                          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent flex flex-col justify-end p-3"
                        >
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#E2E6EA]">
                            {photo.category}
                          </span>
                          <p className="text-[#F1F3F5] text-xs font-bold line-clamp-1">{photo.title}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-10 text-center bg-[#F1F3F5] rounded-xl border border-dashed border-slate-300">
                    <ImageIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">Todavía no hay fotos subidas en la galería.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'resultados' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Calendario y Resultados</h2>
                <p className="text-sm text-slate-500">
                  Temporada oficial de {teamConfig.teamName} ({sortedMatches.length} jornadas)
                </p>
              </div>
              {coachMode && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const matchesRef = collection(db, `${basePath}/matches`);
                      await setDoc(doc(db, `${basePath}/team_config`, "main"), { deletedMatchIds: [] }, { merge: true });
                      await Promise.all(
                        INITIAL_MATCHES.map((m) => setDoc(doc(matchesRef, m.id), m, { merge: true }))
                      );
                      showToast("Las 34 jornadas oficiales de AD Lorquí están cargadas y visibles");
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#F1F3F5] font-bold text-xs shadow-sm transition"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Restaurar 34 Jornadas
                  </button>
                  <button
                    onClick={() => {
                      setEditingMatch(null);
                      setShowMatchModal(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] font-bold text-sm shadow-sm transition"
                  >
                    <Plus className="w-5 h-5" />
                    Subir Nuevo Partido / Resultado
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {sortedMatches.map((m) => {
                const isPlayed = m.status === 'played';
                const isBye = (m.opponent || '').trim().toUpperCase() === 'DESCANSA';
                const gf = Number(m.gf) || 0;
                const gc = Number(m.gc) || 0;
                const resultBadge = !isPlayed
                  ? { text: 'Pendiente de jugar', cls: 'bg-[#F1F3F5] text-slate-600' }
                  : gf > gc
                  ? { text: 'Victoria', cls: 'bg-emerald-100 text-emerald-800' }
                  : gf === gc
                  ? { text: 'Empate', cls: 'bg-amber-100 text-amber-800' }
                  : { text: 'Derrota', cls: 'bg-rose-100 text-rose-800' };

                const homeTeam = m.isHome ? teamConfig.teamName : m.opponent;
                const awayTeam = m.isHome ? m.opponent : teamConfig.teamName;
                const hasBg = Boolean(m.bgImageUrl);

                const roundRivals = sortedRivalResults.filter(
                  (r) => (r.round || '').trim().toLowerCase() === (m.round || '').trim().toLowerCase()
                );
                const isRoundOpen = Boolean(expandedRoundRivals[m.round]);

                return (
                  <div
                    key={m.id}
                    className={`relative overflow-hidden rounded-2xl p-4 sm:p-5 shadow-sm border transition ${
                      hasBg
                        ? 'bg-slate-900 text-white border-slate-700'
                        : isPlayed
                        ? 'bg-white border-slate-200'
                        : 'bg-white border-dashed border-slate-300'
                    }`}
                  >
                    {hasBg && (
                      <div className="absolute inset-0 z-0 pointer-events-none">
                        <img
                          src={m.bgImageUrl}
                          alt={`Fondo ${m.round}`}
                          className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[1px]" />
                      </div>
                    )}

                    <div className={`relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b text-xs ${
                      hasBg ? 'border-white/20' : 'border-slate-100'
                    }`}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                          hasBg ? 'bg-white/15 text-white' : 'text-[#F1F3F5] bg-[#7A1C24]'
                        }`}>
                          {m.round}
                        </span>
                        <span className={hasBg ? 'text-slate-200 font-medium' : 'text-slate-500 font-medium'}>
                          {formatDateES(m.date)}
                          {m.time ? ` • ${m.time} h` : ''}
                        </span>
                        {m.venue && (
                          <span className={hasBg ? 'text-slate-300' : 'text-slate-400 truncate max-w-xs'}>
                            - {m.venue}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {!isBye && (
                          <span className={`px-2.5 py-0.5 rounded-full font-bold ${resultBadge.cls}`}>
                            {resultBadge.text}
                          </span>
                        )}
                        {coachMode && (
                          <div className="flex items-center gap-1 ml-1">
                            {isPlayed && !isBye && (
                              <>
                                <label
                                  title="Poner o cambiar foto de fondo del resultado"
                                  className={`cursor-pointer inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition ${
                                    hasBg
                                      ? 'bg-[#7A1C24] text-[#F1F3F5]'
                                      : 'bg-[#F1F3F5] hover:bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  <Camera className="w-3.5 h-3.5" />
                                  <span>{hasBg ? 'Cambiar Fondo' : 'Foto Fondo'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleQuickMatchBgUpload(m, e)}
                                    className="hidden"
                                  />
                                </label>
                                {hasBg && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveMatchBg(m)}
                                    title="Quitar foto de fondo"
                                    className="p-1.5 rounded-lg bg-white/15 hover:bg-rose-600 text-white transition"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMatch(m);
                                setShowMatchModal(true);
                              }}
                              title="Editar resultado, fecha u hora"
                              className={`p-1.5 rounded-lg transition ${
                                hasBg
                                  ? 'text-white/80 hover:text-white hover:bg-white/15'
                                  : 'text-slate-500 hover:text-[#7A1C24] hover:bg-[#F1F3F5]'
                              }`}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMatch(m)}
                              title="Borrar partido"
                              className={`p-1.5 rounded-lg transition ${
                                hasBg
                                  ? 'text-white/80 hover:text-rose-300 hover:bg-white/15'
                                  : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                              }`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {isBye ? (
                      <div className="relative z-10 py-2 text-center text-sm font-semibold text-slate-500">
                        Jornada de descanso para {teamConfig.teamName}
                      </div>
                    ) : (
                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <div className="flex-1 flex items-center gap-3 min-w-0">
                          <TeamBadge
                            teamName={homeTeam}
                            standings={standings}
                            ownTeamName={teamConfig.teamName}
                            ownLogoUrl={teamConfig.customLogoUrl}
                            size="md"
                          />
                          <div className="min-w-0">
                            <p className={`text-xs sm:text-sm truncate ${
                              hasBg
                                ? 'font-extrabold text-white drop-shadow-sm'
                                : m.isHome
                                ? 'font-extrabold text-slate-900'
                                : 'font-semibold text-slate-700'
                            }`}>
                              {homeTeam}
                            </p>
                            <span className={`text-[11px] ${hasBg ? 'text-slate-300' : 'text-slate-400'}`}>Local</span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {isPlayed ? (
                            <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-black text-base sm:text-lg ${
                              hasBg ? 'bg-slate-950/85 border border-white/20 text-white shadow-lg' : 'bg-[#7A1C24] text-[#F1F3F5]'
                            }`}>
                              <span>{m.isHome ? gf : gc}</span>
                              <span className="text-[#E2E6EA]/60 text-xs">-</span>
                              <span>{m.isHome ? gc : gf}</span>
                            </div>
                          ) : (
                            <div className="px-3 py-1 rounded-xl bg-[#F1F3F5] text-slate-600 font-extrabold text-xs">
                              VS
                            </div>
                          )}
                        </div>

                        <div className="flex-1 flex items-center justify-end gap-3 min-w-0 text-right">
                          <div className="min-w-0">
                            <p className={`text-xs sm:text-sm truncate ${
                              hasBg
                                ? 'font-extrabold text-white drop-shadow-sm'
                                : !m.isHome
                                ? 'font-extrabold text-slate-900'
                                : 'font-semibold text-slate-700'
                            }`}>
                              {awayTeam}
                            </p>
                            <span className={`text-[11px] ${hasBg ? 'text-slate-300' : 'text-slate-400'}`}>Visitante</span>
                          </div>
                          <TeamBadge
                            teamName={awayTeam}
                            standings={standings}
                            ownTeamName={teamConfig.teamName}
                            ownLogoUrl={teamConfig.customLogoUrl}
                            size="md"
                          />
                        </div>
                      </div>
                    )}

                    {isPlayed && m.scorers && (
                      <div className={`relative z-10 mt-3 pt-2.5 border-t text-xs ${
                        hasBg ? 'border-white/20 text-slate-100' : 'border-slate-100 text-slate-600'
                      }`}>
                        <span className={`font-bold ${hasBg ? 'text-[#E2E6EA]' : 'text-[#7A1C24]'}`}>
                          ⚽ Goleadores / Notas:{' '}
                        </span>
                        {m.scorers}
                      </div>
                    )}

                    {coachMode && (
                      <div className={`relative z-10 mt-3.5 pt-3 border-t ${hasBg ? 'border-white/20' : 'border-slate-100'}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedRoundRivals((prev) => ({
                                ...prev,
                                [m.round]: !prev[m.round]
                              }))
                            }
                            className={`inline-flex items-center gap-2 text-xs font-extrabold px-3 py-1.5 rounded-xl transition ${
                              hasBg
                                ? 'bg-slate-950/75 text-[#F1F3F5] hover:bg-slate-950'
                                : 'bg-[#7A1C24] text-[#F1F3F5] hover:bg-[#93222C]'
                            }`}
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>
                              Resultados del Grupo • {m.round} ({roundRivals.length})
                            </span>
                            <ChevronRight
                              className={`w-4 h-4 transition-transform ${isRoundOpen ? 'rotate-90' : ''}`}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingRivalResult(null);
                              setDefaultRivalRound(m.round);
                              setDefaultRivalDate(m.date);
                              setShowRivalResultModal(true);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-xs font-bold shadow-xs transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Subir resultado rival ({m.round})
                          </button>
                        </div>

                        {isRoundOpen && (
                          <div className="mt-3 rounded-xl bg-slate-900/95 text-white border border-slate-800 p-3.5 divide-y divide-slate-800">
                            {roundRivals.length > 0 ? (
                              roundRivals.map((r) => (
                                <div
                                  key={r.id}
                                  className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                                >
                                  <div className="flex-1 flex items-center gap-2 min-w-0">
                                    <TeamBadge
                                      teamName={r.home}
                                      standings={standings}
                                      ownTeamName={teamConfig.teamName}
                                      ownLogoUrl={teamConfig.customLogoUrl}
                                      size="sm"
                                    />
                                    <span className="font-semibold text-slate-100 truncate">{r.home}</span>
                                  </div>

                                  <div className="shrink-0 self-center">
                                    {r.isBye ? (
                                      <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-400 font-semibold text-[11px]">
                                        Descansa
                                      </span>
                                    ) : (
                                      <span className="px-2.5 py-0.5 rounded-md bg-[#7A1C24]/40 border border-[#F1F3F5]/30 text-[#F1F3F5] font-black">
                                        {r.scoreHome} - {r.scoreAway}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex-1 flex items-center sm:justify-end gap-2 min-w-0">
                                    <span className="font-semibold text-slate-100 truncate sm:text-right">
                                      {r.away}
                                    </span>
                                    <TeamBadge
                                      teamName={r.away}
                                      standings={standings}
                                      ownTeamName={teamConfig.teamName}
                                      ownLogoUrl={teamConfig.customLogoUrl}
                                      size="sm"
                                    />
                                  </div>

                                  <div className="flex items-center justify-end gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingRivalResult(r);
                                        setShowRivalResultModal(true);
                                      }}
                                      title="Editar resultado"
                                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteRivalResult(r)}
                                      title="Borrar resultado"
                                      className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-center text-xs text-slate-400 py-2">
                                Aún no has subido resultados de rivales en la {m.round}. Pulsa en{' '}
                                <strong className="text-[#F1F3F5]">+ Subir resultado rival ({m.round})</strong>.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'clasificacion' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Clasificación de Liga</h2>
                <p className="text-sm text-slate-500">Ordenada automáticamente por Puntos y Diferencia de Goles</p>
              </div>
              {coachMode && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={async () => {
                      await syncStandingsFromAllResults(matches, rivalResults);
                      showToast("Clasificación recalculada desde los partidos actuales");
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#F1F3F5] font-bold text-sm shadow-sm transition"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Recalcular desde Partidos
                  </button>
                  <button
                    onClick={() => {
                      setEditingStandingTeam(null);
                      setShowTeamStandingModal(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] font-bold text-sm shadow-sm transition"
                  >
                    <Plus className="w-5 h-5" />
                    Añadir Equipo Rival
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#7A1C24] text-[#F1F3F5] text-xs uppercase tracking-wider">
                      <th className="py-4 px-4 text-center w-14">Pos</th>
                      <th className="py-4 px-4">Equipo</th>
                      <th className="py-4 px-3 text-center" title="Partidos Jugados">PJ</th>
                      <th className="py-4 px-3 text-center" title="Ganados">G</th>
                      <th className="py-4 px-3 text-center" title="Empatados">E</th>
                      <th className="py-4 px-3 text-center" title="Perdidos">P</th>
                      <th className="py-4 px-3 text-center hidden sm:table-cell" title="Goles a Favor">GF</th>
                      <th className="py-4 px-3 text-center hidden sm:table-cell" title="Goles en Contra">GC</th>
                      <th className="py-4 px-3 text-center" title="Diferencia de Goles">DG</th>
                      <th className="py-4 px-4 text-center bg-[#561218] text-[#F1F3F5] font-black">PTS</th>
                      {coachMode && <th className="py-4 px-4 text-right">Acciones</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {sortedStandings.map((team, index) => {
                      const pos = index + 1;
                      const isOwn = team.isOwn;
                      return (
                        <tr
                          key={team.id}
                          className={`transition ${
                            isOwn
                              ? 'bg-[#7A1C24]/10 font-semibold text-slate-900'
                              : 'hover:bg-[#F1F3F5]/70 text-slate-700'
                          }`}
                        >
                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${
                                pos === 1
                                  ? 'bg-[#7A1C24] text-[#F1F3F5]'
                                  : pos <= 3
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-[#F1F3F5] text-slate-600'
                              }`}
                            >
                              {pos}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <TeamBadge
                                teamName={team.name}
                                standings={standings}
                                ownTeamName={teamConfig.teamName}
                                ownLogoUrl={teamConfig.customLogoUrl}
                                size="sm"
                              />
                              <span className={isOwn ? 'font-extrabold text-[#7A1C24]' : 'font-medium'}>
                                {team.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-center">{team.pj}</td>
                          <td className="py-3.5 px-3 text-center text-emerald-700 font-medium">{team.g}</td>
                          <td className="py-3.5 px-3 text-center text-amber-700">{team.e}</td>
                          <td className="py-3.5 px-3 text-center text-rose-700">{team.p}</td>
                          <td className="py-3.5 px-3 text-center hidden sm:table-cell">{team.gf}</td>
                          <td className="py-3.5 px-3 text-center hidden sm:table-cell">{team.gc}</td>
                          <td className="py-3.5 px-3 text-center font-medium">
                            {team.dg > 0 ? `+${team.dg}` : team.dg}
                          </td>
                          <td className="py-3.5 px-4 text-center font-black text-base text-slate-900 bg-[#F1F3F5]/60">
                            {team.pts}
                          </td>
                          {coachMode && (
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                onClick={() => {
                                  setEditingStandingTeam(team);
                                  setShowTeamStandingModal(true);
                                }}
                                title="Editar estadísticas del equipo"
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#7A1C24] hover:bg-[#F1F3F5] transition mr-1"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              {!team.isOwn && (
                                <button
                                  onClick={() => handleDeleteStandingTeam(team)}
                                  title="Eliminar equipo"
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-100/60 transition"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'galeria' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Galería del Equipo</h2>
                <p className="text-sm text-slate-500">Recuerdos de partidos, torneos y entrenamientos de la temporada</p>
              </div>
              {coachMode && (
                <button
                  onClick={() => {
                    setEditingPhoto(null);
                    setShowPhotoModal(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] font-bold text-sm shadow-sm transition"
                >
                  <Plus className="w-5 h-5" />
                  Subir Foto
                </button>
              )}
            </div>

            {sortedPhotos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 flex flex-col group"
                  >
                    <div
                      onClick={() => setLightboxPhoto(photo)}
                      className="relative aspect-video bg-slate-100 overflow-hidden cursor-pointer"
                    >
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-bold uppercase bg-[#7A1C24]/90 text-[#F1F3F5] backdrop-blur-sm">
                        {photo.category}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{photo.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{formatDateES(photo.date)}</p>
                      </div>
                      {coachMode && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => {
                              setEditingPhoto(photo);
                              setShowPhotoModal(true);
                            }}
                            title="Cambiar foto o título"
                            className="p-2 rounded-xl text-slate-400 hover:text-[#7A1C24] hover:bg-[#F1F3F5] transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeletePhoto(photo)}
                            title="Borrar foto"
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="font-bold text-slate-800">La galería está vacía</h3>
                <p className="text-sm text-slate-500 mt-1">Sube la primera foto del equipo desde el botón superior.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'plantilla' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Plantilla AD Lorquí ({sortedPlayers.length} Jugadores)</h2>
                <p className="text-sm text-slate-500">Gestiona los dorsales, demarcaciones y estadísticas de goles y asistencias</p>
              </div>
              {coachMode && (
                <button
                  onClick={() => {
                    setEditingPlayer(null);
                    setShowPlayerModal(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] font-bold text-sm shadow-sm transition"
                >
                  <Plus className="w-5 h-5" />
                  Añadir Jugador
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {sortedPlayers.map((player) => (
                <div
                  key={player.id}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 hover:border-[#7A1C24]/50 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-[#7A1C24] text-[#F1F3F5] font-black text-xl flex items-center justify-center shadow-sm">
                        {player.number}
                      </div>
                      {coachMode && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingPlayer(player);
                              setShowPlayerModal(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#7A1C24] hover:bg-[#F1F3F5] transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeletePlayer(player)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mt-4">
                      <h3 className="text-lg font-extrabold text-slate-900">{player.name}</h3>
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#F1F3F5] text-slate-600">
                        {player.position}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                    <div className="bg-[#F1F3F5] rounded-xl p-2.5 text-center border border-slate-200/70">
                      <span className="text-[11px] font-bold uppercase text-slate-500 block">Goles</span>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        {coachMode && (
                          <button
                            onClick={() => handleQuickStatPlayer(player, 'goals', -1)}
                            className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold text-xs"
                          >
                            -
                          </button>
                        )}
                        <span className="text-lg font-black text-slate-900">{player.goals || 0}</span>
                        {coachMode && (
                          <button
                            onClick={() => handleQuickStatPlayer(player, 'goals', 1)}
                            className="w-6 h-6 rounded-lg bg-[#7A1C24] text-[#F1F3F5] hover:bg-[#93222C] font-bold text-xs"
                          >
                            +
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="bg-[#F1F3F5] rounded-xl p-2.5 text-center border border-slate-200/70">
                      <span className="text-[11px] font-bold uppercase text-slate-500 block">Asistencias</span>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        {coachMode && (
                          <button
                            onClick={() => handleQuickStatPlayer(player, 'assists', -1)}
                            className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold text-xs"
                          >
                            -
                          </button>
                        )}
                        <span className="text-lg font-black text-slate-900">{player.assists || 0}</span>
                        {coachMode && (
                          <button
                            onClick={() => handleQuickStatPlayer(player, 'assists', 1)}
                            className="w-6 h-6 rounded-lg bg-slate-800 text-white hover:bg-slate-700 font-bold text-xs"
                          >
                            +
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {coachMode && activeTab === 'asistencia' && (
          <div className="space-y-6">
            <div className="bg-[#7A1C24] text-[#F1F3F5] p-6 rounded-2xl shadow-lg border border-[#F1F3F5]/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#561218] text-[#F1F3F5] text-xs font-bold uppercase tracking-wider mb-2">
                  <Lock className="w-3.5 h-3.5" />
                  Solo visible en Panel de Entrenador
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold">Control de Asistencia</h2>
                <p className="text-xs sm:text-sm text-[#E2E6EA] mt-0.5">
                  Pasa lista en entrenamientos o partidos y consulta el porcentaje de asistencia de cada jugador.
                </p>
              </div>
              <button
                onClick={handleSaveAttendanceSession}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F1F3F5] hover:bg-white text-[#7A1C24] font-extrabold text-sm shadow-md transition shrink-0"
              >
                <Save className="w-4 h-4" />
                Guardar Pase de Lista
              </button>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Fecha de la sesión</label>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-[#7A1C24] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Tipo de convocatoria</label>
                  <select
                    value={attendanceType}
                    onChange={(e) => setAttendanceType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:ring-2 focus:ring-[#7A1C24] outline-none"
                  >
                    <option value="Entrenamiento">Entrenamiento</option>
                    <option value="Partido">Partido Oficial / Amistoso</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Notas (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej: Campo Municipal, físico..."
                    value={attendanceNotes}
                    onChange={(e) => setAttendanceNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#7A1C24] outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Presentes: {Object.values(attendanceRecords).filter((v) => v === 'present').length}
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
                    Justificados: {Object.values(attendanceRecords).filter((v) => v === 'justified').length}
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
                    Faltas: {Object.values(attendanceRecords).filter((v) => v === 'absent').length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMarkAllAttendance('present')}
                    className="px-3 py-1.5 rounded-lg bg-[#F1F3F5] hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 text-xs font-bold transition"
                  >
                    Marcar todos Presentes
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {sortedPlayers.map((player) => {
                  const currentStatus = attendanceRecords[player.id] || 'present';
                  const pStats = playerAttendanceStats[player.id] || { present: 0, total: 0, pct: 100 };
                  return (
                    <div
                      key={player.id}
                      className="p-3.5 sm:p-4 bg-white hover:bg-[#F1F3F5]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#7A1C24] text-[#F1F3F5] font-black text-sm flex items-center justify-center shrink-0">
                          {player.number}
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 text-sm">{player.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {player.position} • Asistencia temporada:{' '}
                            <span className={`font-bold ${pStats.pct >= 80 ? 'text-emerald-600' : pStats.pct >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                              {pStats.total > 0 ? `${pStats.pct}% (${pStats.present}/${pStats.total})` : 'Sin registros'}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 sm:w-auto">
                        <button
                          type="button"
                          onClick={() => handleSetPlayerAttendanceStatus(player.id, 'present')}
                          className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                            currentStatus === 'present'
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Asiste</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSetPlayerAttendanceStatus(player.id, 'justified')}
                          className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                            currentStatus === 'justified'
                              ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50'
                          }`}
                        >
                          <Clock3 className="w-3.5 h-3.5" />
                          <span>Justif.</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSetPlayerAttendanceStatus(player.id, 'absent')}
                          className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                            currentStatus === 'absent'
                              ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50'
                          }`}
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Falta</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSaveAttendanceSession}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] font-bold text-sm shadow-sm transition"
                >
                  <Save className="w-4 h-4" />
                  Guardar Asistencia del Día
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Historial de Sesiones Guardadas</h3>
                  <p className="text-xs text-slate-500">Pulsa sobre cualquier día anterior para revisarlo o modificarlo.</p>
                </div>
                {sortedAttendanceSessions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportAttendanceExcel}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-xs font-extrabold shadow-sm transition shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    Exportar a Excel (.xls)
                  </button>
                )}
              </div>

              {sortedAttendanceSessions.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {sortedAttendanceSessions.map((session) => {
                    const recs = Object.values(session.records || {});
                    const presentCount = recs.filter((v) => v === 'present').length;
                    const justifiedCount = recs.filter((v) => v === 'justified').length;
                    const absentCount = recs.filter((v) => v === 'absent').length;

                    return (
                      <div
                        key={session.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div
                          onClick={() => {
                            setAttendanceDate(session.date);
                            setAttendanceType(session.type);
                          }}
                          className="cursor-pointer flex-1"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 text-sm">
                              {formatDateES(session.date)}
                            </span>
                            <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                              session.type === 'Partido'
                                ? 'bg-[#7A1C24]/15 text-[#7A1C24]'
                                : 'bg-[#F1F3F5] text-slate-700'
                            }`}>
                              {session.type}
                            </span>
                          </div>
                          {session.notes && (
                            <p className="text-xs text-slate-500 mt-0.5">{session.notes}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700">
                            {presentCount} Asisten
                          </span>
                          {justifiedCount > 0 && (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700">
                              {justifiedCount} Justif.
                            </span>
                          )}
                          {absentCount > 0 && (
                            <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700">
                              {absentCount} Faltas
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setAttendanceDate(session.date);
                              setAttendanceType(session.type);
                            }}
                            title="Editar este día"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#7A1C24] hover:bg-[#F1F3F5] transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAttendanceSession(session)}
                            title="Eliminar este registro"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 bg-[#F1F3F5] rounded-xl border border-dashed border-slate-300 text-sm text-slate-500">
                  Aún no hay ningún pase de lista guardado. Elige la fecha arriba y pulsa en <strong>Guardar Asistencia del Día</strong>.
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-10 bg-[#F1F3F5]/95 backdrop-blur-sm border-t border-slate-200 py-5 text-center text-xs text-slate-600">
        <p>{teamConfig.clubName || 'AD Lorquí'} — {teamConfig.teamName} • Portal Oficial de Gestión Deportiva ({teamConfig.season})</p>
      </footer>

      {showTeamSettingsModal && (
        <TeamSettingsModal
          config={teamConfig}
          onClose={() => setShowTeamSettingsModal(false)}
          onSave={handleSaveTeamConfig}
        />
      )}

      {showNextMatchModal && (
        <NextMatchModal
          config={teamConfig}
          onClose={() => setShowNextMatchModal(false)}
          onSave={handleSaveTeamConfig}
        />
      )}

      {showMatchModal && (
        <MatchFormModal
          match={editingMatch}
          teamName={teamConfig.teamName}
          onClose={() => {
            setShowMatchModal(false);
            setEditingMatch(null);
          }}
          onSave={handleSaveMatch}
        />
      )}

      {showTeamStandingModal && (
        <StandingTeamModal
          team={editingStandingTeam}
          onClose={() => {
            setShowTeamStandingModal(false);
            setEditingStandingTeam(null);
          }}
          onSave={handleSaveStandingTeam}
        />
      )}

      {showPlayerModal && (
        <PlayerFormModal
          player={editingPlayer}
          onClose={() => {
            setShowPlayerModal(false);
            setEditingPlayer(null);
          }}
          onSave={handleSavePlayer}
        />
      )}

      {showPhotoModal && (
        <PhotoUploadModal
          photo={editingPhoto}
          onClose={() => {
            setShowPhotoModal(false);
            setEditingPhoto(null);
          }}
          onSave={handleSavePhoto}
        />
      )}

      {showRivalResultModal && (
        <RivalResultModal
          item={editingRivalResult}
          defaultRound={defaultRivalRound}
          defaultDate={defaultRivalDate}
          standings={standings}
          onClose={() => {
            setShowRivalResultModal(false);
            setEditingRivalResult(null);
          }}
          onSave={handleSaveRivalResult}
        />
      )}

      {showCoachPinModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F1F3F5] rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#7A1C24] text-[#F1F3F5] flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">Acceso Entrenador</h3>
              </div>
              <button
                onClick={() => setShowCoachPinModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Introduce tu clave de entrenador para desbloquear la edición de resultados, clasificación, fotos y plantilla.
            </p>
            <form onSubmit={handleVerifyCoachPin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Contraseña / PIN
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="Introduce la clave"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (pinError) setPinError('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#7A1C24] focus:border-[#7A1C24] outline-none text-sm"
                />
                {pinError && (
                  <p className="text-xs font-semibold text-rose-600 mt-1.5">{pinError}</p>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCoachPinModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-sm font-bold shadow-sm"
                >
                  Desbloquear
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl"
          >
            <div className="relative bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={lightboxPhoto.imageUrl}
                alt={lightboxPhoto.title}
                className="max-h-[75vh] w-auto object-contain"
              />
              <button
                onClick={() => setLightboxPhoto(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-5 flex items-center justify-between text-[#F1F3F5]">
              <div>
                <span className="text-xs font-bold uppercase text-[#E2E6EA]">{lightboxPhoto.category}</span>
                <h3 className="text-lg font-bold">{lightboxPhoto.title}</h3>
                <p className="text-xs text-slate-400">{formatDateES(lightboxPhoto.date)}</p>
              </div>
              {coachMode && (
                <button
                  onClick={() => handleDeletePhoto(lightboxPhoto)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white text-xs font-bold transition"
                >
                  <Trash2 className="w-4 h-4" />
                  Eliminar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 8. COMPONENTES DE FORMULARIOS MODALES Y PANELES
// ==========================================

function MatchStatsPanel({
  teamName,
  players,
  matches,
  nextMatchConfig,
  matchStatsList,
  onSaveMatchStats,
  onDeleteMatchStats
}) {
  const handleDeleteMatchStatsDoc = (docId, label) => {
    if (typeof onDeleteMatchStats === "function") {
      onDeleteMatchStats(docId, label);
    }
  };

  const sortedDocs = useMemo(
    () => [...matchStatsList].sort((a, b) => (b.date || "").localeCompare(a.date || "")),
    [matchStatsList]
  );

const buildInitialPlayerStats = (sourceStats = [], isNewMatch = false) => {
    if (isNewMatch || !sourceStats || sourceStats.length === 0) {
      return players.map((p) => ({
        id: p.id,
        number: p.number,
        name: p.name,
        position: p.position || "Jugador",
        secondsPlayed: 0,
        goals: 0,
        assists: 0,
        saves: 0,
        shotsTaken: 0,
        shotsOnTarget: 0,
        yellowCards: 0,
        redCards: 0,
        note: ""
      }));
    }

    const playersById = new Map(players.map((p) => [p.id, p]));
    return sourceStats.map((found) => {
      const basePlayer = playersById.get(found.id);
      return {
        id: found.id,
        number: basePlayer?.number ?? found.number,
        name: basePlayer?.name ?? found.name,
        position: basePlayer?.position ?? found.position ?? "Jugador",
        secondsPlayed: Number(found.secondsPlayed) || 0,
        goals: Number(found.goals) || 0,
        assists: Number(found.assists) || 0,
        saves: Number(found.saves) || 0,
        shotsTaken: Number(found.shotsTaken) || 0,
        shotsOnTarget: Number(found.shotsOnTarget) || 0,
        yellowCards: Number(found.yellowCards) || 0,
        redCards: Number(found.redCards) || 0,
        note: found.note || ""
      };
    });
  };
  const [selectedDocId, setSelectedDocId] = useState(sortedDocs[0]?.id || "new");
  const [round, setRound] = useState(sortedDocs[0]?.round || nextMatchConfig?.round || "Jornada 1");
  const [date, setDate] = useState(sortedDocs[0]?.date || nextMatchConfig?.date || "");
  const [time, setTime] = useState(sortedDocs[0]?.time || nextMatchConfig?.time || "");
  const [opponent, setOpponent] = useState(sortedDocs[0]?.opponent || nextMatchConfig?.opponent || "");
  const [isHome, setIsHome] = useState(sortedDocs[0]?.isHome ?? (nextMatchConfig?.isHome ?? true));
  const [gf, setGf] = useState(sortedDocs[0]?.gf ?? 0);
  const [gc, setGc] = useState(sortedDocs[0]?.gc ?? 0);
  const [rows, setRows] = useState(() => buildInitialPlayerStats(sortedDocs[0]?.playerStats));
  const [activePlayerId, setActivePlayerId] = useState(null);
  const [viewMode, setViewMode] = useState("partido");

  const handleSelectStatsDoc = (nextId) => {
    setSelectedDocId(nextId);
    if (nextId === "new") {
      handleStartNewMatchStats();
      return;
    }
    const target = sortedDocs.find((d) => d.id === nextId);
    if (target) {
      setRound(target.round || "Jornada");
      setDate(target.date || "");
      setTime(target.time || "");
      setOpponent(target.opponent || "");
      setIsHome(Boolean(target.isHome));
      setGf(Number(target.gf) || 0);
      setGc(Number(target.gc) || 0);
      setRows(buildInitialPlayerStats(target.playerStats));
    }
  };

  useEffect(() => {
    if (selectedDocId === "new") return;
    const target = sortedDocs.find((d) => d.id === selectedDocId);
    if (target) {
      setRound(target.round || "Jornada");
      setDate(target.date || "");
      setTime(target.time || "");
      setOpponent(target.opponent || "");
      setIsHome(Boolean(target.isHome));
      setGf(Number(target.gf) || 0);
      setGc(Number(target.gc) || 0);
      setRows(buildInitialPlayerStats(target.playerStats));
    } else if (sortedDocs.length > 0) {
      const first = sortedDocs[0];
      setSelectedDocId(first.id);
      setRound(first.round || "Jornada");
      setDate(first.date || "");
      setTime(first.time || "");
      setOpponent(first.opponent || "");
      setIsHome(Boolean(first.isHome));
      setGf(Number(first.gf) || 0);
      setGc(Number(first.gc) || 0);
      setRows(buildInitialPlayerStats(first.playerStats));
    } else {
      setSelectedDocId("new");
      setRows(buildInitialPlayerStats([]));
    }
  }, [sortedDocs, players]);

  const handleStartNewMatchStats = () => {
    const nextPending = matches.find((m) => m.status !== "played" && (m.opponent || "").toUpperCase() !== "DESCANSA");
    const useNextConfig =
      nextMatchConfig &&
      (!nextPending ||
        (nextMatchConfig.round || "").trim().toLowerCase() === (nextPending.round || "").trim().toLowerCase());

    setSelectedDocId("new");
    setRound((useNextConfig && nextMatchConfig.round) || nextPending?.round || "Jornada");
    setDate((useNextConfig && nextMatchConfig.date) || nextPending?.date || "");
    setTime((nextPending?.time) || (useNextConfig && nextMatchConfig.time) || "");
    setOpponent((useNextConfig && nextMatchConfig.opponent) || nextPending?.opponent || "");
    setIsHome(useNextConfig ? Boolean(nextMatchConfig.isHome) : (nextPending ? Boolean(nextPending.isHome) : true));
    setGf(0);
    setGc(0);
    setRows(buildInitialPlayerStats([]));
    setActivePlayerId(null);
  };

  const updatePlayerMetric = (playerId, field, delta) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === playerId ? { ...r, [field]: Math.max(0, (Number(r[field]) || 0) + delta) } : r
      )
    );
  };

  const updatePlayerNote = (playerId, noteText) => {
    setRows((prev) => prev.map((r) => (r.id === playerId ? { ...r, note: noteText } : r)));
  };

  const handlePersist = async (e) => {
    e.preventDefault();
    const existingDoc = sortedDocs.find((d) => d.id === selectedDocId);
    const payload = {
      round: round.trim() || "Jornada",
      date,
      time: time || "",
      opponent: opponent.trim() || "Rival",
      isHome,
      gf: Number(gf) || 0,
      gc: Number(gc) || 0,
      teamStats: existingDoc?.teamStats || {
        cornersConceded: 0,
        cornersWon: 0,
        shotsConceded: 0,
        shotsOnTargetConceded: 0,
        abpConceded: 0,
        abpWon: 0
      },
      playerStats: rows
    };
    await onSaveMatchStats(payload, selectedDocId === "new" ? null : selectedDocId);
  };

  const activePlayer = useMemo(
    () => rows.find((r) => r.id === activePlayerId) || null,
    [rows, activePlayerId]
  );

  const selectedMatchDoc = useMemo(
    () => sortedDocs.find((d) => d.id === selectedDocId) || null,
    [sortedDocs, selectedDocId]
  );

  const selectedTeamStats = useMemo(
    () =>
      selectedMatchDoc?.teamStats || {
        cornersConceded: 0,
        cornersWon: 0,
        shotsConceded: 0,
        shotsOnTargetConceded: 0,
        abpConceded: 0,
        abpWon: 0
      },
    [selectedMatchDoc]
  );

  const seasonTotals = useMemo(() => {
    const map = new Map();
    players.forEach((p) => {
      map.set(p.id, {
        id: p.id,
        number: p.number,
        name: p.name,
        goals: 0,
        assists: 0,
        saves: 0,
        shotsTaken: 0,
        shotsOnTarget: 0,
        yellowCards: 0,
        redCards: 0,
        secondsPlayed: 0,
        notes: []
      });
    });

    sortedDocs.forEach((docItem) => {
      (docItem.playerStats || []).forEach((ps) => {
        const current = map.get(ps.id) || {
          id: ps.id,
          number: ps.number,
          name: ps.name,
          goals: 0,
          assists: 0,
          saves: 0,
          shotsTaken: 0,
          shotsOnTarget: 0,
          secondsPlayed: 0,
          yellowCards: 0,
          redCards: 0,
          notes: []
        };
        current.goals += Number(ps.goals) || 0;
        current.assists += Number(ps.assists) || 0;
        current.saves += Number(ps.saves) || 0;
        current.shotsTaken += Number(ps.shotsTaken) || 0;
        current.shotsOnTarget += Number(ps.shotsOnTarget) || 0;
        current.secondsPlayed += Number(ps.secondsPlayed) || 0;
        current.yellowCards += Number(ps.yellowCards) || 0;
        current.redCards += Number(ps.redCards) || 0;
        if (ps.note && ps.note.trim()) {
          current.notes.push(`${docItem.round || "Partido"}: ${ps.note.trim()}`);
        }
        map.set(ps.id, current);
      });
    });

    return [...map.values()].sort((a, b) => (Number(a.number) || 0) - (Number(b.number) || 0));
  }, [players, sortedDocs]);

  const seasonTeamTotals = useMemo(() => {
    return sortedDocs.reduce(
      (acc, d) => {
        const ts = d.teamStats || {};
        acc.cornersConceded += Number(ts.cornersConceded) || 0;
        acc.cornersWon += Number(ts.cornersWon) || 0;
        acc.shotsConceded += Number(ts.shotsConceded) || 0;
        acc.shotsOnTargetConceded += Number(ts.shotsOnTargetConceded) || 0;
        acc.abpConceded += Number(ts.abpConceded) || 0;
        acc.abpWon += Number(ts.abpWon) || 0;
        return acc;
      },
      {
        cornersConceded: 0,
        cornersWon: 0,
        shotsConceded: 0,
        shotsOnTargetConceded: 0,
        abpConceded: 0,
        abpWon: 0
      }
    );
  }, [sortedDocs]);

  const STAT_FIELDS = [
    { key: "goals", label: "Goles", badge: "⚽" },
    { key: "assists", label: "Asistencias", badge: "👟" },
    { key: "saves", label: "Paradas", badge: "🧤" },
    { key: "shotsTaken", label: "Disp. realizado", badge: "🎯" },
    { key: "shotsOnTarget", label: "Disp. a puerta", badge: "🥅" },
    { key: "secondsPlayed", label: "Tiempo jugado", badge: "⏱️" },
    { key: "yellowCards", label: "T. Amarilla", badge: "🟨" },
    { key: "redCards", label: "T. Roja", badge: "🟥" }
  ];

  const handleExportStatsExcel = () => {
    const escapeHtml = (str) =>
      String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const formatTime = (sec) => {
      const totalSec = Math.max(0, Number(sec) || 0);
      const mins = Math.floor(totalSec / 60);
      const remSec = totalSec % 60;
      return `${mins}m ${String(remSec).padStart(2, "0")}s`;
    };

    const matchTitle = `${round || "Jornada"} vs ${opponent || "Rival"} (${gf}-${gc})${
      date ? ` - ${formatDateES(date)}` : ""
    }`;

    const matchRowsHtml = rows
      .map(
        (p) => `
        <tr>
          <td style="text-align:center;font-weight:bold;border:1px solid #cbd5e1;padding:6px;">${escapeHtml(p.number)}</td>
          <td style="font-weight:bold;border:1px solid #cbd5e1;padding:6px;">${escapeHtml(p.name)}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(p.goals) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(p.assists) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(p.saves) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(p.shotsTaken) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(p.shotsOnTarget) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(p.yellowCards) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(p.redCards) || 0}</td>
          <td style="text-align:center;font-weight:bold;border:1px solid #cbd5e1;padding:6px;">${formatTime(p.secondsPlayed)}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(p.secondsPlayed) || 0}</td>
          <td style="border:1px solid #cbd5e1;padding:6px;">${escapeHtml(p.note || "")}</td>
        </tr>
      `
      )
      .join("");

    const seasonRowsHtml = seasonTotals
      .map(
        (t) => `
        <tr>
          <td style="text-align:center;font-weight:bold;border:1px solid #cbd5e1;padding:6px;">${escapeHtml(t.number)}</td>
          <td style="font-weight:bold;border:1px solid #cbd5e1;padding:6px;">${escapeHtml(t.name)}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(t.goals) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(t.assists) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(t.saves) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(t.shotsTaken) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(t.shotsOnTarget) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(t.yellowCards) || 0}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(t.redCards) || 0}</td>
          <td style="text-align:center;font-weight:bold;border:1px solid #cbd5e1;padding:6px;">${formatTime(t.secondsPlayed)}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;padding:6px;">${Number(t.secondsPlayed) || 0}</td>
          <td style="border:1px solid #cbd5e1;padding:6px;">${escapeHtml(t.notes.join(" | "))}</td>
        </tr>
      `
      )
      .join("");

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>
        <table>
          <tr>
            <td colspan="12" style="font-size:15px;font-weight:bold;background:#7A1C24;color:#F1F3F5;padding:10px;">
              ESTADISTICAS PARTIDO (${escapeHtml(matchTitle)}) — ${escapeHtml(teamName)}
            </td>
          </tr>
          <tr>
            <td colspan="12" style="font-size:12px;font-weight:bold;background:#F1F3F5;color:#0f172a;padding:8px;border:1px solid #cbd5e1;">
              Equipo: Córner recibido: ${selectedTeamStats.cornersConceded || 0} | Córner realizado: ${selectedTeamStats.cornersWon || 0} | Disparo recibido: ${selectedTeamStats.shotsConceded || 0} | Disparo a puerta recibido: ${selectedTeamStats.shotsOnTargetConceded || 0} | ABP recibidas: ${selectedTeamStats.abpConceded || 0} | ABP realizadas: ${selectedTeamStats.abpWon || 0}
            </td>
          </tr>
          <tr>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Dorsal</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Jugador</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Goles</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Asistencias</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Paradas</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Disp. realizados</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Disp. a puerta</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">T. Amarilla</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">T. Roja</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Tiempo jugado</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Segundos</th>
            <th style="background:#561218;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Notas</th>
          </tr>
          ${matchRowsHtml}
          <tr><td colspan="12" style="padding:8px;"></td></tr>
          <tr>
            <td colspan="12" style="font-size:15px;font-weight:bold;background:#561218;color:#F1F3F5;padding:10px;">
              ACUMULADO DE TEMPORADA (${sortedDocs.length} partidos) — ${escapeHtml(teamName)}
            </td>
          </tr>
          <tr>
            <td colspan="12" style="font-size:12px;font-weight:bold;background:#F1F3F5;color:#0f172a;padding:8px;border:1px solid #cbd5e1;">
              Acumulado Equipo: Córner recibido: ${seasonTeamTotals.cornersConceded} | Córner realizado: ${seasonTeamTotals.cornersWon} | Disparo recibido: ${seasonTeamTotals.shotsConceded} | Disparo a puerta recibido: ${seasonTeamTotals.shotsOnTargetConceded} | ABP recibidas: ${seasonTeamTotals.abpConceded} | ABP realizadas: ${seasonTeamTotals.abpWon}
            </td>
          </tr>
          <tr>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Dorsal</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Jugador</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Goles</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Asistencias</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Paradas</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Disp. realizados</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Disp. a puerta</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">T. Amarilla</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">T. Roja</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Tiempo jugado</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Segundos</th>
            <th style="background:#7A1C24;color:#F1F3F5;padding:8px;border:1px solid #cbd5e1;">Notas</th>
          </tr>
          ${seasonRowsHtml}
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(["\ufeff", excelHtml], {
      type: "application/vnd.ms-excel;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const todayStr = new Date().toISOString().split("T")[0];
    link.href = url;
    link.setAttribute("download", `Estadisticas_AD_Lorqui_${todayStr}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#7A1C24] text-[#F1F3F5] p-6 rounded-2xl shadow-lg border border-[#F1F3F5]/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#561218] text-[#F1F3F5] text-xs font-bold uppercase tracking-wider mb-2">
            <Lock className="w-3.5 h-3.5" />
            Apartado Privado Entrenador • Guardado en Firebase
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold">Estadísticas y Notas de Partido</h2>
          <p className="text-xs sm:text-sm text-[#E2E6EA] mt-0.5">
            Toca a cualquier jugador para ajustar estadísticas o añadir notas (ej. perfil corporal / colocación).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportStatsExcel}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F1F3F5] hover:bg-white text-[#7A1C24] text-xs font-extrabold transition"
          >
            <Download className="w-4 h-4" />
            Exportar a Excel (.xls)
          </button>
          <button
            type="button"
            onClick={() => setViewMode(viewMode === "partido" ? "acumulado" : "partido")}
            className="px-4 py-2.5 rounded-xl bg-[#561218] hover:bg-slate-950 text-[#F1F3F5] text-xs font-extrabold transition"
          >
            {viewMode === "partido" ? "Ver Acumulado Temporada" : "Editar por Partido"}
          </button>
          <button
            type="button"
            onClick={handleStartNewMatchStats}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F1F3F5] hover:bg-white text-[#7A1C24] text-xs font-extrabold transition"
          >
            <Plus className="w-4 h-4" />
            Nuevo Partido
          </button>
        </div>
      </div>

      {viewMode === "partido" ? (
        <form onSubmit={handlePersist} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Partido guardado ({sortedDocs.length})
              </label>
              <select
                value={selectedDocId}
                onChange={(e) => handleSelectStatsDoc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-white outline-none focus:ring-2 focus:ring-[#7A1C24]"
              >
                <option value="new">+ Nuevo registro de partido</option>
                {sortedDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.round} • {d.opponent} ({d.gf}-{d.gc}) • {formatDateES(d.date)}{d.time ? ` ${d.time}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedDocId !== "new" && (
              <button
                type="button"
                onClick={() =>
                  handleDeleteMatchStatsDoc(selectedDocId, `${round} vs ${opponent || "Rival"}`)
                }
                className="self-start sm:self-end inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition"
              >
                <Trash2 className="w-4 h-4" />
                Borrar Partido
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Jornada</label>
              <input
                type="text"
                value={round}
                onChange={(e) => setRound(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Fecha</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Hora</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Rival</label>
              <input
                type="text"
                placeholder="Nombre del equipo rival"
                value={opponent}
                onChange={(e) => setOpponent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-sm">
            <div>
              <label className="block text-xs font-bold uppercase text-[#7A1C24] mb-1">Goles {teamName}</label>
              <input
                type="number"
                min="0"
                value={gf}
                onChange={(e) => setGf(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-center font-black text-base"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Goles Rival</label>
              <input
                type="number"
                min="0"
                value={gc}
                onChange={(e) => setGc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-center font-black text-base"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Campo</label>
              <select
                value={isHome ? "home" : "away"}
                onChange={(e) => setIsHome(e.target.value === "home")}
                className="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white h-[42px]"
              >
                <option value="home">Local</option>
                <option value="away">Visitante</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 bg-[#F1F3F5] p-3 rounded-2xl border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">Córner rec.</span>
              <strong className="text-sm font-black text-slate-900">
                {selectedTeamStats.cornersConceded ?? 0}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">Córner real.</span>
              <strong className="text-sm font-black text-slate-900">
                {selectedTeamStats.cornersWon ?? 0}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">Disp. rec.</span>
              <strong className="text-sm font-black text-slate-900">
                {selectedTeamStats.shotsConceded ?? 0}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">Disp. puerta rec.</span>
              <strong className="text-sm font-black text-slate-900">
                {selectedTeamStats.shotsOnTargetConceded ?? 0}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">ABP rec.</span>
              <strong className="text-sm font-black text-slate-900">
                {selectedTeamStats.abpConceded ?? 0}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">ABP real.</span>
              <strong className="text-sm font-black text-slate-900">
                {selectedTeamStats.abpWon ?? 0}
              </strong>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase text-slate-500">
              Jugadores ({rows.length}) — Toca un jugador para editar contadores o nota
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {rows.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePlayerId(p.id)}
                  className="text-left p-3.5 rounded-2xl border border-slate-200 hover:border-[#7A1C24] bg-[#F1F3F5]/60 hover:bg-[#F1F3F5] transition space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#7A1C24] text-[#F1F3F5] font-black text-xs flex items-center justify-center shrink-0">
                        #{p.number}
                      </span>
                      <span className="font-extrabold text-slate-900 text-sm truncate">{p.name}</span>
                    </div>
                    <span className="text-[11px] font-bold text-[#7A1C24] bg-white border border-slate-200 px-2 py-0.5 rounded-lg shrink-0">
                      Editar / Nota
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                      ⚽ {p.goals}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                      👟 {p.assists}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                      🧤 {p.saves}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-indigo-700">
                      🎯 {p.shotsTaken}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-teal-700">
                      🥅 {p.shotsOnTarget}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-amber-700">
                      🟨 {p.yellowCards}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-rose-700">
                      🟥 {p.redCards}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-emerald-700">
                      ⏱️ {Math.floor((p.secondsPlayed || 0) / 60)}m {String((p.secondsPlayed || 0) % 60).padStart(2, '0')}s
                    </span>
                  </div>
                  {p.note && (
                    <p className="text-xs text-amber-900 bg-amber-100/80 border border-amber-200 px-2.5 py-1.5 rounded-xl">
                      📝 <strong>Nota:</strong> {p.note}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] font-extrabold text-sm shadow-sm transition"
            >
              <Save className="w-4 h-4" />
              Guardar Estadísticas y Notas en Firebase
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">
            Acumulado de Temporada ({sortedDocs.length} {sortedDocs.length === 1 ? "partido" : "partidos"})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 bg-[#F1F3F5] p-3 rounded-2xl border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">Córner rec.</span>
              <strong className="text-sm font-black text-slate-900">{seasonTeamTotals.cornersConceded}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">Córner real.</span>
              <strong className="text-sm font-black text-slate-900">{seasonTeamTotals.cornersWon}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">Disp. rec.</span>
              <strong className="text-sm font-black text-slate-900">{seasonTeamTotals.shotsConceded}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">Disp. puerta rec.</span>
              <strong className="text-sm font-black text-slate-900">{seasonTeamTotals.shotsOnTargetConceded}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">ABP rec.</span>
              <strong className="text-sm font-black text-slate-900">{seasonTeamTotals.abpConceded}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block">ABP real.</span>
              <strong className="text-sm font-black text-slate-900">{seasonTeamTotals.abpWon}</strong>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#7A1C24] text-[#F1F3F5] text-xs uppercase">
                  <th className="py-3 px-3">Jugador</th>
                  <th className="py-3 px-2 text-center">⚽</th>
                  <th className="py-3 px-2 text-center">👟</th>
                  <th className="py-3 px-2 text-center">🧤</th>
                  <th className="py-3 px-2 text-center">🎯Disp.</th>
                  <th className="py-3 px-2 text-center">🥅Puerta</th>
                  <th className="py-3 px-2 text-center">🟨</th>
                  <th className="py-3 px-2 text-center">🟥</th>
                  <th className="py-3 px-2 text-center">⏱️</th>
                  <th className="py-3 px-3">Notas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {seasonTotals.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F1F3F5]/60">
                    <td className="py-3 px-3 font-extrabold text-slate-900 whitespace-nowrap">
                      #{t.number} {t.name}
                    </td>
                    <td className="py-3 px-2 text-center font-bold">{t.goals}</td>
                    <td className="py-3 px-2 text-center font-bold">{t.assists}</td>
                    <td className="py-3 px-2 text-center font-bold">{t.saves}</td>
                    <td className="py-3 px-2 text-center font-bold text-indigo-700">{t.shotsTaken}</td>
                    <td className="py-3 px-2 text-center font-bold text-teal-700">{t.shotsOnTarget}</td>
                    <td className="py-3 px-2 text-center font-bold text-amber-700">{t.yellowCards}</td>
                    <td className="py-3 px-2 text-center font-bold text-rose-700">{t.redCards}</td>
                    <td className="py-3 px-2 text-center font-bold text-emerald-700 whitespace-nowrap">
                      {Math.floor((t.secondsPlayed || 0) / 60)}m {String((t.secondsPlayed || 0) % 60).padStart(2, "0")}s
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">
                      {t.notes.length > 0 ? t.notes.join(" • ") : <span className="text-slate-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activePlayer && (
        <div
          onClick={() => setActivePlayerId(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#F1F3F5] rounded-3xl p-5 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl bg-[#7A1C24] text-[#F1F3F5] font-black text-base flex items-center justify-center">
                  #{activePlayer.number}
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{activePlayer.name}</h3>
                  <p className="text-xs text-slate-500">{activePlayer.position}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePlayerId(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-200/70"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {STAT_FIELDS.map((sf) => (
                <div
                  key={sf.key}
                  className="bg-white border border-slate-200 rounded-2xl p-2.5 flex flex-col items-center"
                >
                  <span className="text-xs font-bold text-slate-600">
                    {sf.badge} {sf.label}
                  </span>
                  <div className="flex items-center gap-3 mt-1.5">
                    <button
                      type="button"
                      onClick={() => updatePlayerMetric(activePlayer.id, sf.key, -1)}
                      className="w-7 h-7 rounded-lg bg-[#F1F3F5] border border-slate-300 font-black text-slate-700 hover:bg-slate-200"
                    >
                      -
                    </button>
                    <span className="text-lg font-black text-slate-900 w-6 text-center">
                      {activePlayer[sf.key] || 0}
                    </span>
                    <button
                      type="button"
                      onClick={() => updatePlayerMetric(activePlayer.id, sf.key, 1)}
                      className="w-7 h-7 rounded-lg bg-[#7A1C24] font-black text-[#F1F3F5] hover:bg-[#93222C]"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold uppercase text-slate-600">
                Nota del jugador (Ej: perfil corporal / colocación)
              </label>
              <textarea
                rows={3}
                placeholder="Ej: Mala colocación en defensa o buen desmarque al espacio..."
                value={activePlayer.note || ""}
                onChange={(e) => updatePlayerNote(activePlayer.id, e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-[#7A1C24] outline-none resize-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setActivePlayerId(null)}
              className="w-full py-3 rounded-2xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] font-extrabold text-sm transition"
            >
              Listo (No olvides pulsar "Guardar Estadísticas y Notas")
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TeamSettingsModal({ config, onClose, onSave }) {
  const [clubName, setClubName] = useState(config.clubName || 'AD Lorquí');
  const [teamName, setTeamName] = useState(config.teamName || 'AD LORQUÍ');
  const [category, setCategory] = useState(config.category || 'Preferente Fútbol 11, Grupo Único');
  const [season, setSeason] = useState(config.season || 'Temporada 2026-2027');
  const [customLogoUrl, setCustomLogoUrl] = useState(config.customLogoUrl || '/escudo.png');
  const [backgroundImageUrl, setBackgroundImageUrl] = useState(config.backgroundImageUrl || '');
  const [familyPin, setFamilyPin] = useState(config.familyPin || 'Lorqui_2026');
  const [coachPin, setCoachPin] = useState(config.coachPin || 'JESUS');

  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 256;
        const scale = Math.min(MAX_SIZE / img.width, MAX_SIZE / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setCustomLogoUrl(canvas.toDataURL('image/png'));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleBgFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1280;
        const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setBackgroundImageUrl(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...config,
      clubName,
      teamName,
      category,
      season,
      customLogoUrl,
      backgroundImageUrl,
      familyPin: familyPin.trim() || 'Lorqui_2026',
      coachPin: coachPin.trim() || 'JESUS'
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#F1F3F5] rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-slate-900">Configuración del Club y Equipo</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-4 p-3 rounded-xl bg-white border border-slate-200">
            <div className="w-16 h-16 rounded-xl bg-[#F1F3F5] p-1 border border-slate-200 flex items-center justify-center shrink-0">
              <ClubCrest customLogoUrl={customLogoUrl} className="w-14 h-14" />
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Escudo del Club</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoFileChange}
                className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#7A1C24]/15 file:text-[#7A1C24]"
              />
              {customLogoUrl && (
                <button
                  type="button"
                  onClick={() => setCustomLogoUrl('')}
                  className="mt-1 text-[11px] font-semibold text-rose-600 hover:underline"
                >
                  Restaurar escudo oficial por defecto
                </button>
              )}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
            <label className="block text-xs font-bold uppercase text-slate-500">
              Foto de Fondo de la Web (Opcional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleBgFileChange}
              className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#7A1C24]/15 file:text-[#7A1C24]"
            />
            {backgroundImageUrl && (
              <div className="flex items-center justify-between gap-3 pt-1">
                <img
                  src={backgroundImageUrl}
                  alt="Vista previa fondo"
                  className="h-12 w-20 object-cover rounded-lg border border-slate-300"
                />
                <button
                  type="button"
                  onClick={() => setBackgroundImageUrl('')}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Quitar foto de fondo
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Nombre del Club</label>
            <input
              type="text"
              required
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#7A1C24] outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Nombre del Equipo</label>
            <input
              type="text"
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#7A1C24] outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Categoría / Grupo</label>
            <input
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#7A1C24] outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Temporada</label>
            <input
              type="text"
              required
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#7A1C24] outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Clave de Acceso a la Web (Familias / Invitados)</label>
            <input
              type="text"
              required
              value={familyPin}
              onChange={(e) => setFamilyPin(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#7A1C24] outline-none text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Clave / PIN de Entrenador</label>
            <input
              type="text"
              required
              value={coachPin}
              onChange={(e) => setCoachPin(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#7A1C24] outline-none text-sm font-mono"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-sm font-semibold">
              Cancelar
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-sm font-bold flex items-center gap-1.5">
              <Save className="w-4 h-4" /> Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NextMatchModal({ config, onClose, onSave }) {
  const nm = config.nextMatch || {};
  const [round, setRound] = useState(nm.round || 'Jornada 1');
  const [opponent, setOpponent] = useState(nm.opponent || '');
  const [date, setDate] = useState(nm.date || '');
  const [time, setTime] = useState(nm.time || '11:00');
  const [venue, setVenue] = useState(nm.venue || '');
  const [mapsUrl, setMapsUrl] = useState(nm.mapsUrl || '');
  const [isHome, setIsHome] = useState(nm.isHome ?? false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...config,
      nextMatch: { round, opponent, date, time, venue, mapsUrl, isHome }
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#F1F3F5] rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-slate-900">Editar Próximo Partido</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Jornada</label>
              <input
                type="text"
                required
                value={round}
                onChange={(e) => setRound(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Condición</label>
              <select
                value={isHome ? 'home' : 'away'}
                onChange={(e) => setIsHome(e.target.value === 'home')}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="home">Jugamos en Casa (Local)</option>
                <option value="away">Jugamos Fuera (Visitante)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Equipo Rival</label>
            <input
              type="text"
              required
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Fecha</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Hora</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Campo / Estadio</label>
            <input
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Enlace directo Google Maps (Opcional)
            </label>
            <input
              type="url"
              placeholder="Si lo dejas vacío, buscará el campo automáticamente"
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-sm font-semibold">
              Cancelar
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-sm font-bold">
              Guardar Próximo Partido
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MatchFormModal({ match, teamName, onClose, onSave }) {
  const [round, setRound] = useState(match?.round || '');
  const [opponent, setOpponent] = useState(match?.opponent || '');
  const [date, setDate] = useState(match?.date || '');
  const [time, setTime] = useState(match?.time || '');
  const [venue, setVenue] = useState(match?.venue || '');
  const [isHome, setIsHome] = useState(match?.isHome ?? true);
  const [status, setStatus] = useState(match?.status || 'played');
  const [gf, setGf] = useState(match?.gf ?? 0);
  const [gc, setGc] = useState(match?.gc ?? 0);
  const [scorers, setScorers] = useState(match?.scorers || '');
  const [bgImageUrl, setBgImageUrl] = useState(match?.bgImageUrl || '');
  const [syncStandings, setSyncStandings] = useState(true);

  const handleMatchBgChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 900;
        const scaleSize = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
        canvas.width = img.width * scaleSize;
        canvas.height = img.height * scaleSize;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setBgImageUrl(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(
      {
        round: round.trim() || 'Jornada',
        opponent,
        date,
        time: time || '',
        venue: venue.trim(),
        isHome,
        status,
        gf: Number(gf),
        gc: Number(gc),
        scorers,
        bgImageUrl
      },
      status === 'played' && syncStandings
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#F1F3F5] rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            {match ? 'Editar Partido / Resultado' : 'Subir Nuevo Resultado'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Jornada / Torneo</label>
              <input
                type="text"
                required
                placeholder="Ej: Jornada 1"
                value={round}
                onChange={(e) => setRound(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Fecha</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Hora</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Condición</label>
              <select
                value={isHome ? 'home' : 'away'}
                onChange={(e) => setIsHome(e.target.value === 'home')}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="home">Local ({teamName})</option>
                <option value="away">Visitante ({teamName})</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Estado</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="played">Finalizado (Con Resultado)</option>
                <option value="scheduled">Pendiente / Programado</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Equipo Rival</label>
            <input
              type="text"
              required
              placeholder="Nombre del equipo rival"
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Campo</label>
            <input
              type="text"
              placeholder="Nombre del campo"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>

          {status === 'played' && (
            <>
              <div className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#7A1C24] mb-1">
                    Goles {teamName}
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={gf}
                    onChange={(e) => setGf(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-lg font-black text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Goles Rival
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={gc}
                    onChange={(e) => setGc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-lg font-black text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Goleadores y Notas del Partido
                </label>
                <input
                  type="text"
                  placeholder="Ej: Kike (2), Villa (1)"
                  value={scorers}
                  onChange={(e) => setScorers(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Foto de Fondo del Resultado (Opcional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleMatchBgChange}
                  className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#7A1C24]/15 file:text-[#7A1C24]"
                />
                {bgImageUrl && (
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <img
                      src={bgImageUrl}
                      alt="Vista previa fondo resultado"
                      className="h-12 w-20 object-cover rounded-lg border border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => setBgImageUrl('')}
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Quitar foto de fondo
                    </button>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncStandings}
                  onChange={(e) => setSyncStandings(e.target.checked)}
                  className="w-4 h-4 text-[#7A1C24] rounded focus:ring-[#7A1C24]"
                />
                <span className="text-xs font-semibold text-slate-800">
                  Sumar automáticamente estos puntos y goles a {teamName} en la Clasificación
                </span>
              </label>
            </>
          )}

          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-sm font-semibold">
              Cancelar
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-sm font-bold">
              Guardar Partido
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function StandingTeamModal({ team, onClose, onSave }) {
  const [name, setName] = useState(team?.name || '');
  const [logoUrl, setLogoUrl] = useState(team?.logoUrl || '');
  const [pj, setPj] = useState(team?.pj ?? 0);
  const [g, setG] = useState(team?.g ?? 0);
  const [e, setE] = useState(team?.e ?? 0);
  const [p, setP] = useState(team?.p ?? 0);
  const [gf, setGf] = useState(team?.gf ?? 0);
  const [gc, setGc] = useState(team?.gc ?? 0);

  const handleTeamLogoChange = (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 160;
        const scale = Math.min(MAX_SIZE / img.width, MAX_SIZE / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setLogoUrl(canvas.toDataURL('image/png'));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    onSave({
      name,
      logoUrl,
      pj: Number(pj),
      g: Number(g),
      e: Number(e),
      p: Number(p),
      gf: Number(gf),
      gc: Number(gc),
      isOwn: team?.isOwn || false
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#F1F3F5] rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            {team ? 'Editar Equipo en Clasificación' : 'Añadir Equipo Rival'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200">
            <div className="w-12 h-12 rounded-xl bg-[#F1F3F5] border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt="Escudo" className="w-full h-full object-contain" />
              ) : (
                <Shield className="w-6 h-6 text-[#7A1C24]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Escudo del Equipo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleTeamLogoChange}
                className="w-full text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#7A1C24]/15 file:text-[#7A1C24]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Nombre del Equipo</label>
            <input
              type="text"
              required
              value={name}
              onChange={(ev) => setName(ev.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="block text-xs font-bold text-center text-slate-500 mb-1">PJ</label>
              <input type="number" min="0" value={pj} onChange={(ev) => setPj(ev.target.value)} className="w-full px-2 py-2 rounded-xl border border-slate-300 bg-white text-center text-sm font-bold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-center text-emerald-700 mb-1">G</label>
              <input type="number" min="0" value={g} onChange={(ev) => setG(ev.target.value)} className="w-full px-2 py-2 rounded-xl border border-slate-300 bg-white text-center text-sm font-bold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-center text-amber-700 mb-1">E</label>
              <input type="number" min="0" value={e} onChange={(ev) => setE(ev.target.value)} className="w-full px-2 py-2 rounded-xl border border-slate-300 bg-white text-center text-sm font-bold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-center text-rose-700 mb-1">P</label>
              <input type="number" min="0" value={p} onChange={(ev) => setP(ev.target.value)} className="w-full px-2 py-2 rounded-xl border border-slate-300 bg-white text-center text-sm font-bold" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Goles a Favor (GF)</label>
              <input type="number" min="0" value={gf} onChange={(ev) => setGf(ev.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-center text-sm font-bold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Goles en Contra (GC)</label>
              <input type="number" min="0" value={gc} onChange={(ev) => setGc(ev.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-center text-sm font-bold" />
            </div>
          </div>

          <p className="text-xs text-slate-600 bg-white p-2.5 rounded-lg text-center border border-slate-200">
            Puntos calculados automáticamente: <strong className="text-slate-900">{Number(g) * 3 + Number(e)} pts</strong>
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-sm font-semibold">
              Cancelar
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-sm font-bold">
              Guardar Datos
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PlayerFormModal({ player, onClose, onSave }) {
  const [number, setNumber] = useState(player?.number ?? 1);
  const [name, setName] = useState(player?.name || '');
  const [position, setPosition] = useState(player?.position || 'Jugador');
  const [goals, setGoals] = useState(player?.goals ?? 0);
  const [assists, setAssists] = useState(player?.assists ?? 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      number: Number(number),
      name: name.trim(),
      position,
      goals: Number(goals),
      assists: Number(assists)
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#F1F3F5] rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            {player ? 'Editar Ficha de Jugador' : 'Nuevo Jugador en Plantilla'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Dorsal</label>
              <input
                type="number"
                min="1"
                max="99"
                required
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-center font-black text-base"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Nombre</label>
              <input
                type="text"
                required
                placeholder="Ej: Gabri"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Demarcación / Posición</label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="Jugador">Jugador</option>
              <option value="Portero">Portero</option>
              <option value="Defensa">Defensa</option>
              <option value="Centrocampista">Centrocampista</option>
              <option value="Delantero">Delantero</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Goles</label>
              <input
                type="number"
                min="0"
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-center font-bold text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Asistencias</label>
              <input
                type="number"
                min="0"
                value={assists}
                onChange={(e) => setAssists(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-center font-bold text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-sm font-semibold">
              Cancelar
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-sm font-bold">
              Guardar Jugador
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PhotoUploadModal({ photo, onClose, onSave }) {
  const [title, setTitle] = useState(photo?.title || '');
  const [date, setDate] = useState(photo?.date || new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState(photo?.category || 'Partido');
  const [imagePreview, setImagePreview] = useState(photo?.imageUrl || '');
  const [processing, setProcessing] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 900;
        const scaleSize = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
        canvas.width = img.width * scaleSize;
        canvas.height = img.height * scaleSize;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.78);
        setImagePreview(compressedDataUrl);
        setProcessing(false);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!imagePreview) return;
    onSave({
      title,
      date,
      category,
      imageUrl: imagePreview
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#F1F3F5] rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            {photo ? 'Cambiar Foto / Editar Publicación' : 'Subir Foto a la Galería'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Seleccionar Imagen desde Móvil o PC</label>
            <input
              type="file"
              accept="image/*"
              required={!photo}
              onChange={handleFileChange}
              className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#7A1C24]/15 file:text-[#7A1C24]"
            />
          </div>

          {processing && (
            <p className="text-xs text-[#7A1C24] font-semibold animate-pulse">Optimizando imagen...</p>
          )}

          {imagePreview && (
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-100">
              <img src={imagePreview} alt="Vista previa" className="w-full h-full object-cover" />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Título o Descripción</label>
            <input
              type="text"
              required
              placeholder="Ej: Celebración en el Municipal de Lorquí"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Partido">Partido</option>
                <option value="Torneo">Torneo</option>
                <option value="Entrenamiento">Entrenamiento</option>
                <option value="Equipo">Equipo</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Fecha</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-sm font-semibold">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!imagePreview || processing}
              className="px-5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] disabled:opacity-50 text-[#F1F3F5] text-sm font-bold"
            >
              {photo ? 'Guardar Cambios' : 'Publicar Foto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function RivalResultModal({ item, defaultRound, defaultDate, standings, onClose, onSave }) {
  const rivalTeams = standings.filter((t) => !t.isOwn).map((t) => t.name);
  const [round, setRound] = useState(item?.round || defaultRound || 'Jornada 1');
  const [date, setDate] = useState(item?.date || defaultDate || new Date().toISOString().split('T')[0]);
  const [home, setHome] = useState(item?.home || rivalTeams[0] || '');
  const [away, setAway] = useState(item?.away || rivalTeams[1] || '');
  const [scoreHome, setScoreHome] = useState(item?.scoreHome ?? 0);
  const [scoreAway, setScoreAway] = useState(item?.scoreAway ?? 0);
  const [isBye, setIsBye] = useState(Boolean(item?.isBye));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      round: round.trim(),
      date,
      home: isBye ? 'Descansa' : home,
      away,
      scoreHome: isBye ? null : Number(scoreHome),
      scoreAway: isBye ? null : Number(scoreAway),
      isBye
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#F1F3F5] rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            {item ? 'Editar Resultado de Rivales' : 'Añadir Resultado de Rivales'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Jornada</label>
              <input
                type="text"
                required
                placeholder="Ej: Jornada 1"
                value={round}
                onChange={(e) => setRound(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Fecha</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isBye}
              onChange={(e) => setIsBye(e.target.checked)}
              className="w-4 h-4 rounded text-[#7A1C24]"
            />
            <span>Equipo que descansa en esta jornada</span>
          </label>

          {!isBye && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Equipo Local</label>
              <select
                value={home}
                onChange={(e) => setHome(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {rivalTeams.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              {isBye ? 'Equipo que descansa' : 'Equipo Visitante'}
            </label>
            <select
              value={away}
              onChange={(e) => setAway(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {rivalTeams.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {!isBye && (
            <div className="grid grid-cols-2 gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-bold text-center text-slate-600 mb-1">Goles Local</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={scoreHome}
                  onChange={(e) => setScoreHome(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-center font-black text-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-center text-slate-600 mb-1">Goles Visitante</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={scoreAway}
                  onChange={(e) => setScoreAway(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-center font-black text-lg"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] text-sm font-bold"
            >
              Guardar Resultado
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
