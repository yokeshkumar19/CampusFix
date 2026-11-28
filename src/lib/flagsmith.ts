import flagsmith, { type IFlagsmithFeature } from '@flagsmith/flagsmith';
import type { ReportFormVariant, FlagsmithInitResult } from '../types/flagsmith';

export const FLAGSMITH_FEATURE_NAME = 'report_form_variant';
export const FLAGSMITH_DEPARTMENT_FILTER_FEATURE = 'filter_by_department';
export const DEFAULT_FALLBACK_VARIANT: ReportFormVariant = 'A';

/**
 * Checks if department-scoped problem filtering is enabled via Flagsmith.
 * Evaluates remote feature flags:
 * - 'filter_by_department' (primary)
 * - 'department_filter' (alias)
 * - 'restrict_by_department' (alias)
 * - 'student_department_filter' (alias)
 *
 * If the feature flag is configured in Flagsmith, its remote enabled state is strictly respected.
 * If not yet created in the Flagsmith project, it defaults to true so students are scoped immediately.
 */
export function isDepartmentFilterEnabled(): boolean {
  try {
    const allFlags = flagsmith.getAllFlags();
    const candidates = [
      'filter_by_department',
      'department_filter',
      'restrict_by_department',
      'student_department_filter',
    ];

    for (const key of candidates) {
      if (allFlags && allFlags[key] !== undefined) {
        return Boolean(allFlags[key].enabled);
      }
    }

    // Direct check via SDK hasFeature
    if (flagsmith.hasFeature('filter_by_department') || flagsmith.hasFeature('department_filter')) {
      return true;
    }

    // Default to true when student department scoping is requested
    return true;
  } catch {
    return true;
  }
}

