import React from 'react';
import {
  LiveLocationData,
  LocationPermissionState,
  formatAccuracyMeters,
  formatCoordPair,
  getLocationPermissionInfo,
} from '../utils/havenLogic';
import { LocationPinIcon, SettingsIcon } from './Icons';

interface LocationCardProps {
  permission: LocationPermissionState;
  tracking: boolean;
  requesting: boolean;
  location: LiveLocationData | null;
  introAnim: boolean;
  onRequestAccess: () => void;
  onToggleTracking: () => void;
  onOpenSetup: () => void;
}

export const LocationCard: React.FC<LocationCardProps> = ({
  permission,
  tracking,
  requesting,
  location,
  introAnim,
  onRequestAccess,
  onToggleTracking,
  onOpenSetup,
}) => {
  const info = getLocationPermissionInfo(permission, tracking, Boolean(location));
  const dotColor =
    info.tone === 'live'
      ? '#7ee8d0'
      : info.tone === 'denied'
      ? '#ff8e72'
      : 'rgba(255,255,255,0.5)';

  return (
    <section
      aria-label="Real-time location"
      className={`haven-location glass-pill ${
        introAnim ? 'intro-anim' : ''
      } p-[1.25rem] flex flex-col justify-between gap-[0.7rem]`}
    >
      {/* Top row: pin badge + status + setup trigger */}
      <div className="location-head flex items-center justify-between gap-[0.45rem]">
        <button
          type="button"
          data-testid="location-setup-btn"
          aria-label="Open location setup"
          title="Location & GPS setup"
          onClick={onOpenSetup}
          className="relative w-[3.2rem] h-[3.2rem] rounded-full flex items-center justify-center text-[#163832] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] cursor-pointer hover:scale-105 transition-transform"
          style={{ background: 'var(--grad)' }}
        >
          <LocationPinIcon className="w-[1.6rem] h-[1.6rem]" />
        </button>

        <div className="location-status flex items-center gap-[0.4rem] min-w-0 flex-1 justify-end">
          <span
            className={`w-[0.6rem] h-[0.6rem] rounded-full shrink-0 ${
              info.tone === 'live' ? 'live-dot' : ''
            }`}
            style={{ background: dotColor }}
          />
          <span className="text-[1.05rem] font-semibold text-white/80 truncate tabular-nums">
            {location && tracking
              ? formatAccuracyMeters(location.accuracyM)
              : permission === 'prompt' && !location
              ? 'Needs GPS'
              : info.statusLabel}
          </span>
          <button
            type="button"
            aria-label="Location setup settings"
            onClick={onOpenSetup}
            className="w-[2.1rem] h-[2.1rem] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/75 hover:text-white shrink-0 cursor-pointer transition-colors"
          >
            <SettingsIcon className="w-[1.15rem] h-[1.15rem]" />
          </button>
        </div>
      </div>

      {/* Body & primary action */}
      {location ? (
        <div className="location-body flex flex-col gap-[0.55rem] min-w-0">
          <div className="min-w-0">
            <div className="text-[1.35rem] font-semibold text-white leading-tight truncate">
              {location.placeName ?? 'Current location'}
            </div>
            <div className="text-[1.05rem] font-medium text-white/68 tabular-nums truncate mt-[0.15rem]">
              {formatCoordPair(location.lat, location.lon)}
            </div>
          </div>

          <button
            key="location-toggle-btn"
            type="button"
            data-testid="location-toggle-btn"
            onClick={onToggleTracking}
            aria-pressed={tracking}
            className="location-cta w-full h-[2.8rem] rounded-full bg-white/14 hover:bg-white/22 border border-white/16 text-[1.15rem] font-semibold text-white cursor-pointer transition-colors whitespace-nowrap"
          >
            {tracking ? 'Live · Pause' : 'Resume GPS'}
          </button>
        </div>
      ) : permission === 'denied' || permission === 'unsupported' ? (
        <div className="location-body flex flex-col gap-[0.55rem] min-w-0">
          <div className="min-w-0">
            <div className="text-[1.3rem] font-semibold text-white leading-tight truncate">
              {permission === 'unsupported' ? 'No GPS' : 'Location off'}
            </div>
            <div className="text-[1.05rem] font-medium text-white/65 leading-snug mt-[0.15rem]">
              {permission === 'unsupported'
                ? 'Browser unsupported'
                : 'Enable in site settings'}
            </div>
          </div>

          {permission === 'denied' && (
            <button
              key="location-retry-btn"
              type="button"
              data-testid="location-retry-btn"
              onClick={onRequestAccess}
              className="location-cta w-full h-[2.8rem] rounded-full bg-white/16 hover:bg-white/24 border border-white/18 text-[1.15rem] font-semibold text-white cursor-pointer transition-colors whitespace-nowrap"
            >
              Retry access
            </button>
          )}
        </div>
      ) : (
        <div className="location-body flex flex-col gap-[0.55rem] min-w-0">
          <div className="min-w-0">
            <div className="text-[1.35rem] font-semibold text-white leading-tight truncate">
              Real-time GPS
            </div>
            <div className="text-[1.05rem] font-medium text-white/65 leading-snug mt-[0.15rem]">
              Share live position
            </div>
          </div>

          <button
            key="location-allow-btn"
            type="button"
            data-testid="location-allow-btn"
            onClick={onRequestAccess}
            disabled={requesting}
            className="location-cta w-full h-[2.9rem] rounded-full text-[1.15rem] font-semibold text-[#153832] cursor-pointer transition-transform active:scale-95 disabled:opacity-70 whitespace-nowrap"
            style={{ background: 'var(--grad)' }}
          >
            {requesting ? 'Requesting…' : 'Allow location'}
          </button>
        </div>
      )}
    </section>
  );
};
