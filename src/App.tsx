import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ASSETS,
  LiveLocationData,
  LocationPermissionState,
  ROOM_CONFIGS,
  RailId,
  RoomId,
  RoomRuntimeState,
  TRACKS,
  advanceApplianceProgress,
  computeDimOpacity,
  computeSunGlowOpacity,
  createInitialRoomsState,
  extractReverseGeocodePlaceName,
  findNearbyScandiCityName,
  formatTempValue,
  resolvePrevTrack,
} from './utils/havenLogic';
import { ApplianceCard } from './components/ApplianceCard';
import { BrightnessSlider } from './components/BrightnessSlider';
import { CameraTile } from './components/CameraTile';
import { IconRail } from './components/IconRail';
import { LightsCard } from './components/LightsCard';
import { MusicPlayer } from './components/MusicPlayer';
import { ScenePill } from './components/ScenePill';
import { TabBar } from './components/TabBar';
import { ThermostatCard } from './components/ThermostatCard';
import { RecCursor, Toast } from './components/ToastAndCursor';
import { WeatherCard } from './components/WeatherCard';
import { InternetSpeedCard } from './components/InternetSpeedCard';
import { LocationCard } from './components/LocationCard';
import {
  LocationPermissionNotification,
  LocationSetupModal,
} from './components/LocationNotificationAndSetup';

