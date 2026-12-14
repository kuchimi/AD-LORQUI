import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  ArrowLeftRight,
  Trash2,
  Copy,
  Check,
  Database,
  Plus,
  Trophy,
  X,
  Flame,
  StickyNote,
  ShieldAlert,
  Users,
  History
} from 'lucide-react';

const LIVE_BACKUP_KEY = 'ad_lorqui_live_match_backup_v4';
const LAST_CALLUP_KEY = 'ad_lorqui_last_callup_v1';
const PERIODS = ['1ª Parte', 'Descanso', '2ª Parte', 'Final'];
const STARTER_COUNT = 11;
const MAX_OFFICIAL_CALLUP = 18;
const HALF_DURATION_MIN = 45;

const PITCH_FORMATIONS = {
  '3-4-3': [
    { label: 'POR', top: '89%', left: '50%' },
    { label: 'DFC', top: '74%', left: '75%' },
    { label: 'DFC', top: '76%', left: '50%' },
    { label: 'DFC', top: '74%', left: '25%' },
    { label: 'MD', top: '49%', left: '84%' },
    { label: 'MC', top: '53%', left: '61%' },
    { label: 'MC', top: '53%', left: '39%' },
    { label: 'MI', top: '49%', left: '16%' },
    { label: 'ED', top: '24%', left: '80%' },
    { label: 'DC', top: '18%', left: '50%' },
    { label: 'EI', top: '24%', left: '20%' }
  ],
  '4-4-2': [
    { label: 'POR', top: '89%', left: '50%' },
    { label: 'LD', top: '71%', left: '84%' },
    { label: 'DFC', top: '75%', left: '62%' },
    { label: 'DFC', top: '75%', left: '38%' },
    { label: 'LI', top: '71%', left: '16%' },
    { label: 'MD', top: '47%', left: '84%' },
    { label: 'MC', top: '51%', left: '62%' },
    { label: 'MC', top: '51%', left: '38%' },
    { label: 'MI', top: '47%', left: '16%' },
    { label: 'DC', top: '21%', left: '64%' },
    { label: 'DC', top: '21%', left: '36%' }
  ],
  '4-3-3 Of.': [
    { label: 'POR', top: '89%', left: '50%' },
    { label: 'LD', top: '72%', left: '84%' },
    { label: 'DFC', top: '76%', left: '62%' },
    { label: 'DFC', top: '76%', left: '38%' },
    { label: 'LI', top: '72%', left: '16%' },
    { label: 'MI', top: '44%', left: '70%' },
    { label: 'MCD', top: '55%', left: '50%' },
    { label: 'MI', top: '44%', left: '30%' },
    { label: 'ED', top: '24%', left: '83%' },
    { label: 'DC', top: '17%', left: '50%' },
    { label: 'EI', top: '24%', left: '17%' }
  ],
  '3-5-2': [
    { label: 'POR', top: '89%', left: '50%' },
    { label: 'DFC', top: '74%', left: '75%' },
    { label: 'DFC', top: '76%', left: '50%' },
    { label: 'DFC', top: '74%', left: '25%' },
    { label: 'CD', top: '48%', left: '86%' },
    { label: 'MC', top: '46%', left: '64%' },
    { label: 'MCD', top: '55%', left: '50%' },
    { label: 'MC', top: '46%', left: '36%' },
    { label: 'CI', top: '48%', left: '14%' },
    { label: 'DC', top: '21%', left: '63%' },
    { label: 'DC', top: '21%', left: '37%' }
  ],
  '1-4-3-3': [
    { label: 'POR', top: '89%', left: '50%' },
    { label: 'LD', top: '71%', left: '84%' },
    { label: 'DFC', top: '75%', left: '62%' },
    { label: 'DFC', top: '75%', left: '38%' },
    { label: 'LI', top: '71%', left: '16%' },
    { label: 'MC', top: '51%', left: '72%' },
    { label: 'MCD', top: '55%', left: '50%' },
    { label: 'MC', top: '51%', left: '28%' },
    { label: 'ED', top: '25%', left: '80%' },
    { label: 'DC', top: '17%', left: '50%' },
    { label: 'EI', top: '25%', left: '20%' }
  ],
  '1-4-2-3-1': [
    { label: 'POR', top: '89%', left: '50%' },
    { label: 'LD', top: '71%', left: '84%' },
    { label: 'DFC', top: '75%', left: '62%' },
    { label: 'DFC', top: '75%', left: '38%' },
    { label: 'LI', top: '71%', left: '16%' },
    { label: 'MCD', top: '55%', left: '63%' },
    { label: 'MCD', top: '55%', left: '37%' },
    { label: 'ED', top: '35%', left: '82%' },
    { label: 'MCO', top: '37%', left: '50%' },
    { label: 'EI', top: '35%', left: '18%' },
    { label: 'DC', top: '17%', left: '50%' }
  ]
};

