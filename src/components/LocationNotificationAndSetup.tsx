import React from 'react';
import {
  LiveLocationData,
  LocationPermissionState,
  formatAccuracyMeters,
  formatCoordPair,
  formatRelativeUpdateAge,
  getLocationNotificationContent,
  getLocationSetupSteps,
} from '../utils/havenLogic';
import { CheckIcon, LocationPinIcon, PlusIcon } from './Icons';

interface LocationPermissionNotificationProps {
  permission: LocationPermissionState;
  dismissed: boolean;
  requesting: boolean;
  setupOpen: boolean;
  onPrimaryAction: () => void;
  onOpenSetup: () => void;
  onDismiss: () => void;
}

export const LocationPermissionNotification: React.FC<
  LocationPermissionNotificationProps
> = ({
  permission,
  dismissed,
  requesting,
  setupOpen,
  onPrimaryAction,
  onOpenSetup,
  onDismiss,
}) => {
  const banner = getLocationNotificationContent(permission, dismissed || setupOpen);
  if (!banner.visible) return null;

  const isDenied = banner.tone === 'denied';

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label="Location access notification"
      data-testid="location-permission-notification"
      className="haven-location-notice glass-pill rounded-[2.2rem] px-[1.5rem] py-[1.1rem] flex items-center justify-between gap-[1.2rem]"
    >
      <div className="flex items-center gap-[1rem] min-w-0">
        <span
          className="w-[3.4rem] h-[3.4rem] rounded-full flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]"
          style={{
            background: isDenied
              ? 'linear-gradient(135deg, #ffb4a2 0%, #ff8e72 100%)'
              : 'var(--grad)',
            color: '#163832',
          }}
        >
          <LocationPinIcon className="w-[1.7rem] h-[1.7rem]" />
        </span>

        <div className="min-w-0">
          <div className="flex items-center gap-[0.55rem]">
            <span
              className={`w-[0.65rem] h-[0.65rem] rounded-full shrink-0 ${
                isDenied ? '' : 'live-dot'
              }`}
              style={{ background: isDenied ? '#ff8e72' : '#7ee8d0' }}
            />
            <span className="text-[1.3rem] font-semibold text-white truncate">
              {banner.title}
            </span>
          </div>
          <p className="text-[1.1rem] font-medium text-white/72 leading-snug mt-[0.1rem]">
            {banner.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-[0.65rem] shrink-0">
        <button
          type="button"
          data-testid="location-notice-setup-btn"
          onClick={onOpenSetup}
          className="h-[3rem] px-[1.15rem] rounded-full bg-white/14 hover:bg-white/24 border border-white/16 text-[1.15rem] font-semibold text-white cursor-pointer transition-colors whitespace-nowrap"
        >
          {banner.setupLabel}
        </button>

        {permission !== 'unsupported' && (
          <button
            type="button"
            data-testid="location-notice-allow-btn"
            onClick={onPrimaryAction}
            disabled={requesting}
            className="h-[3rem] px-[1.25rem] rounded-full text-[1.15rem] font-semibold text-[#153832] cursor-pointer transition-transform active:scale-95 disabled:opacity-70 whitespace-nowrap"
            style={{ background: 'var(--grad)' }}
          >
            {requesting ? 'Requesting…' : banner.primaryLabel}
          </button>
        )}

        <button
          type="button"
          aria-label="Dismiss location notification"
          data-testid="location-notice-dismiss-btn"
          onClick={onDismiss}
          className="w-[2.8rem] h-[2.8rem] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/75 hover:text-white cursor-pointer transition-colors"
        >
          <PlusIcon className="w-[1.35rem] h-[1.35rem] rotate-45" />
        </button>
      </div>
    </aside>
  );
};

interface LocationSetupModalProps {
  open: boolean;
  permission: LocationPermissionState;
  tracking: boolean;
  requesting: boolean;
  location: LiveLocationData | null;
  nowMs: number;
  highAccuracy: boolean;
  autoSyncWeather: boolean;
  onClose: () => void;
  onRequestAccess: () => void;
  onToggleTracking: () => void;
  onToggleHighAccuracy: () => void;
  onToggleAutoSyncWeather: () => void;
}