export default function App() {
  const searchParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const recMode = searchParams.has('rec');
  const skipIntro = searchParams.get('autostart') === '1';

  const [activeRoom, setActiveRoom] = useState<RoomId>('living');
  const [activeRail, setActiveRail] = useState<RailId>('lighting');
  const [rooms, setRooms] = useState<Record<RoomId, RoomRuntimeState>>(() =>
    createInitialRoomsState()
  );

  // Intro animation state: dial sweeps 16 -> 22, brightness fills 20 -> 72
  const [introActive, setIntroActive] = useState(!skipIntro);
  const [introSettled, setIntroSettled] = useState(skipIntro);

  // Room-switch transitions
  const [cameraExpanded, setCameraExpanded] = useState(false);
  const [wipeKey, setWipeKey] = useState(0);
  const [titleRollKey, setTitleRollKey] = useState(0);
  const [roomDipping, setRoomDipping] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [cursorPreview, setCursorPreview] = useState(false);
  const [isDraggingBrightness, setIsDraggingBrightness] = useState(false);

  // Real-time Geolocation & Permission state
  const [locationPermission, setLocationPermission] = useState<LocationPermissionState>(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'prompt' : 'unsupported'
  );
  const [locationTracking, setLocationTracking] = useState(false);
  const [requestingLocation, setRequestingLocation] = useState(false);
  const [liveLocation, setLiveLocation] = useState<LiveLocationData | null>(null);
  const [locationSetupOpen, setLocationSetupOpen] = useState(false);
  const [locationNoticeDismissed, setLocationNoticeDismissed] = useState(false);
  const [highAccuracyGps, setHighAccuracyGps] = useState(true);
  const [autoSyncWeather, setAutoSyncWeather] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const watchIdRef = useRef<number | null>(null);
  const lastGeocodeKeyRef = useRef<string>('');

  // Music state (starts at 1:12 / 3:24 on Slow Bloom)
  const [trackIndex, setTrackIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(72);
  const [isPlaying, setIsPlaying] = useState(false);

  // Toast state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastKey, setToastKey] = useState(0);
  const toastTimerRef = useRef<number | null>(null);

  // ?rec deterministic clock & video stepping
  const [recEpochMs, setRecEpochMs] = useState(() => Date.now());
  const bgVideoRef = useRef<HTMLVideoElement>(null);

  // Parallax refs (updated via rAF at 0.05 lerp without React re-renders)
  const roomRef = useRef<HTMLDivElement>(null);
  const parallaxStageRef = useRef<HTMLDivElement>(null);
  const targetMouseRef = useRef({ x: 0, y: 0 });
  const currentMouseRef = useRef({ x: 0, y: 0 });

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastKey((k) => k + 1);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  // Intro dial & brightness sweep on mount
  useEffect(() => {
    if (skipIntro) return;

    // Start dial at 16 and brightness at 20 on first frame, then ease to 22 & 72
    setRooms((prev) => ({
      ...prev,
      living: {
        ...prev.living,
        dialValue: 16,
        brightness: 20,
      },
    }));

    const t1 = window.setTimeout(() => {
      setRooms((prev) => ({
        ...prev,
        living: {
          ...prev.living,
          dialValue: 22,
          brightness: 72,
        },
      }));
    }, 120);

    const t2 = window.setTimeout(() => {
      setIntroSettled(true);
      setIntroActive(false);
    }, 1600);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [skipIntro]);

  // Smooth mouse parallax (lerp 0.05) disabled on <= 900px or reduced motion
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth <= 900) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetMouseRef.current = { x: nx, y: ny };
    };

    const onMouseLeave = () => {
      targetMouseRef.current = { x: 0, y: 0 };
    };

    window.addEventListener('pointermove', onPointerMove);
    document.addEventListener('mouseleave', onMouseLeave);

    let rafId = 0;
    let lastApplied = '';
    const tick = () => {
      const mobile = window.innerWidth <= 900;
      const target = mobile ? { x: 0, y: 0 } : targetMouseRef.current;
      const cur = currentMouseRef.current;
      const dx = target.x - cur.x;
      const dy = target.y - cur.y;
      if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
        cur.x = target.x;
        cur.y = target.y;
      } else {
        cur.x += dx * 0.05;
        cur.y += dy * 0.05;
      }

      const key = mobile ? 'm' : `${cur.x.toFixed(3)},${cur.y.toFixed(3)}`;
      if (key !== lastApplied) {
        lastApplied = key;
        if (roomRef.current) {
          roomRef.current.style.transform = mobile
            ? 'scale(1.02)'
            : `scale(1.04) translate(${(cur.x * 18).toFixed(2)}px, ${(cur.y * 12).toFixed(2)}px)`;
        }
        if (parallaxStageRef.current) {
          parallaxStageRef.current.style.transform = mobile
            ? 'none'
            : `rotateY(${(cur.x * 4).toFixed(3)}deg) rotateX(${(-cur.y * 3).toFixed(3)}deg) translate(${(cur.x * -14).toFixed(2)}px, ${(cur.y * -10).toFixed(2)}px)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  // ?rec mode video clock stepping
  useEffect(() => {
    if (!recMode) return;
    let raf = 0;
    const startWall = performance.now();
    const startEpoch = Date.now();
    const step = (now: number) => {
      const epoch = startEpoch + (now - startWall);
      setRecEpochMs(epoch);
      const vid = bgVideoRef.current;
      if (vid && Number.isFinite(vid.duration) && vid.duration > 0) {
        vid.pause();
        vid.currentTime = (epoch / 1000) % vid.duration;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [recMode]);

  // Music playback 1s ticker & auto-advance
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const currentTrack = TRACKS[trackIndex];
        if (prev + 1 >= currentTrack.durationSec) {
          setTrackIndex((idx) => (idx + 1) % TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, trackIndex]);

  // Geolocation Permissions API listener
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setLocationPermission('unsupported');
      return;
    }
    let permStatus: PermissionStatus | null = null;
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((status) => {
          permStatus = status;
          const next = status.state as LocationPermissionState;
          setLocationPermission(next);
          if (next === 'granted') {
            setLocationTracking(true);
          }
          status.onchange = () => {
            const updated = status.state as LocationPermissionState;
            setLocationPermission(updated);
            if (updated === 'granted') {
              setLocationTracking(true);
            } else if (updated === 'denied') {
              setLocationTracking(false);
              setLiveLocation(null);
              setLocationNoticeDismissed(false);
            }
          };
        })
        .catch(() => {});
    }
    return () => {
      if (permStatus) permStatus.onchange = null;
    };
  }, []);

  // Update relative age ticker while location setup modal is open with a live fix
  useEffect(() => {
    if (!locationSetupOpen || !liveLocation) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(id);
  }, [locationSetupOpen, liveLocation]);

  const applyPositionFix = useCallback((pos: GeolocationPosition) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    const accuracyM = pos.coords.accuracy ?? null;
    const fallbackPlace = findNearbyScandiCityName(lat, lon);

    setLocationPermission('granted');
    setRequestingLocation(false);
    setLiveLocation((prev) => ({
      lat,
      lon,
      accuracyM,
      placeName: prev?.placeName ?? fallbackPlace,
      updatedAt: pos.timestamp || Date.now(),
    }));

    const geoKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;
    if (geoKey !== lastGeocodeKeyRef.current) {
      lastGeocodeKeyRef.current = geoKey;
      fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const place = extractReverseGeocodePlaceName(data);
          if (place) {
            setLiveLocation((prev) => (prev ? { ...prev, placeName: place } : prev));
          }
        })
        .catch(() => {});
    }
  }, []);

  // Watch real-time position when tracking is active
  useEffect(() => {
    if (!locationTracking || !('geolocation' in navigator)) {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      applyPositionFix,
      (err) => {
        setRequestingLocation(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationPermission('denied');
          setLocationTracking(false);
          setLiveLocation(null);
          setLocationNoticeDismissed(false);
          showToast('Location permission denied');
        }
      },
      { enableHighAccuracy: highAccuracyGps, maximumAge: 10000, timeout: 15000 }
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [applyPositionFix, highAccuracyGps, locationTracking, showToast]);

  const handleRequestLocationAccess = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setLocationPermission('unsupported');
      setLocationSetupOpen(true);
      showToast('Geolocation not supported in this browser');
      return;
    }
    setRequestingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        applyPositionFix(pos);
        setLocationTracking(true);
        showToast('Real-time location enabled');
      },
      (err) => {
        setRequestingLocation(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationPermission('denied');
          setLocationTracking(false);
          setLocationNoticeDismissed(false);
          showToast('Location access denied · open setup guide');
        } else {
          showToast('Unable to acquire GPS fix');
        }
      },
      { enableHighAccuracy: highAccuracyGps, timeout: 12000 }
    );
  }, [applyPositionFix, highAccuracyGps, showToast]);

  const handleToggleLocationTracking = useCallback(() => {
    const next = !locationTracking;
    setLocationTracking(next);
    showToast(next ? 'Real-time GPS resumed' : 'Real-time GPS paused');
  }, [locationTracking, showToast]);

  // Appliance 1s progress ticker (+2% per second, auto-docks at 100%)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setRooms((prev) => {
        let changed = false;
        const next: Record<RoomId, RoomRuntimeState> = { ...prev };
        (Object.keys(prev) as RoomId[]).forEach((roomId) => {
          const st = prev[roomId];
          if (!st.applianceOn) return;
          changed = true;
          const res = advanceApplianceProgress(st.applianceProgress, 2);
          if (res.completed) {
            next[roomId] = {
              ...st,
              applianceOn: false,
              applianceProgress: 0,
            };
            const cfg = ROOM_CONFIGS[roomId];
            showToast(`${cfg.applianceTitle} finished · ${cfg.applianceIdleLabel}`);
          } else {
            next[roomId] = {
              ...st,
              applianceProgress: res.progress,
            };
          }
        });
        return changed ? next : prev;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [showToast]);

  const currentConfig = ROOM_CONFIGS[activeRoom];
  const currentState = rooms[activeRoom];
  const currentTrack = TRACKS[trackIndex];

  const handleSelectRoom = (nextRoom: RoomId) => {
    if (nextRoom === activeRoom) {
      setCameraExpanded(false);
      return;
    }
    setCameraExpanded(false);
    setSettingsOpen(false);
    setWipeKey((k) => k + 1);
    setTitleRollKey((k) => k + 1);
    setRoomDipping(false);
    requestAnimationFrame(() => setRoomDipping(true));
    window.setTimeout(() => setRoomDipping(false), 480);

    // Swap active room slightly into the dark curtain wipe
    window.setTimeout(() => {
      setActiveRoom(nextRoom);
    }, 160);

    showToast(`Switched to ${ROOM_CONFIGS[nextRoom].label}`);
  };

  const handleQuickAdd = () => {
    setRooms((prev) => ({
      ...prev,
      [activeRoom]: {
        ...prev[activeRoom],
        lightsOn: true,
        brightness: currentConfig.sceneTargetBrightness,
      },
    }));
    showToast(`${currentConfig.label} synced to Favorites`);
  };

  const handleSelectRail = (rail: RailId) => {
    setActiveRail(rail);
    if (rail === 'home') {
      setCameraExpanded(false);
      setSettingsOpen(false);
      showToast('Home overview');
    } else if (rail === 'lighting') {
      setSettingsOpen(false);
      setCameraExpanded(false);
      showToast(
        `${currentConfig.lightsTitle} · ${
          currentState.lightsOn ? `${currentState.brightness}%` : 'Off'
        }`
      );
    } else if (rail === 'climate') {
      setSettingsOpen(false);
      setCameraExpanded(false);
      showToast(
        `${currentConfig.dialTitle} · ${formatTempValue(currentState.dialValue, tempUnit)}`
      );
    } else if (rail === 'security') {
      setSettingsOpen(false);
      setCameraExpanded((exp) => {
        const next = !exp;
        showToast(next ? `${currentConfig.cameraTitle} camera expanded` : 'Camera docked');
        return next;
      });
    } else if (rail === 'settings') {
      setCameraExpanded(false);
      setSettingsOpen((open) => !open);
    }
  };

  const updateActiveRoom = (patch: Partial<RoomRuntimeState>) => {
    setRooms((prev) => ({
      ...prev,
      [activeRoom]: {
        ...prev[activeRoom],
        ...patch,
      },
    }));
  };

  const handleActivateScene = () => {
    updateActiveRoom({
      lightsOn: true,
      brightness: currentConfig.sceneTargetBrightness,
      dialOn: true,
      dialValue: currentConfig.sceneTargetTemp,
    });
    setIsPlaying(true);
    showToast(
      `${currentConfig.sceneName} scene · lights ${currentConfig.sceneTargetBrightness}%, ${formatTempValue(
        currentConfig.sceneTargetTemp,
        tempUnit
      )}, music on`
    );
  };

  const handlePrevTrack = () => {
    const res = resolvePrevTrack(trackIndex, elapsedSec, TRACKS.length);
    setTrackIndex(res.nextIndex);
    setElapsedSec(res.nextElapsed);
    if (!res.restarted) {
      showToast(`Playing ${TRACKS[res.nextIndex].title}`);
    }
  };

  const handleNextTrack = () => {
    const nextIdx = (trackIndex + 1) % TRACKS.length;
    setTrackIndex(nextIdx);
    setElapsedSec(0);
    showToast(`Playing ${TRACKS[nextIdx].title}`);
  };

  const dimOpacity = computeDimOpacity(currentState.brightness, currentState.lightsOn);
  const sunGlowOpacity = computeSunGlowOpacity(
    currentState.brightness,
    currentState.lightsOn
  );

  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      {/* #room full-bleed backdrop */}
      <div
        id="room"
        ref={roomRef}
        className={!introSettled && introActive ? 'intro-anim' : ''}
      >
        {/* Room still behind video */}
        <img
          src={ASSETS.roomStill}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Full-screen looping Kling 4 video */}
        <video
          ref={bgVideoRef}
          src={ASSETS.roomVideo}
          poster={ASSETS.roomStill}
          autoPlay={!recMode}
          loop
          muted
          playsInline
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* 1. Soft-light sun glow */}
        <div
          aria-hidden="true"
          className="room-sunglow"
          style={{
            opacity: sunGlowOpacity,
            transition: isDraggingBrightness ? 'opacity 0.08s linear' : 'opacity 1s var(--out)',
          }}
        />
        {/* 2. Edge vignette */}
        <div aria-hidden="true" className="room-vignette" />
        {/* 3. Dim layer #1b1a14 */}
        <div
          aria-hidden="true"
          data-testid="room-dim-layer"
          className="room-dim"
          style={{
            opacity: dimOpacity,
            transition: isDraggingBrightness ? 'opacity 0.08s linear' : 'opacity 1s var(--out)',
          }}
        />
      </div>

      {/* Spatial 3D Stage */}
      <main className="haven-stage">
        <div ref={parallaxStageRef} className="haven-parallax-layer">
          {/* Floating Internet Speed Card */}
          <InternetSpeedCard
            introAnim={introActive}
            onSpeedTested={(sp) =>
              showToast(
                `Internet · ${sp.downloadMbps} Mbps down · ${sp.uploadMbps} Mbps up · ${sp.pingMs} ms`
              )
            }
          />

          {/* Top pill Tab Bar */}
          <TabBar
            activeRoom={activeRoom}
            onSelectRoom={handleSelectRoom}
            onQuickAdd={handleQuickAdd}
            introAnim={introActive}
          />

          {/* Floating Scandinavian Outdoor Weather Card */}
          <WeatherCard
            unit={tempUnit}
            introAnim={introActive}
            liveLocation={liveLocation}
            autoSyncLocation={autoSyncWeather}
            onCityChange={(city) =>
              showToast(
                `Outdoor · ${city.name} ${formatTempValue(city.tempC, tempUnit)}, ${city.windKmh} km/h ${city.windDir}`
              )
            }
          />

          {/* Floating Real-Time Location & Permission Card */}
          <LocationCard
            permission={locationPermission}
            tracking={locationTracking}
            requesting={requestingLocation}
            location={liveLocation}
            introAnim={introActive}
            onRequestAccess={handleRequestLocationAccess}
            onToggleTracking={handleToggleLocationTracking}
            onOpenSetup={() => setLocationSetupOpen(true)}
          />

          {/* Location Access Permission Notification Banner (shown on mobile inside flow, fixed bottom-right on desktop) */}
          <LocationPermissionNotification
            permission={locationPermission}
            dismissed={locationNoticeDismissed}
            requesting={requestingLocation}
            setupOpen={locationSetupOpen}
            onPrimaryAction={handleRequestLocationAccess}
            onOpenSetup={() => setLocationSetupOpen(true)}
            onDismiss={() => setLocationNoticeDismissed(true)}
          />

          {/* Left slim Icon Rail */}
          <IconRail
            activeRail={activeRail}
            onSelectRail={handleSelectRail}
            introAnim={introActive}
          />

          {/* Main floating glass Window */}
          <div
            className={`haven-window glass ${introActive ? 'intro-anim' : ''} ${
              roomDipping ? 'room-dipping' : ''
            }`}
          >
            <CameraTile
              room={currentConfig}
              expanded={cameraExpanded}
              onToggleExpand={() => setCameraExpanded((e) => !e)}
              wipeKey={wipeKey}
              recMode={recMode}
              recEpochMs={recEpochMs}
            />

            <ThermostatCard
              room={currentConfig}
              value={currentState.dialValue}
              isOn={currentState.dialOn}
              unit={tempUnit}
              titleRollKey={titleRollKey}
              introAnimateFromMin={!skipIntro}
              onChangeValue={(val) => updateActiveRoom({ dialValue: val, dialOn: true })}
              onCommitValue={(val) =>
                showToast(
                  `${currentConfig.dialTitle} set to ${formatTempValue(val, tempUnit)}`
                )
              }
              onTogglePower={() => {
                const next = !currentState.dialOn;
                updateActiveRoom({ dialOn: next });
                showToast(`${currentConfig.dialTitle} ${next ? 'on' : 'off'}`);
              }}
              onSettingsClick={() => setSettingsOpen((o) => !o)}
            />

            <ScenePill
              room={currentConfig}
              titleRollKey={titleRollKey}
              onActivateScene={handleActivateScene}
            />

            <ApplianceCard
              room={currentConfig}
              isOn={currentState.applianceOn}
              progress={currentState.applianceProgress}
              titleRollKey={titleRollKey}
              onToggle={() => {
                const next = !currentState.applianceOn;
                updateActiveRoom({
                  applianceOn: next,
                  applianceProgress: next ? Math.max(2, currentState.applianceProgress) : 0,
                });
                showToast(
                  next
                    ? `${currentConfig.applianceTitle} started`
                    : `${currentConfig.applianceTitle} ${currentConfig.applianceIdleLabel.toLowerCase()}`
                );
              }}
            />

            <LightsCard
              room={currentConfig}
              lightsOn={currentState.lightsOn}
              brightness={currentState.brightness}
              titleRollKey={titleRollKey}
              onToggle={() => {
                const next = !currentState.lightsOn;
                updateActiveRoom({ lightsOn: next });
                showToast(`${currentConfig.lightsTitle} ${next ? 'on' : 'off'}`);
              }}
            />

            <BrightnessSlider
              brightness={currentState.brightness}
              lightsOn={currentState.lightsOn}
              onChangeBrightness={(val) => updateActiveRoom({ brightness: val })}
              onCommitBrightness={(val) => showToast(`Brightness set to ${val}%`)}
              onDraggingChange={setIsDraggingBrightness}
            />

            <MusicPlayer
              track={currentTrack}
              trackIndex={trackIndex}
              elapsedSec={elapsedSec}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onPrev={handlePrevTrack}
              onNext={handleNextTrack}
              onSeek={(sec) => setElapsedSec(sec)}
            />

            {/* Compact Preferences Overlay when Settings clicked */}
            {settingsOpen && (
              <div
                role="dialog"
                aria-label="Dashboard preferences"
                className="absolute inset-0 z-50 rounded-[4.2rem] bg-black/35 backdrop-blur-md flex items-center justify-center p-[2.4rem]"
                onClick={() => setSettingsOpen(false)}
              >
                <div
                  className="glass-pill w-full max-w-[38rem] rounded-[2.8rem] p-[2.4rem] flex flex-col gap-[1.8rem]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-[2rem] font-semibold text-white">Preferences</h2>
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(false)}
                      className="px-[1.2rem] py-[0.5rem] rounded-full bg-white/14 hover:bg-white/24 text-[1.3rem] font-semibold text-white cursor-pointer"
                    >
                      Done
                    </button>
                  </div>

                  <div className="flex items-center justify-between py-[0.6rem] border-b border-white/12">
                    <div>
                      <div className="text-[1.5rem] font-semibold text-white">
                        Temperature unit
                      </div>
                      <div className="text-[1.25rem] text-white/62">
                        Applies across all rooms
                      </div>
                    </div>
                    <div className="flex items-center gap-[0.4rem] p-[0.35rem] rounded-full bg-white/12">
                      {(['C', 'F'] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => {
                            setTempUnit(u);
                            showToast(`Temperature unit set to °${u}`);
                          }}
                          className={`px-[1.2rem] py-[0.45rem] rounded-full text-[1.3rem] font-semibold cursor-pointer transition-colors ${
                            tempUnit === u
                              ? 'bg-white text-[#1b1d19]'
                              : 'text-white/80 hover:text-white'
                          }`}
                        >
                          °{u}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-[0.4rem]">
                    <div>
                      <div className="text-[1.5rem] font-semibold text-white">
                        Spatial cursor ring
                      </div>
                      <div className="text-[1.25rem] text-white/62">
                        Frosted pointer halo
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={recMode || cursorPreview}
                      aria-label="Toggle spatial cursor ring"
                      onClick={() => setCursorPreview((v) => !v)}
                      className={`relative w-[4.8rem] h-[2.8rem] rounded-full p-[0.3rem] cursor-pointer transition-colors duration-300 ${
                        recMode || cursorPreview ? 'bg-[#7ee8d0]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`block w-[2.2rem] h-[2.2rem] rounded-full bg-white shadow-sm transition-transform duration-300 ${
                          recMode || cursorPreview ? 'translate-x-[2rem]' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-[1rem] border-t border-white/12">
                    <div>
                      <div className="text-[1.5rem] font-semibold text-white">
                        Location access
                      </div>
                      <div className="text-[1.25rem] text-white/62 capitalize">
                        Status: {locationPermission}
                      </div>
                    </div>
                    <div className="flex items-center gap-[0.6rem]">
                      <button
                        type="button"
                        onClick={() => {
                          setSettingsOpen(false);
                          setLocationSetupOpen(true);
                        }}
                        className="px-[1.1rem] py-[0.55rem] rounded-full bg-white/10 hover:bg-white/20 text-[1.25rem] font-semibold text-white/85 hover:text-white cursor-pointer"
                      >
                        Setup
                      </button>
                      <button
                        type="button"
                        onClick={
                          locationPermission === 'granted' && liveLocation
                            ? handleToggleLocationTracking
                            : handleRequestLocationAccess
                        }
                        className="px-[1.2rem] py-[0.55rem] rounded-full bg-white/14 hover:bg-white/22 text-[1.25rem] font-semibold text-white cursor-pointer"
                      >
                        {locationPermission === 'granted' && liveLocation
                          ? locationTracking
                            ? 'Pause'
                            : 'Resume'
                          : 'Allow'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <LocationSetupModal
        open={locationSetupOpen}
        permission={locationPermission}
        tracking={locationTracking}
        requesting={requestingLocation}
        location={liveLocation}
        nowMs={nowMs}
        highAccuracy={highAccuracyGps}
        autoSyncWeather={autoSyncWeather}
        onClose={() => setLocationSetupOpen(false)}
        onRequestAccess={handleRequestLocationAccess}
        onToggleTracking={handleToggleLocationTracking}
        onToggleHighAccuracy={() => {
          setHighAccuracyGps((v) => {
            const next = !v;
            showToast(next ? 'High-accuracy GPS enabled' : 'Standard GPS power mode');
            return next;
          });
        }}
        onToggleAutoSyncWeather={() => {
          setAutoSyncWeather((v) => {
            const next = !v;
            showToast(next ? 'Outdoor weather synced to GPS' : 'Manual Scandinavian weather');
            return next;
          });
        }}
      />

      <Toast message={toastMsg} toastKey={toastKey} />
      <RecCursor enabled={recMode || cursorPreview} />
    </div>
  );
}