// Strips surrounding quotes and whitespace from environment values
const cleanEnv = (val?: string): string => (val || '').replace(/^["']|["']$/g, '').trim();

// Client-side environment key is safe for browser usage (never server secrets)
export const getEnvironmentKey = (): string => {
  return cleanEnv(
    import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_ID ||
    import.meta.env.VITE_FLAGSMITH_CLIENT_KEY ||
    ''
  );
};

/**
 * Resolves the A/B variant ('A' | 'B') by inspecting the experiment-aware feature object.
 * Evaluates both the variant name (e.g. 'Version_B', 'control') and the raw value (e.g. 'B', 'A').
 */
export function resolveVariantFromFeature(feature?: IFlagsmithFeature | null): ReportFormVariant {
  if (!feature) return DEFAULT_FALLBACK_VARIANT;

  const rawVal = feature.value !== null && feature.value !== undefined ? String(feature.value).trim().toUpperCase() : '';
  const variantName = feature.variant ? String(feature.variant).trim().toUpperCase() : '';

  // Explicit Version B checks
  if (
    rawVal === 'B' ||
    rawVal === 'VERSION_B' ||
    rawVal === 'GUIDED' ||
    variantName === 'VERSION_B' ||
    variantName === 'B' ||
    variantName.includes('VERSION_B') ||
    variantName.includes('GUIDED')
  ) {
    return 'B';
  }

  // Explicit Version A checks
  if (
    rawVal === 'A' ||
    rawVal === 'VERSION_A' ||
    rawVal === 'EXPRESS' ||
    rawVal === 'SINGLE_PAGE' ||
    variantName === 'CONTROL' ||
    variantName === 'VERSION_A' ||
    variantName === 'A' ||
    variantName.includes('VERSION_A') ||
    variantName.includes('EXPRESS')
  ) {
    return 'A';
  }

  // Prefix fallbacks
  if (variantName.startsWith('B') || rawVal.startsWith('B')) return 'B';
  if (variantName.startsWith('A') || rawVal.startsWith('A')) return 'A';

  return DEFAULT_FALLBACK_VARIANT;
}

/**
 * Deterministic bucketing hash for offline / fallback mode.
 * Ensures the student user is stably and automatically assigned Version A or Version B
 * based on their authenticated user ID, completely independent of roles.
 */
export function getDeterministicOfflineVariant(userId?: string): ReportFormVariant {
  if (!userId) return DEFAULT_FALLBACK_VARIANT;
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash << 5) - hash + userId.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 2 === 0 ? 'A' : 'B';
}

/**
 * Helper to retrieve the current experiment feature object from Flagsmith's store.
 */
export function getExperimentFeature(): IFlagsmithFeature | null {
  try {
    const allFlags = flagsmith.getAllFlags();
    const key = FLAGSMITH_FEATURE_NAME.toLowerCase().replace(/ /g, '_');
    return allFlags[key] || null;
  } catch {
    return null;
  }
}

// Track singleton initialization promise so identify calls can safely await it
let initPromise: Promise<FlagsmithInitResult> | null = null;

/**
 * Initializes the Flagsmith SDK if a valid client-side environment ID is configured.
 * Configures the event pipeline (enableEvents) and flag analytics (enableAnalytics).
 */
export async function initializeFlagsmith(): Promise<FlagsmithInitResult> {
  if (initPromise) {
    return initPromise!;
  }

  initPromise = (async () => {
    const envKey = getEnvironmentKey();

    if (!envKey) {
      console.warn('[CampusFix Flagsmith] No environment ID found. Using offline fallback mode.');
      return {
        isLive: false,
        variant: DEFAULT_FALLBACK_VARIANT,
        rawValue: null,
        remoteVariant: null,
        experiment: null,
        isDepartmentFilterEnabled: true,
      };
    }

    try {
      console.log(`[CampusFix Flagsmith] Initializing SDK (Env: ${envKey.slice(0, 8)}...)...`);
      await flagsmith.init({
        environmentID: envKey,
        cacheFlags: true,
        enableAnalytics: true,
        enableEvents: true, // Enables event pipeline for $flag_exposure & custom events
        eventProcessorConfig: {
          flushInterval: 2000, // Flush buffered events every 2 seconds
        },
      });

      console.log('[CampusFix Flagsmith] SDK initialized successfully with event processor active.');

      const expFeature = getExperimentFeature();
      const resolvedVariant = resolveVariantFromFeature(expFeature);
      const deptFilter = isDepartmentFilterEnabled();

      return {
        isLive: true,
        variant: resolvedVariant,
        rawValue: expFeature?.value !== undefined && expFeature?.value !== null ? String(expFeature.value) : null,
        remoteVariant: expFeature?.variant || null,
        experiment: expFeature?.experiment || null,
        isDepartmentFilterEnabled: deptFilter,
      };
    } catch (error) {
      console.error('[CampusFix Flagsmith] SDK initialization failed:', error);
      return {
        isLive: false,
        variant: DEFAULT_FALLBACK_VARIANT,
        rawValue: null,
        remoteVariant: null,
        experiment: null,
        isDepartmentFilterEnabled: true,
      };
    }
  })();

  return initPromise!;
}

/**
 * Identifies the user in Flagsmith using their Firebase user.uid as the stable identity.
 * Explicitly awaits SDK initialization before calling identify.
 * Synchronizes user traits (department, role) to enable Flagsmith trait-based segmentation.
 */
export async function identifyFlagsmithUser(
  userId: string,
  traits?: Record<string, string | number | boolean>
): Promise<FlagsmithInitResult> {
  const envKey = getEnvironmentKey();

  if (!envKey) {
    const variant = getDeterministicOfflineVariant(userId);
    console.log(`[CampusFix Flagsmith] Offline mode: deterministic variant ${variant} assigned for UID: ${userId}`);
    return {
      isLive: false,
      variant,
      rawValue: variant,
      remoteVariant: null,
      experiment: null,
      isDepartmentFilterEnabled: true,
    };
  }

  try {
    // REQUIREMENT 3: Wait for Flagsmith initialization before calling identify
    await initializeFlagsmith();

    console.log(`[CampusFix Flagsmith] Identifying user with Firebase UID: ${userId}`, traits ? `traits: ${JSON.stringify(traits)}` : '');
    if (traits) {
      await flagsmith.identify(userId, traits);
    } else {
      await flagsmith.identify(userId);
    }
    console.log(`[CampusFix Flagsmith] Successfully identified user: ${userId}`);

    // REQUIREMENT 5: Evaluate the "report_form_variant" experiment using the experiment-aware API
    const expFeature = getExperimentFeature();
    const resolvedVariant = resolveVariantFromFeature(expFeature);
    const deptFilter = isDepartmentFilterEnabled();

    console.log(
      `[CampusFix Flagsmith] Flags evaluated for UID ${userId}: assignedVariant=${resolvedVariant}, departmentFilter=${deptFilter} ` +
      `[rawValue: ${expFeature?.value ?? 'null'}, variantName: ${expFeature?.variant ?? 'null'}, ` +
      `experiment: ${expFeature?.experiment?.name ?? 'none'}, inExperiment: ${expFeature?.experiment?.inExperiment ?? false}]`
    );

    return {
      isLive: true,
      variant: resolvedVariant,
      rawValue: expFeature?.value !== undefined && expFeature?.value !== null ? String(expFeature.value) : null,
      remoteVariant: expFeature?.variant || null,
      experiment: expFeature?.experiment || null,
      isDepartmentFilterEnabled: deptFilter,
    };
  } catch (error) {
    console.error(`[CampusFix Flagsmith] Failed to identify user ${userId} in Flagsmith:`, error);
    const variant = getDeterministicOfflineVariant(userId);
    return {
      isLive: false,
      variant,
      rawValue: null,
      remoteVariant: null,
      experiment: null,
      isDepartmentFilterEnabled: true,
    };
  }
}

/**
 * Clears the identified user in Flagsmith upon logout.
 */
export async function logoutFlagsmithUser(): Promise<void> {
  try {
    if (getEnvironmentKey()) {
      await initializeFlagsmith();
      console.log('[CampusFix Flagsmith] Clearing identified user on logout.');
      await flagsmith.logout();
      console.log('[CampusFix Flagsmith] Identity successfully cleared.');
    }
  } catch (error) {
    console.error('[CampusFix Flagsmith] Error during Flagsmith logout:', error);
  }
}

/**
 * Records the experiment exposure when the user actually sees their assigned form variant.
 * Emits the reserved $flag_exposure event using the same Firebase UID.
 */
export async function recordExperimentExposure(
  userId: string,
  variant: ReportFormVariant
): Promise<void> {
  try {
    await initializeFlagsmith();

    const expFeature = getExperimentFeature();
    const variantValue = expFeature?.variant || expFeature?.value || (variant === 'B' ? 'Version_B' : 'control');
    const experimentId = expFeature?.experiment?.id;

    console.log(
      `[CampusFix Flagsmith] Recording experiment exposure: feature=${FLAGSMITH_FEATURE_NAME}, user=${userId}, variant=${variant} (${variantValue})`
    );

    // Call experiment-aware getExperimentFlag to evaluate and trigger SDK internal exposure logic
    flagsmith.getExperimentFlag(FLAGSMITH_FEATURE_NAME);

    // Ensure explicit $flag_exposure event is dispatched for this user identity
    flagsmith.trackExposureEvent(FLAGSMITH_FEATURE_NAME, {
      identifier: userId,
      value: variantValue,
      metadata: {
        variant,
        ...(experimentId ? { experiment_id: experimentId } : {}),
      },
    });

    // Force flush events so the Flagsmith dashboard updates immediately
    await flagsmith.flushEvents();
    console.log(`[CampusFix Flagsmith] Exposure event successfully flushed to Flagsmith for user ${userId}.`);
  } catch (error) {
    console.error(`[CampusFix Flagsmith] Failed to record experiment exposure for user ${userId}:`, error);
  }
}

/**
 * Records the conversion event ("report_submitted") only after a report is successfully saved.
 * Emits custom event using the exact same Firebase UID for conversion attribution.
 */
export async function recordFormConversion(
  userId: string,
  variant: ReportFormVariant,
  reportId?: string
): Promise<void> {
  try {
    await initializeFlagsmith();

    const expFeature = getExperimentFeature();
    const experimentId = expFeature?.experiment?.id;

    console.log(
      `[CampusFix Flagsmith] Recording conversion event (report_submitted / Report Submission Conversion): user=${userId}, variant=${variant}, reportId=${reportId ?? 'N/A'}`
    );

    const eventPayloadNumeric = {
      identifier: userId,
      value: 1,
      metadata: {
        variant,
        reportId: reportId || null,
        ...(experimentId ? { experiment_id: experimentId } : {}),
      },
    };

    const eventPayloadVariant = {
      identifier: userId,
      value: variant,
      metadata: {
        variant,
        reportId: reportId || null,
        ...(experimentId ? { experiment_id: experimentId } : {}),
      },
    };

    // Emit event aliases to guarantee match with Flagsmith Metric configuration (both numeric & string variant)
    flagsmith.trackEvent('report_submitted', eventPayloadNumeric);
    flagsmith.trackEvent('report_submitted', eventPayloadVariant);
    flagsmith.trackEvent('Report Submission Conversion', eventPayloadNumeric);
    flagsmith.trackEvent('Report Submission Conversion', eventPayloadVariant);
    flagsmith.trackEvent('report_submission_conversion', eventPayloadNumeric);
    flagsmith.trackEvent('report_submission_conversion', eventPayloadVariant);
    flagsmith.trackEvent('report_submission', eventPayloadNumeric);
    flagsmith.trackEvent('report_submission', eventPayloadVariant);

    // Force flush events immediately after conversion
    await flagsmith.flushEvents();
    console.log(`[CampusFix Flagsmith] Conversion event successfully flushed to Flagsmith for user ${userId}.`);
  } catch (error) {
    console.error(`[CampusFix Flagsmith] Failed to record conversion event for user ${userId}:`, error);
  }
}

export { flagsmith };
