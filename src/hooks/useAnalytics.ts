import { track } from '@vercel/analytics';
import { getAllFlagKeys, getEnabledFlags, getFlagValue, emitFlagsToDOM } from '../flags';
import { useEffect } from 'react';

export const useAnalytics = () => {
  // Emit flags to DOM on initialization for Vercel Analytics
  useEffect(() => {
    emitFlagsToDOM();
  }, []);

  const trackWithFlags = (
    event: string, 
    properties: Record<string, any> = {},
    options: { includeAllFlags?: boolean; customFlags?: string[] } = {}
  ) => {
    const { includeAllFlags = true, customFlags } = options;
    
    // Get enabled flags to include in analytics
    const flagsToInclude = customFlags || (includeAllFlags ? getEnabledFlags() : []);
    const flagKeys = flagsToInclude.map(key => 
      key.replace(/([A-Z])/g, '-$1').toLowerCase()
    );
    
    // Track with flags - Vercel Analytics will automatically pick up flags from DOM
    track(event, properties, { flags: flagKeys });
  };

  const trackUserJourney = (step: string, metadata: Record<string, any> = {}) => {
    trackWithFlags(`journey_${step}`, {
      timestamp: Date.now(),
      ...metadata
    });
  };

  const trackUserBehavior = (action: string, context: Record<string, any> = {}) => {
    const timingFlag = getFlagValue('trackQuestionTiming');
    const demographicsFlag = getFlagValue('trackDetailedDemographics');
    
    trackWithFlags(`behavior_${action}`, {
      ...context,
      ...(timingFlag && { includesTiming: true }),
      ...(demographicsFlag && { includesDetailedDemographics: true })
    });
  };

  const trackFeatureUsage = (feature: string, enabled: boolean, context: Record<string, any> = {}) => {
    trackWithFlags('feature_usage', {
      feature,
      enabled,
      ...context
    });
  };

  const trackUIVariant = (component: string, variant: string, interaction?: string) => {
    trackWithFlags('ui_variant', {
      component,
      variant,
      interaction,
      timestamp: Date.now()
    });
  };

  return {
    track: trackWithFlags,
    trackUserJourney,
    trackUserBehavior,
    trackFeatureUsage,
    trackUIVariant,
    getFlagValue
  };
};