const formatTime = (totalSeconds) => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const formatDateES = (dateString) => {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const parseDateMs = (dateStr) => {
  if (!dateStr) return Number.POSITIVE_INFINITY;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return Number.POSITIVE_INFINITY;
  return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
};

const readLiveBackup = () => {
  try {
    const raw = localStorage.getItem(LIVE_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.phase === 'live' || parsed.phase === 'summary')) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

const readLastCallup = () => {
  try {
    const raw = localStorage.getItem(LAST_CALLUP_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export default function MatchTracker({
  teamName = 'AD LORQUÍ',
  matches = [],
  players = [],
  nextMatchConfig = null,
  onSaveLiveMatch,
  onClose
}) {
  const initialBackup = useMemo(() => readLiveBackup(), []);

  const playableMatches = useMemo(() => {
    return [...matches]
      .filter((m) => (m.opponent || '').trim().toUpperCase() !== 'DESCANSA')
      .sort((a, b) => {
        const numA = parseInt((a.round || '').replace(/\D/g, ''), 10) || 0;
        const numB = parseInt((b.round || '').replace(/\D/g, ''), 10) || 0;
        if (numA !== numB) return numA - numB;
        return (a.date || '').localeCompare(b.date || '');
      });
  }, [matches]);

  const detectedMatch = useMemo(() => {
    if (playableMatches.length === 0) return null;

    if (nextMatchConfig?.round || nextMatchConfig?.opponent) {
      const matchedByConfig = playableMatches.find(
        (m) =>
          (nextMatchConfig.round &&
            (m.round || '').trim().toLowerCase() === nextMatchConfig.round.trim().toLowerCase()) ||
          (nextMatchConfig.opponent &&
            (m.opponent || '').trim().toUpperCase() === nextMatchConfig.opponent.trim().toUpperCase())
      );
      if (matchedByConfig) return matchedByConfig;
    }

    const now = new Date();
    const todayStartMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const pending = playableMatches.filter((m) => m.status !== 'played');
    const pool = pending.length > 0 ? pending : playableMatches;

    return [...pool].sort((a, b) => {
      const msA = parseDateMs(a.date);
      const msB = parseDateMs(b.date);
      const isFutureA = msA >= todayStartMs;
      const isFutureB = msB >= todayStartMs;

      if (isFutureA && !isFutureB) return -1;
      if (!isFutureA && isFutureB) return 1;

      const distA = Number.isFinite(msA) ? Math.abs(msA - todayStartMs) : Number.POSITIVE_INFINITY;
      const distB = Number.isFinite(msB) ? Math.abs(msB - todayStartMs) : Number.POSITIVE_INFINITY;
      if (distA !== distB) return distA - distB;

      const numA = parseInt((a.round || '').replace(/\D/g, ''), 10) || 0;
      const numB = parseInt((b.round || '').replace(/\D/g, ''), 10) || 0;
      return numA - numB;
    })[0];
  }, [playableMatches, nextMatchConfig]);

  const resolveMatchDateAndTime = (matchObj) => {
    if (!matchObj) {
      return {
        date: nextMatchConfig?.date || '',
        time: nextMatchConfig?.time || '16:00'
      };
    }
    const matchesNextMatch =
      nextMatchConfig &&
      ((nextMatchConfig.round || '').trim().toLowerCase() === (matchObj.round || '').trim().toLowerCase() ||
        (nextMatchConfig.opponent || '').trim().toUpperCase() === (matchObj.opponent || '').trim().toUpperCase());

    return {
      date: matchObj.date || (matchesNextMatch ? nextMatchConfig.date : '') || '',
      time: matchObj.time || (matchesNextMatch ? nextMatchConfig.time : '') || '16:00'
    };
  };

  const initialDateTime = resolveMatchDateAndTime(detectedMatch);

  const [isFriendly, setIsFriendly] = useState(initialBackup?.isFriendly ?? false);
  const [selectedMatchId, setSelectedMatchId] = useState(
    initialBackup?.selectedMatchId ?? detectedMatch?.id ?? ''
  );
  const [rivalName, setRivalName] = useState(
    initialBackup?.rivalName ?? detectedMatch?.opponent ?? 'RIVAL'
  );
  const [isHomeMatch, setIsHomeMatch] = useState(
    initialBackup?.isHomeMatch ?? (detectedMatch ? detectedMatch.isHome : true)
  );
  const [matchRound, setMatchRound] = useState(
    initialBackup?.matchRound ?? detectedMatch?.round ?? 'Jornada 1'
  );
  const [matchDate, setMatchDate] = useState(initialBackup?.matchDate ?? initialDateTime.date);
  const [matchTime, setMatchTime] = useState(initialBackup?.matchTime ?? initialDateTime.time);

  useEffect(() => {
    if (initialBackup || !detectedMatch || isFriendly) return;
    const dt = resolveMatchDateAndTime(detectedMatch);
    setSelectedMatchId(detectedMatch.id);
    setRivalName(detectedMatch.opponent);
    setIsHomeMatch(detectedMatch.isHome);
    setMatchRound(detectedMatch.round);
    setMatchDate(dt.date);
    setMatchTime(dt.time);
  }, [detectedMatch, initialBackup, isFriendly]);

  const [roster, setRoster] = useState([]);
  useEffect(() => {
    setRoster((prev) => {
      const prevMap = new Map(prev.map((item) => [item.id, item]));
      const maxInitialCallup = isFriendly ? players.length : MAX_OFFICIAL_CALLUP;

      return players.map((p, idx) => {
        const existing = prevMap.get(p.id);
        if (existing) {
          return {
            ...existing,
            number: p.number,
            name: p.name,
            position: p.position || 'Jugador'
          };
        }
        return {
          id: p.id,
          number: p.number,
          name: p.name,
          position: p.position || 'Jugador',
          isCalledUp: prev.length === 0 && idx < maxInitialCallup,
          isStarter: prev.length === 0 && idx < STARTER_COUNT
        };
      });
    });
  }, [players, isFriendly]);

  const initialElapsedFromBackup = useMemo(() => {
    if (!initialBackup || initialBackup.phase !== 'live') {
      return {
        seconds: initialBackup?.periodSeconds ?? 0,
        wasRunning: false
      };
    }
    const baseSec = Number(initialBackup.periodSeconds) || 0;
    if (initialBackup.isRunning && initialBackup.lastTickAt) {
      const diffSec = Math.max(0, Math.floor((Date.now() - Number(initialBackup.lastTickAt)) / 1000));
      return { seconds: baseSec + diffSec, wasRunning: true };
    }
    return { seconds: baseSec, wasRunning: false };
  }, [initialBackup]);

  const [phase, setPhase] = useState(initialBackup?.phase || 'setup');
  const halfDuration = HALF_DURATION_MIN;
  const [periodIndex, setPeriodIndex] = useState(initialBackup?.periodIndex ?? 0);
  const [isRunning, setIsRunning] = useState(initialElapsedFromBackup.wasRunning);
  const [periodSeconds, setPeriodSeconds] = useState(initialElapsedFromBackup.seconds);
  const [countDownMode, setCountDownMode] = useState(initialBackup?.countDownMode ?? true);

  const [ownScore, setOwnScore] = useState(initialBackup?.ownScore ?? 0);
  const [rivalScore, setRivalScore] = useState(initialBackup?.rivalScore ?? 0);

  const [cornersConceded, setCornersConceded] = useState(initialBackup?.cornersConceded ?? 0);
  const [cornersWon, setCornersWon] = useState(initialBackup?.cornersWon ?? 0);
  const [shotsConceded, setShotsConceded] = useState(initialBackup?.shotsConceded ?? 0);
  const [shotsOnTargetConceded, setShotsOnTargetConceded] = useState(
    initialBackup?.shotsOnTargetConceded ?? 0
  );
  const [abpConceded, setAbpConceded] = useState(initialBackup?.abpConceded ?? 0);
  const [abpWon, setAbpWon] = useState(initialBackup?.abpWon ?? 0);

  const [matchPlayers, setMatchPlayers] = useState(() => {
    const baseList = initialBackup?.matchPlayers || [];
    if (
      initialBackup &&
      initialBackup.phase === 'live' &&
      initialBackup.isRunning &&
      initialBackup.lastTickAt
    ) {
      const diffSec = Math.max(0, Math.floor((Date.now() - Number(initialBackup.lastTickAt)) / 1000));
      if (diffSec > 0) {
        return baseList.map((p) =>
          p.onCourt ? { ...p, secondsPlayed: (Number(p.secondsPlayed) || 0) + diffSec } : p
        );
      }
    }
    return baseList;
  });

  const [pitchOrderIds, setPitchOrderIds] = useState(initialBackup?.pitchOrderIds || []);
  const [formation, setFormation] = useState(initialBackup?.formation || '4-4-2');
  const [subsUsed, setSubsUsed] = useState(initialBackup?.subsUsed ?? 0);

  const [events, setEvents] = useState(initialBackup?.events || []);
  const [selectedCourtPlayerId, setSelectedCourtPlayerId] = useState(null);
  const [playerNoteDraft, setPlayerNoteDraft] = useState('');
  const [playerToSubOut, setPlayerToSubOut] = useState(null);
  const [playerToMove, setPlayerToMove] = useState(null);

  const [quickActionFlow, setQuickActionFlow] = useState(null);
  const [selectedScorer, setSelectedScorer] = useState(null);

  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [savingToFirebase, setSavingToFirebase] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(initialBackup?.savedSuccess ?? false);
  const [bannerMsg, setBannerMsg] = useState(
    initialBackup ? 'Partido recuperado con todas las estadísticas intactas' : null
  );
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const [showDiscardConfirmModal, setShowDiscardConfirmModal] = useState(false);
  const allowBackNavigationRef = useRef(false);
  const lastActiveTimestampRef = useRef(Date.now());

  const notify = (msg) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(null), 3000);
  };

  const handleToggleFriendly = () => {
    setIsFriendly((prev) => {
      const next = !prev;
      if (next) {
        setSelectedMatchId('');
        setMatchRound('Amistoso');
        setRivalName('');
        // En amistosos marcamos a toda la plantilla por defecto
        setRoster((curr) => curr.map((p) => ({ ...p, isCalledUp: true })));
        notify('Modo Amistoso: Todos los jugadores convocados sin límite');
      } else {
        // Al volver a partido oficial, recortamos a 18 manteniendo primero a los titulares
        setRoster((curr) => {
          const called = curr.filter((p) => p.isCalledUp);
          if (called.length <= MAX_OFFICIAL_CALLUP) return curr;

          const starters = called.filter((p) => p.isStarter);
          const bench = called.filter((p) => !p.isStarter);
          const allowedIds = new Set(
            [...starters, ...bench].slice(0, MAX_OFFICIAL_CALLUP).map((p) => p.id)
          );

          return curr.map((p) => ({
            ...p,
            isCalledUp: allowedIds.has(p.id),
            isStarter: allowedIds.has(p.id) ? p.isStarter : false
          }));
        });

        if (detectedMatch) {
          const dt = resolveMatchDateAndTime(detectedMatch);
          setSelectedMatchId(detectedMatch.id);
          setRivalName(detectedMatch.opponent);
          setIsHomeMatch(detectedMatch.isHome);
          setMatchRound(detectedMatch.round);
          setMatchDate(dt.date);
          setMatchTime(dt.time);
        } else {
          setMatchRound('Jornada 1');
          setRivalName('RIVAL');
        }
        notify(`Modo Oficial: Convocatoria ajustada a máx. ${MAX_OFFICIAL_CALLUP} jugadores`);
      }
      return next;
    });
  };

  const handleSelectCalendarMatch = (id) => {
    setSelectedMatchId(id);
    const found = playableMatches.find((m) => m.id === id);
    if (found) {
      const dt = resolveMatchDateAndTime(found);
      setRivalName(found.opponent);
      setIsHomeMatch(found.isHome);
      setMatchRound(found.round);
      setMatchDate(dt.date);
      setMatchTime(dt.time);
    }
  };

  const selectedCourtPlayer = useMemo(
    () => matchPlayers.find((p) => p.id === selectedCourtPlayerId) || null,
    [matchPlayers, selectedCourtPlayerId]
  );

  const openPlayerActionModal = (player) => {
    setPlayerToSubOut(null);
    setPlayerToMove(null);
    setQuickActionFlow(null);
    setSelectedScorer(null);
    setSelectedCourtPlayerId(player.id);
    setPlayerNoteDraft(player.note || '');
  };

  const openQuickActionModal = (type) => {
    setSelectedCourtPlayerId(null);
    setPlayerToSubOut(null);
    setPlayerToMove(null);
    setSelectedScorer(null);
    setQuickActionFlow(type);
  };

  const closeQuickActionModal = () => {
    setQuickActionFlow(null);
    setSelectedScorer(null);
  };

  useEffect(() => {
    if (phase === 'live' || phase === 'summary') {
      try {
        localStorage.setItem(
          LIVE_BACKUP_KEY,
          JSON.stringify({
            phase,
            isFriendly,
            selectedMatchId,
            rivalName,
            isHomeMatch,
            matchRound,
            matchDate,
            matchTime,
            periodIndex,
            periodSeconds,
            isRunning,
            lastTickAt: Date.now(),
            countDownMode,
            ownScore,
            rivalScore,
            cornersConceded,
            cornersWon,
            shotsConceded,
            shotsOnTargetConceded,
            abpConceded,
            abpWon,
            matchPlayers,
            pitchOrderIds,
            formation,
            subsUsed,
            events,
            savedSuccess
          })
        );
      } catch {
        // Ignorar errores de cuota
      }
    }
  }, [
    phase,
    isFriendly,
    selectedMatchId,
    rivalName,
    isHomeMatch,
    matchRound,
    matchDate,
    matchTime,
    periodIndex,
    periodSeconds,
    isRunning,
    countDownMode,
    ownScore,
    rivalScore,
    cornersConceded,
    cornersWon,
    shotsConceded,
    shotsOnTargetConceded,
    abpConceded,
    abpWon,
    matchPlayers,
    pitchOrderIds,
    formation,
    subsUsed,
    events,
    savedSuccess
  ]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        lastActiveTimestampRef.current = Date.now();
        return;
      }
      if (document.visibilityState === 'visible' && phase === 'live' && isRunning) {
        const elapsedSec = Math.max(
          0,
          Math.floor((Date.now() - lastActiveTimestampRef.current) / 1000)
        );
        if (elapsedSec > 0) {
          setPeriodSeconds((prev) => prev + elapsedSec);
          setMatchPlayers((prev) =>
            prev.map((p) =>
              p.onCourt ? { ...p, secondsPlayed: (Number(p.secondsPlayed) || 0) + elapsedSec } : p
            )
          );
        }
        lastActiveTimestampRef.current = Date.now();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [phase, isRunning]);

  useEffect(() => {
    if (phase !== 'live') return;

    allowBackNavigationRef.current = false;
    window.history.pushState({ liveMatchGuard: true }, '', window.location.href);

    const handlePopState = () => {
      if (allowBackNavigationRef.current) return;
      setIsRunning(false);
      setShowExitConfirmModal(true);
      window.history.pushState({ liveMatchGuard: true }, '', window.location.href);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'live' || !isRunning) return;
    lastActiveTimestampRef.current = Date.now();
    const interval = setInterval(() => {
      lastActiveTimestampRef.current = Date.now();
      setPeriodSeconds((prev) => prev + 1);
      setMatchPlayers((prev) =>
        prev.map((p) => (p.onCourt ? { ...p, secondsPlayed: p.secondsPlayed + 1 } : p))
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, isRunning]);

  const clearLiveBackup = () => {
    try {
      localStorage.removeItem(LIVE_BACKUP_KEY);
    } catch {
      // Ignorar
    }
  };

  const handleDiscardLiveMatch = () => {
    clearLiveBackup();
    setShowDiscardConfirmModal(false);
    setShowExitConfirmModal(false);
    setIsRunning(false);
    setPeriodIndex(0);
    setPeriodSeconds(0);
    setOwnScore(0);
    setRivalScore(0);
    setMatchPlayers([]);
    setPitchOrderIds([]);
    setSubsUsed(0);
    setEvents([]);
    setSavedSuccess(false);
    setPlayerToSubOut(null);
    setPlayerToMove(null);
    setQuickActionFlow(null);
    setSelectedScorer(null);
    setPhase('setup');
    notify('Partido descartado. Listo para nueva convocatoria.');
  };

  const handleSafeExitPause = () => {
    setIsRunning(false);
    setShowExitConfirmModal(false);
    allowBackNavigationRef.current = true;
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  const getCurrentMinuteLabel = () => {
    const baseOffset = periodIndex >= 2 ? halfDuration : 0;
    const min = Math.floor(periodSeconds / 60) + 1 + baseOffset;
    return `${min}'`;
  };

  const addTeamStat = (statKey, labelText) => {
    const minLabel = getCurrentMinuteLabel();
    if (statKey === 'cornerRecibido') setCornersConceded((c) => c + 1);
    else if (statKey === 'cornerRealizado') setCornersWon((c) => c + 1);
    else if (statKey === 'disparoRecibido') setShotsConceded((c) => c + 1);
    else if (statKey === 'disparoPuertaRecibido') setShotsOnTargetConceded((c) => c + 1);
    else if (statKey === 'abpRecibida') setAbpConceded((c) => c + 1);
    else if (statKey === 'abpRealizada') setAbpWon((c) => c + 1);

    setEvents((prev) => [
      {
        id: Date.now(),
        minuteStr: minLabel,
        type: 'team_stat',
        statKey,
        description: `${labelText}`
      },
      ...prev
    ]);
    notify(`${labelText} (${minLabel})`);
  };

  // Control de convocatoria: máximo 18 en oficial, sin límite en amistoso
  const toggleCallUp = (id) => {
    const currentCalledCount = roster.filter((p) => p.isCalledUp).length;
    setRoster((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const next = !p.isCalledUp;
        if (next && !isFriendly && currentCalledCount >= MAX_OFFICIAL_CALLUP) {
          notify(`Máximo ${MAX_OFFICIAL_CALLUP} convocados en partido oficial`);
          return p;
        }
        return { ...p, isCalledUp: next, isStarter: next ? p.isStarter : false };
      })
    );
  };

  const handleSelectAllFriendly = () => {
    if (!isFriendly) return;
    setRoster((prev) => prev.map((p) => ({ ...p, isCalledUp: true })));
    notify(`Toda la plantilla convocada (${roster.length} jugadores)`);
  };

  const handleApplyLastCallup = () => {
    const saved = readLastCallup();
    if (!saved || !Array.isArray(saved.calledUpIds) || saved.calledUpIds.length === 0) {
      notify('Aún no hay ninguna convocatoria anterior guardada');
      return;
    }

    const limit = isFriendly ? Number.POSITIVE_INFINITY : MAX_OFFICIAL_CALLUP;
    const validCalledIds = saved.calledUpIds.slice(0, limit);
    const calledSet = new Set(validCalledIds);
    const starterSet = new Set(
      (saved.starterIds || []).filter((id) => calledSet.has(id)).slice(0, STARTER_COUNT)
    );

    setRoster((prev) =>
      prev.map((p) => ({
        ...p,
        isCalledUp: calledSet.has(p.id),
        isStarter: starterSet.has(p.id)
      }))
    );

    notify(
      `Convocatoria anterior cargada (${validCalledIds.length} convocados, ${starterSet.size} titulares)`
    );
  };

  const toggleStarter = (id) => {
    const count = roster.filter((p) => p.isStarter).length;
    setRoster((prev) =>
      prev.map((p) => {
        if (p.id !== id || !p.isCalledUp) return p;
        if (!p.isStarter && count >= STARTER_COUNT) {
          notify(`Ya hay ${STARTER_COUNT} titulares en el once`);
          return p;
        }
        return { ...p, isStarter: !p.isStarter };
      })
    );
  };

  const handleStartMatch = () => {
    if (isFriendly && !rivalName.trim()) {
      notify('Escribe el nombre del equipo rival para el amistoso');
      return;
    }
    const calledUp = roster.filter((p) => p.isCalledUp);
    if (!isFriendly && calledUp.length > MAX_OFFICIAL_CALLUP) {
      notify(`En partido oficial solo pueden ir ${MAX_OFFICIAL_CALLUP} convocados`);
      return;
    }

    const starters = calledUp.filter((p) => p.isStarter);
    if (starters.length !== STARTER_COUNT) {
      notify(`Selecciona exactamente ${STARTER_COUNT} titulares para empezar`);
      return;
    }

    // Guardamos esta convocatoria como plantilla rápida para el próximo partido
    try {
      localStorage.setItem(
        LAST_CALLUP_KEY,
        JSON.stringify({
          calledUpIds: calledUp.map((p) => p.id),
          starterIds: starters.map((p) => p.id),
          savedAt: Date.now()
        })
      );
    } catch {
      // Ignorar errores de cuota
    }

    setMatchPlayers(
      calledUp.map((p) => ({
        id: p.id,
        number: p.number,
        name: p.name,
        position: p.position,
        onCourt: p.isStarter,
        subbedOut: false,
        secondsPlayed: 0,
        goals: 0,
        assists: 0,
        saves: 0,
        shotsTaken: 0,
        shotsOnTarget: 0,
        yellowCards: 0,
        redCards: 0,
        note: ''
      }))
    );
    setPitchOrderIds(starters.map((p) => p.id));
    setSubsUsed(0);
    setPeriodIndex(0);
    setPeriodSeconds(0);
    setIsRunning(false);
    setOwnScore(0);
    setRivalScore(0);
    setEvents([]);
    setSavedSuccess(false);
    setPlayerToSubOut(null);
    setPlayerToMove(null);
    setQuickActionFlow(null);
    setSelectedScorer(null);
    setPhase('live');
  };

  const handlePeriodControl = (newIdx) => {
    setPeriodIndex(newIdx);
    if (newIdx === 1) {
      setIsRunning(false);
      notify(`Descanso (${halfDuration} min por parte)`);
    } else if (newIdx === 2) {
      setPeriodSeconds(0);
      setIsRunning(true);
      notify(`Inicio 2ª Parte: Reloj a ${halfDuration}:00 en marcha`);
    } else if (newIdx === 3) {
      setIsRunning(false);
      setPhase('summary');
    }
  };

  const startSubstitutionFlow = (player) => {
    setSelectedCourtPlayerId(null);
    setPlayerToMove(null);
    setPlayerToSubOut(player);
  };

  const completeSubstitution = (benchPlayer) => {
    if (!playerToSubOut) return;

    const outId = playerToSubOut.id;
    const inId = benchPlayer.id;

    setMatchPlayers((prev) =>
      prev.map((p) => {
        if (p.id === outId) return { ...p, onCourt: false, subbedOut: false };
        if (p.id === inId) return { ...p, onCourt: true, subbedOut: false };
        return p;
      })
    );
    setPitchOrderIds((prev) => prev.map((id) => (id === outId ? inId : id)));
    setSubsUsed((c) => c + 1);
    setEvents((prev) => [
      {
        id: Date.now(),
        minuteStr: getCurrentMinuteLabel(),
        type: 'sub',
        outId,
        inId,
        description: `Cambio: Entra #${benchPlayer.number} ${benchPlayer.name} por #${playerToSubOut.number} ${playerToSubOut.name}`
      },
      ...prev
    ]);
    setPlayerToSubOut(null);
  };

  const handleMoveOnPitch = (targetSlotIdx, targetPlayer) => {
    if (!playerToMove) return;

    const fromIdx = pitchOrderIds.findIndex((id) => id === playerToMove.id);
    if (fromIdx === -1 || fromIdx === targetSlotIdx) {
      setPlayerToMove(null);
      return;
    }

    setPitchOrderIds((prev) => {
      const next = [...prev];
      const displacedId = next[targetSlotIdx];
      next[fromIdx] = displacedId || undefined;
      next[targetSlotIdx] = playerToMove.id;
      return next;
    });

    notify(
      targetPlayer
        ? `Intercambiados ${playerToMove.name} y ${targetPlayer.name}`
        : `${playerToMove.name} movido de posición`
    );
    setPlayerToMove(null);
  };

  const handleRivalGoal = () => {
    setRivalScore((s) => s + 1);
    setEvents((prev) => [
      {
        id: Date.now(),
        minuteStr: getCurrentMinuteLabel(),
        type: 'rival_goal',
        description: `Gol de ${rivalName || 'Rival'}`
      },
      ...prev
    ]);
    notify(`Gol anotado para ${rivalName || 'Rival'}`);
  };

  const registerPlayerAction = (player, actionType, assistant = null) => {
    const minLabel = getCurrentMinuteLabel();
    if (actionType === 'goal') {
      setOwnScore((s) => s + 1);
      setMatchPlayers((prev) =>
        prev.map((p) => {
          if (p.id === player.id) {
            return {
              ...p,
              goals: p.goals + 1,
              shotsTaken: (p.shotsTaken || 0) + 1,
              shotsOnTarget: (p.shotsOnTarget || 0) + 1
            };
          }
          if (assistant && p.id === assistant.id) return { ...p, assists: p.assists + 1 };
          return p;
        })
      );
      setEvents((prev) => [
        {
          id: Date.now(),
          minuteStr: minLabel,
          type: 'goal',
          playerId: player.id,
          assistantId: assistant ? assistant.id : null,
          description: assistant
            ? `⚽ GOL de #${player.number} ${player.name} (Asist. #${assistant.number} ${assistant.name})`
            : `⚽ GOL de #${player.number} ${player.name}`
        },
        ...prev
      ]);
      notify(`¡GOL de ${player.name}! (+1 tiro a puerta)`);
    } else if (actionType === 'save') {
      setMatchPlayers((prev) => prev.map((p) => (p.id === player.id ? { ...p, saves: p.saves + 1 } : p)));
      setEvents((prev) => [
        { id: Date.now(), minuteStr: minLabel, type: 'save', playerId: player.id, description: `🧤 Parada de #${player.number} ${player.name}` },
        ...prev
      ]);
      notify(`Parada registrada para ${player.name}`);
    } else if (actionType === 'shotTaken') {
      setMatchPlayers((prev) =>
        prev.map((p) => (p.id === player.id ? { ...p, shotsTaken: (p.shotsTaken || 0) + 1 } : p))
      );
      setEvents((prev) => [
        {
          id: Date.now(),
          minuteStr: minLabel,
          type: 'shotTaken',
          playerId: player.id,
          description: `❌ Tiro fuera de #${player.number} ${player.name}`
        },
        ...prev
      ]);
      notify(`Tiro fuera de ${player.name}`);
    } else if (actionType === 'shotOnTarget') {
      setMatchPlayers((prev) =>
        prev.map((p) =>
          p.id === player.id
            ? {
                ...p,
                shotsTaken: (p.shotsTaken || 0) + 1,
                shotsOnTarget: (p.shotsOnTarget || 0) + 1
              }
            : p
        )
      );
      setEvents((prev) => [
        {
          id: Date.now(),
          minuteStr: minLabel,
          type: 'shotOnTarget',
          playerId: player.id,
          description: `🎯 Tiro a puerta de #${player.number} ${player.name}`
        },
        ...prev
      ]);
      notify(`Tiro a puerta de ${player.name}`);
    } else if (actionType === 'yellowCard') {
      setMatchPlayers((prev) =>
        prev.map((p) => (p.id === player.id ? { ...p, yellowCards: (p.yellowCards || 0) + 1 } : p))
      );
      setEvents((prev) => [
        { id: Date.now(), minuteStr: minLabel, type: 'yellowCard', playerId: player.id, description: `🟨 Tarjeta amarilla para #${player.number} ${player.name}` },
        ...prev
      ]);
      notify(`Amarilla para ${player.name}`);
    } else if (actionType === 'redCard') {
      setMatchPlayers((prev) =>
        prev.map((p) => (p.id === player.id ? { ...p, redCards: (p.redCards || 0) + 1 } : p))
      );
      setEvents((prev) => [
        { id: Date.now(), minuteStr: minLabel, type: 'redCard', playerId: player.id, description: `🟥 Tarjeta roja para #${player.number} ${player.name}` },
        ...prev
      ]);
      notify(`Roja para ${player.name}`);
    }
    setSelectedCourtPlayerId(null);
    closeQuickActionModal();
  };

  const handleSavePlayerNote = () => {
    if (!selectedCourtPlayer) return;
    const trimmed = playerNoteDraft.trim();
    setMatchPlayers((prev) =>
      prev.map((p) => (p.id === selectedCourtPlayer.id ? { ...p, note: trimmed } : p))
    );
    if (trimmed) {
      setEvents((prev) => [
        {
          id: Date.now(),
          minuteStr: getCurrentMinuteLabel(),
          type: 'note',
          playerId: selectedCourtPlayer.id,
          description: `📝 Nota #${selectedCourtPlayer.number} ${selectedCourtPlayer.name}: "${trimmed}"`
        },
        ...prev
      ]);
      notify(`Nota guardada para ${selectedCourtPlayer.name}`);
    } else {
      notify(`Nota limpiada para ${selectedCourtPlayer.name}`);
    }
    setSelectedCourtPlayerId(null);
  };

  const deleteEvent = (ev) => {
    if (ev.type === 'goal') {
      setOwnScore((s) => Math.max(0, s - 1));
      setMatchPlayers((prev) =>
        prev.map((p) => {
          if (p.id === ev.playerId) {
            return {
              ...p,
              goals: Math.max(0, p.goals - 1),
              shotsTaken: Math.max(0, (p.shotsTaken || 0) - 1),
              shotsOnTarget: Math.max(0, (p.shotsOnTarget || 0) - 1)
            };
          }
          if (ev.assistantId && p.id === ev.assistantId) return { ...p, assists: Math.max(0, p.assists - 1) };
          return p;
        })
      );
    } else if (ev.type === 'rival_goal') {
      setRivalScore((s) => Math.max(0, s - 1));
    } else if (ev.type === 'team_stat') {
      if (ev.statKey === 'cornerRecibido') setCornersConceded((c) => Math.max(0, c - 1));
      else if (ev.statKey === 'cornerRealizado') setCornersWon((c) => Math.max(0, c - 1));
      else if (ev.statKey === 'disparoRecibido') setShotsConceded((c) => Math.max(0, c - 1));
      else if (ev.statKey === 'disparoPuertaRecibido') setShotsOnTargetConceded((c) => Math.max(0, c - 1));
      else if (ev.statKey === 'abpRecibida') setAbpConceded((c) => Math.max(0, c - 1));
      else if (ev.statKey === 'abpRealizada') setAbpWon((c) => Math.max(0, c - 1));
    } else if (ev.type === 'assist') {
      setMatchPlayers((prev) => prev.map((p) => (p.id === ev.playerId ? { ...p, assists: Math.max(0, p.assists - 1) } : p)));
    } else if (ev.type === 'save') {
      setMatchPlayers((prev) => prev.map((p) => (p.id === ev.playerId ? { ...p, saves: Math.max(0, p.saves - 1) } : p)));
    } else if (ev.type === 'shotTaken') {
      setMatchPlayers((prev) =>
        prev.map((p) => (p.id === ev.playerId ? { ...p, shotsTaken: Math.max(0, (p.shotsTaken || 0) - 1) } : p))
      );
    } else if (ev.type === 'shotOnTarget') {
      setMatchPlayers((prev) =>
        prev.map((p) =>
          p.id === ev.playerId
            ? {
                ...p,
                shotsTaken: Math.max(0, (p.shotsTaken || 0) - 1),
                shotsOnTarget: Math.max(0, (p.shotsOnTarget || 0) - 1)
              }
            : p
        )
      );
    } else if (ev.type === 'yellowCard') {
      setMatchPlayers((prev) =>
        prev.map((p) => (p.id === ev.playerId ? { ...p, yellowCards: Math.max(0, (p.yellowCards || 0) - 1) } : p))
      );
    } else if (ev.type === 'redCard') {
      setMatchPlayers((prev) =>
        prev.map((p) => (p.id === ev.playerId ? { ...p, redCards: Math.max(0, (p.redCards || 0) - 1) } : p))
      );
    } else if (ev.type === 'sub' && ev.outId && ev.inId) {
      setSubsUsed((c) => Math.max(0, c - 1));
      setMatchPlayers((prev) =>
        prev.map((p) => {
          if (p.id === ev.outId) return { ...p, onCourt: true, subbedOut: false };
          if (p.id === ev.inId) return { ...p, onCourt: false, subbedOut: false };
          return p;
        })
      );
      setPitchOrderIds((prev) => prev.map((id) => (id === ev.inId ? ev.outId : id)));
    }
    setEvents((prev) => prev.filter((item) => item.id !== ev.id));
    notify('Evento deshecho');
  };

  const generateWhatsAppText = () => {
    const scorers = matchPlayers
      .filter((p) => p.goals > 0)
      .map((p) => `${p.name} (${p.goals})`)
      .join(', ');
    const assisters = matchPlayers
      .filter((p) => p.assists > 0)
      .map((p) => `${p.name} (${p.assists})`)
      .join(', ');
    const resultEmoji =
      ownScore > rivalScore ? '✅ VICTORIA' : ownScore < rivalScore ? '❌ DERROTA' : '🤝 EMPATE';

    return [
      `🏆 *ACTA DE PARTIDO - ${teamName}*`,
      `📅 ${isFriendly ? 'Amistoso' : matchRound} (${formatDateES(matchDate)}${matchTime ? ` • ${matchTime} h` : ''})`,
      `${resultEmoji}: *${teamName} ${ownScore} - ${rivalScore} ${rivalName}*`,
      `👥 *Convocados:* ${matchPlayers.length} jugadores`,
      `🔄 *Cambios realizados:* ${subsUsed} (libres)`,
      `🚩 *Córners:* Realizados ${cornersWon} | Recibidos ${cornersConceded}`,
      `🎯 *Disparos recibidos:* ${shotsConceded} (a puerta: ${shotsOnTargetConceded})`,
      `📐 *Jugadas ABP:* Realizadas ${abpWon} | Recibidas ${abpConceded}`,
      ``,
      scorers ? `⚽ *Goles:* ${scorers}` : `⚽ *Goles:* Sin goles`,
      assisters ? `👟 *Asistencias:* ${assisters}` : null,
      ``,
      `⏱️ *Minutos jugados:*`,
      ...[...matchPlayers]
        .sort((a, b) => b.secondsPlayed - a.secondsPlayed)
        .map((p) => `• #${p.number} ${p.name}: ${formatTime(p.secondsPlayed)}`)
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopyWhatsApp = () => {
    const text = generateWhatsAppText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 3000);
  };

  const handleSaveToPortal = async () => {
    if (savingToFirebase || savedSuccess || typeof onSaveLiveMatch !== 'function') return;
    setSavingToFirebase(true);
    try {
      await onSaveLiveMatch({
        matchId: isFriendly ? null : selectedMatchId,
        jornada: isFriendly ? 'Amistoso' : matchRound,
        isFriendly,
        date: matchDate,
        time: matchTime,
        rival: rivalName.trim() || 'RIVAL',
        isHome: isHomeMatch,
        homeScore: ownScore,
        awayScore: rivalScore,
        teamStats: {
          cornersConceded,
          cornersWon,
          shotsConceded,
          shotsOnTargetConceded,
          abpConceded,
          abpWon
        },
        players: matchPlayers,
        events
      });
      setSavedSuccess(true);
      clearLiveBackup();
    } finally {
      setSavingToFirebase(false);
    }
  };

  const totalPeriodSeconds = halfDuration * 60;
  const displaySeconds = countDownMode ? Math.max(0, totalPeriodSeconds - periodSeconds) : periodSeconds;
  const isOvertime = countDownMode && periodSeconds > totalPeriodSeconds;
  const courtPlayers = matchPlayers.filter((p) => p.onCourt);
  const benchPlayers = matchPlayers.filter((p) => !p.onCourt);
  const formationSlots = PITCH_FORMATIONS[formation] || PITCH_FORMATIONS['4-4-2'];

  const calledUpCount = roster.filter((p) => p.isCalledUp).length;
  const startersCount = roster.filter((p) => p.isStarter).length;
  const sortedSetupRoster = useMemo(() => {
    return [...roster].sort((a, b) => {
      if (a.isStarter !== b.isStarter) return a.isStarter ? -1 : 1;
      if (a.isCalledUp !== b.isCalledUp) return a.isCalledUp ? -1 : 1;
      return (Number(a.number) || 999) - (Number(b.number) || 999);
    });
  }, [roster]);

  return (
    <div className="bg-slate-950 text-[#F1F3F5] rounded-3xl p-4 sm:p-6 shadow-2xl border border-[#E2E6EA]/15 max-w-2xl mx-auto select-none relative">
      {bannerMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md bg-[#7A1C24] text-[#F1F3F5] border border-[#F1F3F5]/30 px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-center gap-2 text-xs sm:text-sm font-black">
          <Flame className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {phase === 'setup' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#7A1C24] text-[#F1F3F5] border border-[#F1F3F5]/25 flex items-center justify-center shadow-lg shrink-0">
                <Play className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h2 className="text-lg font-black text-[#F1F3F5] leading-tight">Modo Banquillo F11</h2>
                <p className="text-[11px] text-[#E2E6EA]/75 font-bold">
                  {teamName} • 2 partes × {halfDuration} min • {isFriendly ? 'Amistoso (Todos)' : `Máx. ${MAX_OFFICIAL_CALLUP} convocados`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartMatch}
              className="px-4 py-3 rounded-2xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] border border-[#F1F3F5]/25 font-black text-xs tracking-wide flex items-center gap-1.5 shadow-lg active:scale-95 transition shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              COMENZAR PARTIDO
            </button>
          </div>

          <div className="bg-slate-900 border border-[#E2E6EA]/15 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div>
                <div className="text-xs font-black text-[#F1F3F5]">Partido Amistoso</div>
                <div className="text-[11px] text-slate-400">
                  {isFriendly
                    ? 'Juegan todos sin límite de convocatoria ni suma en liga'
                    : `Convocatoria limitada a ${MAX_OFFICIAL_CALLUP} jugadores`}
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleFriendly}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                  isFriendly ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {isFriendly ? 'AMISTOSO: SÍ' : 'AMISTOSO: NO'}
              </button>
            </div>

            {isFriendly ? (
              <div className="bg-amber-500/10 border border-amber-400/40 rounded-xl p-3 space-y-2.5">
                <div>
                  <label className="block text-[10px] font-black uppercase text-amber-300 mb-1">
                    Rival del Amistoso
                  </label>
                  <input
                    type="text"
                    value={rivalName}
                    onChange={(e) => setRivalName(e.target.value)}
                    placeholder="Nombre del equipo rival"
                    className="w-full bg-slate-950 border border-amber-400/50 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsHomeMatch(true)}
                    className={`py-2 rounded-xl text-xs font-black border ${
                      isHomeMatch
                        ? 'bg-[#7A1C24] border-[#F1F3F5]/30 text-[#F1F3F5]'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Jugamos en Casa
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHomeMatch(false)}
                    className={`py-2 rounded-xl text-xs font-black border ${
                      !isHomeMatch
                        ? 'bg-[#7A1C24] border-[#F1F3F5]/30 text-[#F1F3F5]'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Jugamos Fuera
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-[#7A1C24]/25 border border-[#7A1C24] rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#F1F3F5]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Partido más cercano a la fecha • {matchRound}</span>
                  </div>
                  <p className="text-sm font-black text-[#F1F3F5] mt-0.5">
                    {isHomeMatch ? `${teamName} vs ${rivalName}` : `${rivalName} vs ${teamName}`}
                  </p>
                  <p className="text-[11px] text-[#E2E6EA]/75">
                    {formatDateES(matchDate)} {matchTime ? `• ${matchTime} h` : ''} • {isHomeMatch ? 'Jugamos en Casa' : 'Jugamos Fuera'}
                  </p>
                </div>

                <select
                  value={selectedMatchId}
                  onChange={(e) => handleSelectCalendarMatch(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-[#F1F3F5] outline-none"
                >
                  {playableMatches.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.round} ({formatDateES(m.date)}): {m.opponent}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                  Fecha del Partido
                </label>
                <input
                  type="date"
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                  Hora del Partido
                </label>
                <input
                  type="time"
                  value={matchTime}
                  onChange={(e) => setMatchTime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-[#E2E6EA]/15 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-[#F1F3F5]">Convocatoria y Once Inicial</h3>
                <p className="text-xs text-slate-400">
                  {isFriendly
                    ? `Amistoso: convocados ${calledUpCount} de ${roster.length} jugadores`
                    : `Elige hasta ${MAX_OFFICIAL_CALLUP} convocados y los ${STARTER_COUNT} titulares`}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-black">
                  Conv:{' '}
                  <span
                    className={
                      isFriendly || calledUpCount === MAX_OFFICIAL_CALLUP
                        ? 'text-emerald-400'
                        : 'text-sky-400'
                    }
                  >
                    {isFriendly ? calledUpCount : `${calledUpCount}/${MAX_OFFICIAL_CALLUP}`}
                  </span>
                </div>

                <div className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-black">
                  Once:{' '}
                  <span
                    className={
                      startersCount === STARTER_COUNT ? 'text-emerald-400' : 'text-amber-400'
                    }
                  >
                    {startersCount}/{STARTER_COUNT}
                  </span>
                </div>
              </div>
            </div>

            {/* Botones rápidos de convocatoria */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleApplyLastCallup}
                className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition"
              >
                <History className="w-3.5 h-3.5 text-amber-400" />
                Copiar última convocatoria
              </button>

              {isFriendly && (
                <button
                  type="button"
                  onClick={handleSelectAllFriendly}
                  className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-black text-amber-300 flex items-center gap-1.5 transition"
                >
                  <Users className="w-3.5 h-3.5" />
                  Convocar a todos ({roster.length})
                </button>
              )}
            </div>

            <div className="space-y-2">
              {sortedSetupRoster.map((player) => {
                const isBlockedByLimit =
                  !player.isCalledUp && !isFriendly && calledUpCount >= MAX_OFFICIAL_CALLUP;

                return (
                  <div
                    key={player.id}
                    className={`flex items-center justify-between p-2.5 rounded-xl border transition ${
                      player.isCalledUp
                        ? 'bg-slate-950 border-slate-800'
                        : isBlockedByLimit
                        ? 'bg-slate-950/20 border-slate-900 opacity-35'
                        : 'bg-slate-950/30 border-slate-900 opacity-55'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCallUp(player.id)}
                      className="flex items-center gap-3 text-left flex-1"
                    >
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
                          player.isCalledUp
                            ? 'bg-[#7A1C24] border-[#F1F3F5]/40 text-[#F1F3F5]'
                            : 'border-slate-700 bg-slate-900'
                        }`}
                      >
                        {player.isCalledUp && <Check className="w-4 h-4 stroke-[3]" />}
                      </div>
                      <span className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center font-black text-[#F1F3F5] text-xs">
                        #{player.number}
                      </span>
                      <div>
                        <div className="font-bold text-[#F1F3F5] text-sm">{player.name}</div>
                        <div className="text-[11px] text-slate-400">{player.position}</div>
                      </div>
                    </button>

                    {player.isCalledUp && (
                      <button
                        type="button"
                        onClick={() => toggleStarter(player.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition ${
                          player.isStarter
                            ? 'bg-[#7A1C24] text-[#F1F3F5] border border-[#F1F3F5]/30'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {player.isStarter ? 'Titular' : 'Banquillo'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {phase === 'live' && (
        <div className="space-y-3.5">
          {/* Pestañas superiores de Jugadas ABP */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => addTeamStat('abpRecibida', 'Jugada ABP recibida')}
              className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-rose-950/50 border border-rose-500/35 text-rose-200 font-black text-[11px] flex items-center justify-between"
            >
              <span>ABP RECIBIDAS</span>
              <span className="px-2 py-0.5 rounded-lg bg-rose-600/30 text-rose-300 tabular-nums">
                {abpConceded}
              </span>
            </button>

            <button
              type="button"
              onClick={() => addTeamStat('abpRealizada', 'Jugada ABP realizada')}
              className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-emerald-950/50 border border-emerald-500/35 text-emerald-200 font-black text-[11px] flex items-center justify-between"
            >
              <span>ABP REALIZADAS</span>
              <span className="px-2 py-0.5 rounded-lg bg-emerald-600/30 text-emerald-300 tabular-nums">
                {abpWon}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 bg-slate-900/90 border border-emerald-500/30 rounded-xl px-3 py-2 text-[11px]">
            <span className="flex items-center gap-1.5 font-bold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Sigue activo al cambiar de ventana y autoguardado en marcha</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setShowDiscardConfirmModal(true);
              }}
              className="text-rose-400 hover:text-rose-300 font-black underline shrink-0"
            >
              Nuevo / Descartar
            </button>
          </div>

          <div className="bg-slate-900 border border-[#E2E6EA]/15 rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCountDownMode(!countDownMode)}
                  className="text-left flex-1"
                >
                  <div className="text-[10px] font-black text-slate-400 uppercase">
                    {PERIODS[periodIndex]} • {isFriendly ? 'Amistoso' : matchRound}
                  </div>
                  <div
                    className={`text-3xl font-black tabular-nums leading-none mt-1 ${
                      isOvertime ? 'text-amber-400' : isRunning ? 'text-emerald-400' : 'text-[#F1F3F5]'
                    }`}
                  >
                    {isOvertime ? `+${formatTime(periodSeconds - totalPeriodSeconds)}` : formatTime(displaySeconds)}
                  </div>
                </button>

                <div className="flex flex-col gap-1 ml-2">
                  <button
                    type="button"
                    onClick={() => setPeriodSeconds((s) => Math.max(0, s + (countDownMode ? -60 : 60)))}
                    className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-black text-[#F1F3F5]"
                  >
                    +1m
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeriodSeconds((s) => Math.max(0, s + (countDownMode ? 60 : -60)))}
                    className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-black text-slate-400"
                  >
                    -1m
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsRunning(!isRunning)}
                className={`h-20 px-4 rounded-xl font-black text-xs flex flex-col items-center justify-center gap-1 shadow-lg shrink-0 ${
                  isRunning
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-[#7A1C24] text-[#F1F3F5] border border-[#F1F3F5]/25'
                }`}
              >
                {isRunning ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
                <span>{isRunning ? 'PAUSAR' : periodSeconds === 0 && periodIndex === 0 ? 'INICIO PARTIDO' : 'REANUDAR'}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <div className="py-2 px-2 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center">
                <span className="text-[9px] font-black uppercase text-slate-400">Cambios libres</span>
                <span className="text-xs font-black text-emerald-400">{subsUsed}</span>
              </div>

              <button
                type="button"
                onClick={() => handlePeriodControl(1)}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-black border flex flex-col items-center justify-center gap-0.5 ${
                  periodIndex === 1
                    ? 'bg-blue-600 border-blue-400 text-white'
                    : 'bg-slate-950 border-slate-800 text-[#E2E6EA]'
                }`}
              >
                <Pause className="w-3.5 h-3.5" />
                <span>DESCANSO</span>
              </button>

              <button
                type="button"
                onClick={() => handlePeriodControl(2)}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-black border flex flex-col items-center justify-center gap-0.5 ${
                  periodIndex === 2
                    ? 'bg-[#7A1C24] border-[#F1F3F5]/40 text-[#F1F3F5]'
                    : 'bg-slate-950 border-slate-800 text-[#F1F3F5]'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>INICIO 2ª PARTE</span>
              </button>
            </div>

            {/* Estadísticas generales arriba */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <button
                type="button"
                onClick={() => addTeamStat('cornerRecibido', 'Córner recibido')}
                className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left"
              >
                <div className="text-[9px] font-black uppercase text-slate-400">Córner recibido</div>
                <div className="text-base font-black text-amber-300 tabular-nums">{cornersConceded}</div>
              </button>

              <button
                type="button"
                onClick={() => addTeamStat('cornerRealizado', 'Córner realizado')}
                className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left"
              >
                <div className="text-[9px] font-black uppercase text-slate-400">Córner realizado</div>
                <div className="text-base font-black text-emerald-400 tabular-nums">{cornersWon}</div>
              </button>

              <button
                type="button"
                onClick={() => addTeamStat('disparoRecibido', 'Disparo recibido')}
                className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left"
              >
                <div className="text-[9px] font-black uppercase text-slate-400">Disparo recibido</div>
                <div className="text-base font-black text-orange-300 tabular-nums">{shotsConceded}</div>
              </button>

              <button
                type="button"
                onClick={() => addTeamStat('disparoPuertaRecibido', 'Disparo a puerta recibido')}
                className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left"
              >
                <div className="text-[9px] font-black uppercase text-slate-400">Disparo a puerta rec.</div>
                <div className="text-base font-black text-rose-400 tabular-nums">{shotsOnTargetConceded}</div>
              </button>
            </div>

            <div className="grid grid-cols-3 items-center text-center gap-2 pt-1">
              <div>
                <span className="text-[10px] font-black uppercase text-[#E2E6EA]/75">Nosotros</span>
                <div className="font-black text-xs text-[#F1F3F5] truncate">{teamName}</div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 flex items-center justify-center gap-2">
                <span className="text-3xl font-black text-[#F1F3F5] tabular-nums">{ownScore}</span>
                <span className="text-slate-600 font-bold">-</span>
                <span className="text-3xl font-black text-slate-300 tabular-nums">{rivalScore}</span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-slate-400">Rival</span>
                <div className="font-black text-xs text-slate-200 line-clamp-2">{rivalName}</div>
              </div>
            </div>

            {/* Botones rápidos: Gol, Tiro a puerta y Tiro fuera (Acción -> Jugador) */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => openQuickActionModal('goal')}
                className="py-3 px-2 rounded-xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] border border-[#F1F3F5]/30 font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition"
              >
                <span>⚽</span>
                <span>GOL</span>
              </button>

              <button
                type="button"
                onClick={() => openQuickActionModal('shotOnTarget')}
                className="py-3 px-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-white border border-teal-400/30 font-black text-[11px] flex items-center justify-center gap-1 shadow-md active:scale-95 transition"
              >
                <span>🎯</span>
                <span>TIRO A PUERTA</span>
              </button>

              <button
                type="button"
                onClick={() => openQuickActionModal('shotTaken')}
                className="py-3 px-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white border border-indigo-400/30 font-black text-[11px] flex items-center justify-center gap-1 shadow-md active:scale-95 transition"
              >
                <span>❌</span>
                <span>TIRO FUERA</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => (events.length > 0 ? deleteEvent(events[0]) : notify('Nada que deshacer'))}
                className="py-2.5 px-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-[11px] flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Deshacer
              </button>

              <button
                type="button"
                onClick={handleRivalGoal}
                className="py-2.5 px-2 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-300 font-black text-[11px] flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                GOL RIVAL
              </button>

              <button
                type="button"
                onClick={() => handlePeriodControl(3)}
                className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-[#7A1C24] border border-slate-700 text-[#F1F3F5] font-black text-[11px] flex items-center justify-center gap-1"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                FINAL
              </button>
            </div>
          </div>

          {playerToSubOut && (
            <div className="bg-amber-500 text-slate-950 p-3 rounded-xl flex items-center justify-between gap-2">
              <span className="text-xs font-black">
                Sale #{playerToSubOut.number} {playerToSubOut.name}. Toca en el banquillo quién entra (cambios libres):
              </span>
              <button
                type="button"
                onClick={() => setPlayerToSubOut(null)}
                className="px-2.5 py-1 bg-slate-950 text-white rounded-lg text-xs font-bold shrink-0"
              >
                Cancelar
              </button>
            </div>
          )}

          {playerToMove && (
            <div className="bg-sky-500 text-slate-950 p-3 rounded-xl flex items-center justify-between gap-2">
              <span className="text-xs font-black">
                Moviendo a #{playerToMove.number} {playerToMove.name}. Toca otra posición o jugador en el campo:
              </span>
              <button
                type="button"
                onClick={() => setPlayerToMove(null)}
                className="px-2.5 py-1 bg-slate-950 text-white rounded-lg text-xs font-bold shrink-0"
              >
                Cancelar
              </button>
            </div>
          )}

          <div className="bg-slate-900 border border-[#7A1C24]/60 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-black uppercase text-[#F1F3F5]">
                  Campo F11 • Estadísticas ({courtPlayers.length}/{STARTER_COUNT})
                </span>
                <p className="text-[11px] text-slate-400">Toca jugador para mover, cambiar, tarjetas o nota</p>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {Object.keys(PITCH_FORMATIONS).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormation(fmt)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black transition ${
                      formation === fmt
                        ? 'bg-[#7A1C24] text-[#F1F3F5] border border-[#F1F3F5]/30'
                        : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden border-2 border-[#E2E6EA]/25 bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-900">
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, transparent, transparent 10%, rgba(0,0,0,0.35) 10%, rgba(0,0,0,0.35) 20%)'
                }}
              />
              <div className="absolute inset-2.5 border-2 border-[#F1F3F5]/50 pointer-events-none">
                <div className="absolute top-1/2 left-0 right-0 border-t-2 border-[#F1F3F5]/50" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-[#F1F3F5]/50" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-16 border-b-2 border-x-2 border-[#F1F3F5]/50" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-16 border-t-2 border-x-2 border-[#F1F3F5]/50" />
              </div>

              {formationSlots.map((slot, idx) => {
                const pid = pitchOrderIds[idx];
                const player = matchPlayers.find((p) => p.id === pid && p.onCourt);
                const isSelectedSubOut = player && playerToSubOut?.id === player.id;
                const isSelectedMove = player && playerToMove?.id === player.id;

                return (
                  <button
                    key={`${formation}-${idx}`}
                    type="button"
                    onClick={() => {
                      if (playerToMove) {
                        handleMoveOnPitch(idx, player);
                        return;
                      }
                      if (!player) return;
                      if (playerToSubOut) {
                        notify('Elige un jugador del banquillo para completar el cambio');
                        return;
                      }
                      openPlayerActionModal(player);
                    }}
                    style={{ top: slot.top, left: slot.left }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 active:scale-95 transition"
                  >
                    <div
                      className={`relative w-10 h-10 rounded-full flex items-center justify-center font-black text-xs shadow-lg border-2 ${
                        player
                          ? isSelectedSubOut
                            ? 'bg-amber-500 text-slate-950 border-white ring-2 ring-amber-300'
                            : isSelectedMove
                            ? 'bg-sky-500 text-slate-950 border-white ring-2 ring-sky-300'
                            : 'bg-[#7A1C24] text-[#F1F3F5] border-[#F1F3F5]'
                          : playerToMove
                          ? 'bg-sky-950/80 text-sky-200 border-dashed border-sky-300'
                          : 'bg-slate-950/60 text-slate-400 border-dashed border-[#F1F3F5]/40'
                      }`}
                    >
                      {player ? player.number : slot.label}

                      {player && (player.goals > 0 || player.assists > 0 || player.yellowCards > 0) && (
                        <div className="absolute -top-2 -right-3 flex items-center gap-0.5 text-[9px] bg-slate-950/90 px-1 rounded-full border border-[#E2E6EA]/30">
                          {player.goals > 0 && <span>⚽{player.goals}</span>}
                          {player.assists > 0 && <span>👟{player.assists}</span>}
                          {player.yellowCards > 0 && <span>🟨</span>}
                        </div>
                      )}
                    </div>

                    <span className="mt-1 px-1.5 py-0.5 rounded bg-slate-950/85 text-[#F1F3F5] text-[10px] font-bold whitespace-nowrap border border-[#E2E6EA]/20">
                      {player ? `${player.name} (${Math.floor(player.secondsPlayed / 60)}')` : slot.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900 border border-[#7A1C24]/40 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-[#F1F3F5]">En Campo ({courtPlayers.length})</span>
              <span className="text-[11px] text-slate-400">Toca jugador para mover, cambiar o nota</span>
            </div>

            <div className="space-y-2">
              {courtPlayers.map((player) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-2.5 rounded-xl border ${
                    playerToSubOut?.id === player.id ? 'bg-amber-500/20 border-amber-400' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => openPlayerActionModal(player)}
                    className="flex items-center gap-3 flex-1 text-left min-w-0"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#7A1C24] text-[#F1F3F5] border border-[#F1F3F5]/25 font-black text-base flex items-center justify-center shrink-0">
                      {player.number}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-black text-sm text-[#F1F3F5] truncate">{player.name}</span>
                        {player.goals > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                            ⚽ {player.goals}
                          </span>
                        )}
                        {player.assists > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-black">
                            👟 {player.assists}
                          </span>
                        )}
                        {(player.saves || 0) > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-black">
                            🧤 {player.saves}
                          </span>
                        )}
                        {(player.shotsTaken || 0) > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-black">
                            🎯 {player.shotsTaken}
                          </span>
                        )}
                        {(player.shotsOnTarget || 0) > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 text-[10px] font-black">
                            🥅 {player.shotsOnTarget}
                          </span>
                        )}
                        {(player.yellowCards || 0) > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-400/25 text-amber-300 text-[10px] font-black">
                            🟨 {player.yellowCards}
                          </span>
                        )}
                        {(player.redCards || 0) > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-300 text-[10px] font-black">
                            🟥 {player.redCards}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {player.note ? `📝 "${player.note}"` : player.position}
                      </div>
                    </div>
                    <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-right shrink-0">
                      <div className="text-[9px] uppercase text-slate-500 font-bold">Min</div>
                      <div className="text-xs font-black tabular-nums text-emerald-400">
                        {formatTime(player.secondsPlayed)}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => startSubstitutionFlow(player)}
                    title="Cambiar jugador"
                    className="ml-2 p-2.5 rounded-xl shrink-0 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 transition"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-[#E2E6EA]/15 rounded-2xl p-3.5 space-y-2">
            <span className="text-xs font-black uppercase text-slate-400 block">Banquillo ({benchPlayers.length})</span>
            <div className="space-y-1.5">
              {benchPlayers.map((player) => (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => {
                    if (playerToSubOut) completeSubstitution(player);
                    else openPlayerActionModal(player);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                    playerToSubOut
                      ? 'bg-amber-500/15 border-amber-400 hover:bg-amber-500/25'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-slate-800 text-[#F1F3F5] font-black text-xs flex items-center justify-center shrink-0">
                      #{player.number}
                    </span>
                    <div className="min-w-0">
                      <span className="font-bold text-sm text-[#F1F3F5] block truncate">{player.name}</span>
                      {player.note && (
                        <span className="text-[10px] text-amber-300/90 block truncate">📝 "{player.note}"</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-black tabular-nums text-slate-400">
                      {formatTime(player.secondsPlayed)}
                    </span>
                    {playerToSubOut && (
                      <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[11px] font-black">
                        ENTRAR
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {events.length > 0 && (
            <div className="bg-slate-900 border border-[#E2E6EA]/15 rounded-2xl p-3.5 space-y-2">
              <span className="text-xs font-black uppercase text-slate-400 block">Eventos ({events.length})</span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[#F1F3F5] font-black">
                        {ev.minuteStr}
                      </span>
                      <span className="truncate text-slate-200">{ev.description}</span>
                    </div>
                    <button type="button" onClick={() => deleteEvent(ev)} className="text-slate-500 hover:text-rose-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showExitConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border-2 border-amber-400 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#F1F3F5]">Aviso al pulsar Atrás</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  El partido sigue guardado en el teléfono. Puedes volver al partido o salir sin perder datos.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowExitConfirmModal(false)}
                className="w-full py-3 rounded-2xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] border border-[#F1F3F5]/25 font-black text-xs"
              >
                SEGUIR EN EL PARTIDO
              </button>
              <button
                type="button"
                onClick={handleSafeExitPause}
                className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-black text-xs"
              >
                SALIR MANTENIENDO EL PARTIDO GUARDADO
              </button>
            </div>
          </div>
        </div>
      )}

      {showDiscardConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border-2 border-rose-500 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div>
              <h3 className="text-base font-black text-[#F1F3F5]">¿Descartar este partido en curso?</h3>
              <p className="text-xs text-slate-300 mt-1">
                Se borrarán el marcador, los minutos y los eventos actuales que aún no hayas guardado en el acta final.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowDiscardConfirmModal(false)}
                className="py-2.5 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDiscardLiveMatch}
                className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs"
              >
                Sí, descartar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de jugador al tocarlo: sin Gol ni Asistencia, conservando resto de acciones y nota */}
      {selectedCourtPlayer && !quickActionFlow && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-slate-900 border-2 border-[#7A1C24] rounded-3xl p-5 space-y-3.5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#7A1C24] text-[#F1F3F5] border border-[#F1F3F5]/25 font-black text-lg flex items-center justify-center">
                  #{selectedCourtPlayer.number}
                </div>
                <div>
                  <h3 className="text-lg font-black text-[#F1F3F5]">{selectedCourtPlayer.name}</h3>
                  <p className="text-xs text-slate-400">Minutos: {formatTime(selectedCourtPlayer.secondsPlayed)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourtPlayerId(null)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => registerPlayerAction(selectedCourtPlayer, 'save')}
                className="col-span-2 py-2.5 px-2 rounded-2xl bg-cyan-700 text-white font-black text-xs flex items-center justify-center gap-1.5"
              >
                <span>🧤 PARADA ({selectedCourtPlayer.saves || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => registerPlayerAction(selectedCourtPlayer, 'yellowCard')}
                className="py-2.5 px-2 rounded-2xl bg-amber-400 text-slate-950 font-black text-xs flex flex-col items-center gap-0.5"
              >
                <span>🟨 AMARILLA ({selectedCourtPlayer.yellowCards || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => registerPlayerAction(selectedCourtPlayer, 'redCard')}
                className="py-2.5 px-2 rounded-2xl bg-rose-600 text-white font-black text-xs flex flex-col items-center gap-0.5"
              >
                <span>🟥 ROJA ({selectedCourtPlayer.redCards || 0})</span>
              </button>

              {selectedCourtPlayer.onCourt && (
                <button
                  type="button"
                  onClick={() => {
                    const p = selectedCourtPlayer;
                    setSelectedCourtPlayerId(null);
                    setPlayerToSubOut(null);
                    setPlayerToMove(p);
                  }}
                  className="py-2.5 px-2 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs flex items-center justify-center gap-1"
                >
                  MOVER
                </button>
              )}

              {selectedCourtPlayer.onCourt && (
                <button
                  type="button"
                  onClick={() => startSubstitutionFlow(selectedCourtPlayer)}
                  className="py-2.5 px-2 rounded-2xl bg-slate-800 border border-amber-400/50 text-amber-300 font-black text-xs flex items-center justify-center gap-1"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" /> CAMBIO
                </button>
              )}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 space-y-2">
              <label className="flex items-center gap-1.5 text-[11px] font-black uppercase text-amber-300">
                <StickyNote className="w-3.5 h-3.5" />
                Nota del jugador (Ej: perfil corporal / posición)
              </label>
              <textarea
                rows={2}
                placeholder="Escribe aquí una observación o corrección..."
                value={playerNoteDraft}
                onChange={(e) => setPlayerNoteDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:ring-2 focus:ring-amber-400 outline-none resize-none"
              />
              <button
                type="button"
                onClick={handleSavePlayerNote}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition"
              >
                GUARDAR NOTA DE {selectedCourtPlayer.name}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal rápido: Gol -> Goleador -> Asistente | Tiro a puerta -> Jugador | Tiro fuera -> Jugador */}
      {quickActionFlow && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-slate-900 border-2 border-[#7A1C24] rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="text-left">
                <span className="text-[10px] font-black uppercase text-amber-300 block">
                  {quickActionFlow === 'goal'
                    ? selectedScorer
                      ? `⚽ Gol de #${selectedScorer.number} ${selectedScorer.name}`
                      : '⚽ Registrar Gol (+1 Tiro a puerta)'
                    : quickActionFlow === 'shotOnTarget'
                    ? '🎯 Registrar Tiro a puerta'
                    : '❌ Registrar Tiro fuera'}
                </span>
                <h3 className="text-base font-black text-white mt-0.5">
                  {quickActionFlow === 'goal'
                    ? selectedScorer
                      ? '¿Quién dio la asistencia?'
                      : '¿Quién ha marcado?'
                    : '¿Quién ha tirado?'}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeQuickActionModal}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {quickActionFlow === 'goal' && !selectedScorer && (
              <div className="grid grid-cols-2 gap-2 max-h-[55vh] overflow-y-auto">
                {courtPlayers.map((player) => (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => setSelectedScorer(player)}
                    className="p-3 rounded-xl bg-slate-950 hover:bg-[#7A1C24] border border-slate-800 text-left flex items-center gap-2 transition"
                  >
                    <span className="font-black text-xs text-[#F1F3F5]">#{player.number}</span>
                    <span className="font-bold text-xs text-white truncate">{player.name}</span>
                  </button>
                ))}
              </div>
            )}

            {quickActionFlow === 'goal' && selectedScorer && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2 max-h-[45vh] overflow-y-auto">
                  {courtPlayers
                    .filter((p) => p.id !== selectedScorer.id)
                    .map((teammate) => (
                      <button
                        key={teammate.id}
                        type="button"
                        onClick={() => registerPlayerAction(selectedScorer, 'goal', teammate)}
                        className="p-3 rounded-xl bg-slate-950 hover:bg-[#7A1C24] border border-slate-800 text-left flex items-center gap-2 transition"
                      >
                        <span className="font-black text-xs text-[#F1F3F5]">#{teammate.number}</span>
                        <span className="font-bold text-xs text-white truncate">{teammate.name}</span>
                      </button>
                    ))}
                </div>

                <button
                  type="button"
                  onClick={() => registerPlayerAction(selectedScorer, 'goal', null)}
                  className="w-full py-3.5 rounded-2xl bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] border border-[#F1F3F5]/25 font-black text-sm"
                >
                  SIN ASISTENCIA
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedScorer(null)}
                  className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  Cambiar goleador
                </button>
              </div>
            )}

            {(quickActionFlow === 'shotOnTarget' || quickActionFlow === 'shotTaken') && (
              <div className="grid grid-cols-2 gap-2 max-h-[55vh] overflow-y-auto">
                {courtPlayers.map((player) => (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => registerPlayerAction(player, quickActionFlow)}
                    className={`p-3 rounded-xl bg-slate-950 border border-slate-800 text-left flex items-center gap-2 transition ${
                      quickActionFlow === 'shotOnTarget' ? 'hover:bg-teal-700' : 'hover:bg-indigo-700'
                    }`}
                  >
                    <span className="font-black text-xs text-[#F1F3F5]">#{player.number}</span>
                    <span className="font-bold text-xs text-white truncate">{player.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'summary' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-[#7A1C24] rounded-2xl p-5 text-center space-y-2">
            <span className="text-xs font-black uppercase text-[#F1F3F5]">
              Acta Final • {isFriendly ? 'Amistoso' : matchRound} {matchDate ? `• ${formatDateES(matchDate)}` : ''} {matchTime ? `(${matchTime} h)` : ''}
            </span>
            <div className="flex items-center justify-center gap-4">
              <div className="flex-1 text-right font-black text-sm text-[#F1F3F5]">{teamName}</div>
              <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-3xl font-black text-white">
                {ownScore} - {rivalScore}
              </div>
              <div className="flex-1 text-left font-black text-sm text-slate-300">{rivalName}</div>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-2 text-[11px] font-bold text-slate-300">
              <span>Convocados: {matchPlayers.length}</span>
              <span>•</span>
              <span>Córners: {cornersWon} real. / {cornersConceded} rec.</span>
              <span>•</span>
              <span>Disp. rec.: {shotsConceded} ({shotsOnTargetConceded} a puerta)</span>
              <span>•</span>
              <span>ABP: {abpWon} real. / {abpConceded} rec.</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-[#E2E6EA]/15 rounded-2xl p-4 overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[500px]">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase">
                  <th className="py-2">Jugador</th>
                  <th className="py-2 text-center">Min</th>
                  <th className="py-2 text-center">⚽</th>
                  <th className="py-2 text-center">👟</th>
                  <th className="py-2 text-center">🧤</th>
                  <th className="py-2 text-center">🎯Disp.</th>
                  <th className="py-2 text-center">🥅Puerta</th>
                  <th className="py-2 text-center">🟨</th>
                  <th className="py-2 text-center">🟥</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {[...matchPlayers]
                  .sort((a, b) => b.secondsPlayed - a.secondsPlayed)
                  .map((p) => (
                    <React.Fragment key={p.id}>
                      <tr>
                        <td className="py-2.5 font-bold text-[#F1F3F5]">
                          #{p.number} {p.name}
                        </td>
                        <td className="py-2.5 text-center font-black text-emerald-400">
                          {formatTime(p.secondsPlayed)}
                        </td>
                        <td className="py-2.5 text-center font-black">{p.goals || '-'}</td>
                        <td className="py-2.5 text-center font-bold text-blue-300">{p.assists || '-'}</td>
                        <td className="py-2.5 text-center font-bold text-cyan-300">{p.saves || '-'}</td>
                        <td className="py-2.5 text-center font-bold text-indigo-300">{p.shotsTaken || '-'}</td>
                        <td className="py-2.5 text-center font-bold text-teal-300">{p.shotsOnTarget || '-'}</td>
                        <td className="py-2.5 text-center font-bold text-amber-300">{p.yellowCards || '-'}</td>
                        <td className="py-2.5 text-center font-bold text-rose-400">{p.redCards || '-'}</td>
                      </tr>
                      {p.note && (
                        <tr>
                          <td colSpan={9} className="pb-2.5 pt-0 text-[11px] text-amber-300">
                            📝 Nota: {p.note}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleSaveToPortal}
              disabled={savingToFirebase || savedSuccess}
              className={`w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg ${
                savedSuccess
                  ? 'bg-slate-800 text-emerald-400 border border-emerald-500/40'
                  : 'bg-[#7A1C24] hover:bg-[#93222C] text-[#F1F3F5] border border-[#F1F3F5]/25'
              }`}
            >
              <Database className="w-5 h-5" />
              {savedSuccess
                ? isFriendly
                  ? '¡AMISTOSO GUARDADO (SIN SUMAR A LIGA)!'
                  : '¡GUARDADO EN RESULTADOS, PLANTILLA, ESTADÍSTICAS Y CLASIFICACIÓN!'
                : savingToFirebase
                ? 'GUARDANDO...'
                : isFriendly
                ? 'GUARDAR AMISTOSO (SIN CLASIFICACIÓN)'
                : 'GUARDAR ACTA Y ACTUALIZAR CLASIFICACIÓN'}
            </button>

            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-[#F1F3F5] font-black text-xs flex items-center justify-center gap-2"
            >
              {copiedWhatsApp ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copiedWhatsApp ? '¡COPIADO PARA WHATSAPP!' : 'COPIAR RESUMEN PARA WHATSAPP'}
            </button>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPhase('live')}
                className="py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold"
              >
                Volver al partido
              </button>
              <button
                type="button"
                onClick={() => {
                  clearLiveBackup();
                  if (typeof onClose === 'function') onClose();
                }}
                className="py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold"
              >
                Cerrar Banquillo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
