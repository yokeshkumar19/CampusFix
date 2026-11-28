import React, { createContext, useContext, useEffect, useState, useMemo, useRef, useCallback } from 'react';
import type { FlagsmithContextValue, ReportFormVariant } from '../types/flagsmith';
import type { IFlagsmithExperiment } from '@flagsmith/flagsmith';
import {
  initializeFlagsmith,
  identifyFlagsmithUser,
  logoutFlagsmithUser,
  recordExperimentExposure,
  recordFormConversion,
  getEnvironmentKey,
  DEFAULT_FALLBACK_VARIANT,
} from '../lib/flagsmith';
import { useAuth } from './AuthContext';

const FlagsmithContext = createContext<FlagsmithContextValue | undefined>(undefined);

const LOCAL_STORAGE_OVERRIDE_KEY = 'campusfix_flagsmith_variant_override';

export const FlagsmithProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading: authLoading } = useAuth();
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);
  const [serverVariant, setServerVariant] = useState<ReportFormVariant>(DEFAULT_FALLBACK_VARIANT);
  const [rawFeatureValue, setRawFeatureValue] = useState<string | null>(null);
  const [remoteVariantName, setRemoteVariantName] = useState<string | null>(null);
  const [experimentInfo, setExperimentInfo] = useState<IFlagsmithExperiment | null>(null);
  const [isDepartmentFilterEnabled, setIsDepartmentFilterEnabled] = useState<boolean>(true);

  // Track the last identified UID and department to cleanly detect user switches and trait updates
  const lastIdentifiedUid = useRef<string | null>(null);
  const lastIdentifiedDept = useRef<string | null>(null);

  // Clear any legacy manual overrides so Flagsmith has 100% authoritative control
  useEffect(() => {
    try {
      localStorage.removeItem(LOCAL_STORAGE_OVERRIDE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const environmentKey = useMemo(() => getEnvironmentKey(), []);

  // When Firebase user changes:
  // 1. Await Flagsmith initialization
  // 2. Identify with the stable Firebase user.uid & sync department traits
  // 3. Update assigned variant & department filter flag
  // 4. On logout, clear Flagsmith identity
  useEffect(() => {
    let mounted = true;

    async function syncIdentity() {
      // While Firebase Auth is determining auth session, initialize Flagsmith SDK in parallel
      if (authLoading) {
        await initializeFlagsmith();
        return;
      }

      const currentUid = user?.id || null;
      const currentDept = user?.department || 'Computer Science & Engineering';

      if (currentUid) {
        // Authenticated user: identify with Flagsmith to obtain user-targeted variant & traits
        if (lastIdentifiedUid.current !== currentUid || lastIdentifiedDept.current !== currentDept) {
          lastIdentifiedUid.current = currentUid;
          lastIdentifiedDept.current = currentDept;

          const traits = {
            role: user?.role || 'student',
            department: currentDept,
          };

          const result = await identifyFlagsmithUser(currentUid, traits);
          if (mounted) {
            setIsLiveConnected(result.isLive);
            setServerVariant(result.variant);
            setRawFeatureValue(result.rawValue);
            setRemoteVariantName(result.remoteVariant);
            setExperimentInfo(result.experiment);
            setIsDepartmentFilterEnabled(result.isDepartmentFilterEnabled);
            setIsLoaded(true);
          }
        }
      } else {
        // Unauthenticated or logged out: clear identity and re-init default environment flags
        if (lastIdentifiedUid.current !== null) {
          lastIdentifiedUid.current = null;
          lastIdentifiedDept.current = null;
          await logoutFlagsmithUser();
        }
        const result = await initializeFlagsmith();
        if (mounted) {
          setIsLiveConnected(result.isLive);
          setServerVariant(result.variant);
          setRawFeatureValue(result.rawValue);
          setRemoteVariantName(result.remoteVariant);
          setExperimentInfo(result.experiment);
          setIsDepartmentFilterEnabled(result.isDepartmentFilterEnabled);
          setIsLoaded(true);
        }
      }
    }

    syncIdentity();

    return () => {
      mounted = false;
    };
  }, [user?.id, user?.department, user?.role, authLoading]);

  // Variant is 100% authoritative from Flagsmith identity evaluation
  const effectiveVariant: ReportFormVariant = serverVariant;

  const handleRecordExposure = useCallback(async (userId: string) => {
    await recordExperimentExposure(userId, effectiveVariant);
  }, [effectiveVariant]);

  const handleRecordConversion = useCallback(async (userId: string, reportId?: string) => {
    await recordFormConversion(userId, effectiveVariant, reportId);
  }, [effectiveVariant]);

  const value: FlagsmithContextValue = {
    isLoaded,
    isLiveConnected,
    environmentKey: environmentKey || null,
    reportFormVariant: effectiveVariant,
    rawFeatureValue,
    remoteVariantName,
    experimentInfo,
    isDepartmentFilterEnabled,
    overrideVariant: () => {},
    activeVariantOverride: null,
    recordExposure: handleRecordExposure,
    recordConversion: handleRecordConversion,
  };

  return <FlagsmithContext.Provider value={value}>{children}</FlagsmithContext.Provider>;
};

export const useFlagsmith = (): FlagsmithContextValue => {
  const context = useContext(FlagsmithContext);
  if (!context) {
    throw new Error('useFlagsmith must be used within a FlagsmithProvider');
  }
  return context;
};
