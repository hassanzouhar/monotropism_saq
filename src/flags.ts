// Simple browser-compatible feature flags for analytics segmentation
export interface FeatureFlag {
  key: string;
  description: string;
  defaultValue: boolean;
  enabled: boolean;
}

// Feature flags configuration - easily configurable for A/B testing
export const questionnaireFlags: Record<string, FeatureFlag> = {
  showProgressIndicator: {
    key: 'show-progress-indicator',
    description: 'Display progress indicator in questionnaire',
    defaultValue: true,
    enabled: true
  },
  enableQuestionTransitions: {
    key: 'enable-question-transitions', 
    description: 'Enable smooth transitions between questions',
    defaultValue: true,
    enabled: true
  },
  trackDetailedDemographics: {
    key: 'track-detailed-demographics',
    description: 'Track detailed demographic information for analytics',
    defaultValue: true,
    enabled: true
  },
  showFactorBreakdown: {
    key: 'show-factor-breakdown',
    description: 'Show detailed factor breakdown in results',
    defaultValue: true,
    enabled: true
  },
  trackQuestionTiming: {
    key: 'track-question-timing',
    description: 'Track time spent on each question',
    defaultValue: false,
    enabled: false // Start with this disabled to not overwhelm analytics
  },
  useSimplifiedInterface: {
    key: 'use-simplified-interface',
    description: 'Use simplified interface design',
    defaultValue: false,
    enabled: false // A/B test flag
  }
};

// Helper functions
export const getAllFlagKeys = () => Object.keys(questionnaireFlags);
export const getEnabledFlags = () => Object.keys(questionnaireFlags).filter(key => questionnaireFlags[key].enabled);
export const getFlagValue = (flagKey: string): boolean => questionnaireFlags[flagKey]?.enabled ?? false;

// Emit flags to DOM for Vercel Web Analytics integration
export const emitFlagsToDOM = () => {
  const flagsData = Object.entries(questionnaireFlags).reduce((acc, [key, flag]) => {
    acc[flag.key] = flag.enabled;
    return acc;
  }, {} as Record<string, boolean>);
  
  // Create or update the flags data attribute that Vercel Analytics can read
  const flagsElement = document.getElementById('vercel-flags') || document.createElement('div');
  flagsElement.id = 'vercel-flags';
  flagsElement.style.display = 'none';
  flagsElement.setAttribute('data-flags', JSON.stringify(flagsData));
  
  if (!document.getElementById('vercel-flags')) {
    document.body.appendChild(flagsElement);
  }
};