export const LocationSetupModal: React.FC<LocationSetupModalProps> = ({
  open,
  permission,
  tracking,
  requesting,
  location,
  nowMs,
  highAccuracy,
  autoSyncWeather,
  onClose,
  onRequestAccess,
  onToggleTracking,
  onToggleHighAccuracy,
  onToggleAutoSyncWeather,
}) => {
  if (!open) return null;

  const steps = getLocationSetupSteps(permission, Boolean(location), tracking);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Location access setup"
      data-testid="location-setup-modal"
      className="fixed inset-0 z-[60] bg-black/45 backdrop-blur-md flex items-center justify-center p-[2rem]"
      onClick={onClose}
    >
      <div
        className="glass-pill relative w-full max-w-[44rem] rounded-[2.8rem] p-[2.2rem] flex flex-col gap-[1.5rem] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-[1rem]">
          <div className="flex items-center gap-[1rem]">
            <span
              className="w-[3.6rem] h-[3.6rem] rounded-full flex items-center justify-center text-[#163832] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]"
              style={{ background: 'var(--grad)' }}
            >
              <LocationPinIcon className="w-[1.8rem] h-[1.8rem]" />
            </span>
            <div>
              <h2 className="text-[1.9rem] font-semibold text-white leading-tight">
                Location & GPS Setup
              </h2>
              <p className="text-[1.2rem] text-white/65">
                Real-time coordinates & browser permission
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-[1.25rem] py-[0.55rem] rounded-full bg-white/14 hover:bg-white/24 text-[1.25rem] font-semibold text-white cursor-pointer"
          >
            Done
          </button>
        </div>

        {/* 3-step readiness checklist */}
        <div className="rounded-[2rem] bg-white/8 border border-white/14 p-[1.3rem] flex flex-col gap-[1rem]">
          {steps.map((step, idx) => {
            const badgeColor =
              step.status === 'done'
                ? 'bg-[#7ee8d0] text-[#153832]'
                : step.status === 'error'
                ? 'bg-[#ff8e72]/25 text-[#ffb4a2] border border-[#ff8e72]/40'
                : step.status === 'current'
                ? 'bg-white/20 text-white border border-white/30'
                : 'bg-white/10 text-white/55';

            return (
              <div key={step.id} className="flex items-start gap-[1rem]">
                <span
                  className={`w-[2.4rem] h-[2.4rem] rounded-full flex items-center justify-center text-[1.15rem] font-bold shrink-0 mt-[0.1rem] ${badgeColor}`}
                >
                  {step.status === 'done' ? (
                    <CheckIcon className="w-[1.3rem] h-[1.3rem]" />
                  ) : step.status === 'error' ? (
                    '!'
                  ) : (
                    idx + 1
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[1.35rem] font-semibold text-white leading-tight">
                    {step.title}
                  </div>
                  <div className="text-[1.15rem] text-white/68 mt-[0.15rem]">
                    {step.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live GPS telemetry card OR blocked browser help */}
        {location ? (
          <div className="rounded-[2rem] bg-white/8 border border-white/14 p-[1.3rem] flex items-center justify-between gap-[1rem]">
            <div className="min-w-0">
              <div className="flex items-center gap-[0.5rem]">
                <span
                  className={`w-[0.65rem] h-[0.65rem] rounded-full ${
                    tracking ? 'live-dot bg-[#7ee8d0]' : 'bg-white/45'
                  }`}
                />
                <span className="text-[1.45rem] font-semibold text-white truncate">
                  {location.placeName ?? 'Current location'}
                </span>
              </div>
              <div className="text-[1.15rem] font-medium text-white/75 tabular-nums mt-[0.2rem]">
                {formatCoordPair(location.lat, location.lon)}
              </div>
            </div>

            <div className="text-right shrink-0 tabular-nums">
              <div className="text-[1.35rem] font-semibold text-[#8ef0d6]">
                {formatAccuracyMeters(location.accuracyM)}
              </div>
              <div className="text-[1.1rem] text-white/62">
                {tracking
                  ? `Updated ${formatRelativeUpdateAge(location.updatedAt, nowMs)}`
                  : 'Tracking paused'}
              </div>
            </div>
          </div>
        ) : permission === 'denied' ? (
          <div className="rounded-[2rem] bg-[#ff8e72]/12 border border-[#ff8e72]/30 p-[1.3rem] flex flex-col gap-[0.45rem]">
            <div className="text-[1.35rem] font-semibold text-[#ffd1c5]">
              How to unblock location in your browser
            </div>
            <ol className="text-[1.15rem] text-white/80 leading-relaxed list-decimal pl-[1.8rem] space-y-[0.2rem]">
              <li>Click the lock or site-settings icon in the address bar.</li>
              <li>Change Location access from Block to Allow.</li>
              <li>Click Retry access below to start live GPS tracking.</li>
            </ol>
          </div>
        ) : null}

        {/* Setup options */}
        <div className="flex flex-col gap-[1rem] pt-[0.2rem]">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[1.4rem] font-semibold text-white">High-accuracy GPS</div>
              <div className="text-[1.15rem] text-white/62">
                Use hardware positioning when available
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={highAccuracy}
              aria-label="Toggle high-accuracy GPS"
              onClick={onToggleHighAccuracy}
              className={`relative w-[4.6rem] h-[2.6rem] rounded-full p-[0.28rem] cursor-pointer transition-colors duration-300 ${
                highAccuracy ? 'bg-[#7ee8d0]' : 'bg-white/20'
              }`}
            >
              <span
                className={`block w-[2.04rem] h-[2.04rem] rounded-full bg-white shadow-sm transition-transform duration-300 ${
                  highAccuracy ? 'translate-x-[2rem]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-[1.4rem] font-semibold text-white">Sync outdoor weather</div>
              <div className="text-[1.15rem] text-white/62">
                Automatically show local conditions on live GPS lock
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoSyncWeather}
              aria-label="Toggle auto sync weather"
              onClick={onToggleAutoSyncWeather}
              className={`relative w-[4.6rem] h-[2.6rem] rounded-full p-[0.28rem] cursor-pointer transition-colors duration-300 ${
                autoSyncWeather ? 'bg-[#7ee8d0]' : 'bg-white/20'
              }`}
            >
              <span
                className={`block w-[2.04rem] h-[2.04rem] rounded-full bg-white shadow-sm transition-transform duration-300 ${
                  autoSyncWeather ? 'translate-x-[2rem]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Footer action */}
        {permission !== 'unsupported' && (
          <div className="flex items-center gap-[0.8rem] pt-[0.4rem]">
            <button
              type="button"
              data-testid="location-setup-primary-btn"
              onClick={
                permission === 'granted' && location ? onToggleTracking : onRequestAccess
              }
              disabled={requesting}
              className="flex-1 h-[3.8rem] rounded-full text-[1.35rem] font-semibold text-[#153832] cursor-pointer transition-transform active:scale-[0.99] disabled:opacity-70"
              style={{ background: 'var(--grad)' }}
            >
              {requesting
                ? 'Requesting permission…'
                : permission === 'granted' && location
                ? tracking
                  ? 'Pause live GPS'
                  : 'Resume live GPS'
                : permission === 'denied'
                ? 'Retry location access'
                : 'Allow & start live GPS'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
