# Feature Flags Analytics for Monotropism Questionnaire

## Overview

This implementation provides enhanced analytics capabilities by using feature flags to segment user behavior and track different aspects of the questionnaire experience.

## Available Feature Flags

### 1. **showProgressIndicator** (enabled)
- **Purpose**: Display progress indicator in questionnaire
- **Analytics Value**: Track user engagement with progress visualization
- **Events**: `feature_usage`, `ui_variant`

### 2. **enableQuestionTransitions** (enabled)
- **Purpose**: Enable smooth transitions between questions
- **Analytics Value**: Compare user completion rates with/without transitions
- **Events**: `behavior_question_answered` (with timing data)

### 3. **trackDetailedDemographics** (enabled)
- **Purpose**: Track detailed demographic information for analytics
- **Analytics Value**: Segment results by user demographics
- **Events**: `journey_background_completed` (with detailed demographics)

### 4. **showFactorBreakdown** (enabled)
- **Purpose**: Show detailed factor breakdown in results
- **Analytics Value**: Track user engagement with detailed results
- **Events**: `journey_questionnaire_completed` (with factor scores)

### 5. **trackQuestionTiming** (disabled by default)
- **Purpose**: Track time spent on each question
- **Analytics Value**: Identify difficult questions, optimize UX
- **Events**: `behavior_question_answered` (with `timeTaken` field)

### 6. **useSimplifiedInterface** (disabled by default)
- **Purpose**: A/B test simplified interface design
- **Analytics Value**: Compare completion rates between interfaces
- **Events**: `ui_variant`, `feature_usage`

## Analytics Events Generated

### Journey Tracking
- `journey_component_loaded` - When questionnaire loads
- `journey_started` - When user begins questionnaire
- `journey_background_completed` - When demographics are completed
- `journey_questionnaire_completed` - When all questions are answered
- `journey_restart` - When user restarts the questionnaire

### Behavior Tracking
- `behavior_question_answered` - Each question response (with optional timing)

### Feature Usage Tracking
- `feature_usage` - Tracks which features are enabled/disabled

### UI Variant Tracking
- `ui_variant` - Tracks different interface variations

## How to Use for Analytics Insights

### 1. **User Segmentation**
Use feature flags to create cohorts:
- Users with timing tracking enabled vs. disabled
- Users with simplified interface vs. standard interface
- Users with detailed demographics tracking

### 2. **A/B Testing**
Toggle flags to test:
```javascript
// To enable timing tracking for 50% of users
trackQuestionTiming: {
  enabled: Math.random() < 0.5
}
```

### 3. **Conversion Funnel Analysis**
Track completion rates across different flag combinations:
- Introduction → Background → Questionnaire → Results
- Compare dropout rates with different UX variations

### 4. **Performance Optimization**
- Use timing data to identify slow questions
- Compare completion rates with/without transitions
- Analyze engagement with detailed results

## Implementation Details

### Flag Configuration
Flags are configured in `src/flags.ts` and can be easily toggled:
```javascript
export const questionnaireFlags = {
  trackQuestionTiming: {
    key: 'track-question-timing',
    enabled: false  // Change to true to enable
  }
}
```

### DOM Integration
Flags are automatically emitted to the DOM for Vercel Web Analytics:
```html
<div id="vercel-flags" data-flags='{"show-progress-indicator":true,...}'>
```

### Analytics Integration
All events include flag context automatically:
```javascript
track('questionnaire_completed', { score: 45 }, { 
  flags: ['show-progress-indicator', 'enable-question-transitions'] 
});
```

## Benefits Over Basic Analytics

1. **Richer Context**: Every event includes feature flag context
2. **User Segmentation**: Analyze behavior across different user experiences
3. **A/B Testing**: Easy to implement and measure feature variations
4. **Performance Insights**: Optional timing data for UX optimization
5. **Privacy Compliant**: Flags can control what data is collected

## Next Steps

1. **Monitor Usage**: Check Vercel Analytics dashboard for flag-segmented data
2. **Experiment**: Toggle flags to run A/B tests
3. **Optimize**: Use timing data to identify UX improvements
4. **Scale**: Add more flags for additional features or tests
