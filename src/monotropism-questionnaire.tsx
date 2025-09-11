import React, { useState, useEffect } from 'react';
import { ChevronRight, BookOpen, BarChart3, User } from 'lucide-react';
import { useAnalytics } from './hooks/useAnalytics';
import { calculateScore, calculateFactorScores } from './utils/calculations';
import { Introduction, Background, Questionnaire, Results } from './components';
import { ResponseValue, Responses, Demographics } from './types';
import { mqItems, questionSections, factorStructure } from './data';

const MonotropismQuestionnaire = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<Responses>({});
  const [demographics, setDemographics] = useState<Demographics>({
    autistic: null,
    adhd: null,
    age: '',
    education: ''
  });
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  
  const { trackUserJourney, trackUserBehavior, trackFeatureUsage, getFlagValue } = useAnalytics();

  // Track feature flag usage on mount
  useEffect(() => {
    // Track enabled features
    const enabledFeatures = [
      { name: 'progressIndicator', enabled: getFlagValue('showProgressIndicator') },
      { name: 'questionTransitions', enabled: getFlagValue('enableQuestionTransitions') },
      { name: 'detailedDemographics', enabled: getFlagValue('trackDetailedDemographics') },
      { name: 'factorBreakdown', enabled: getFlagValue('showFactorBreakdown') },
      { name: 'questionTiming', enabled: getFlagValue('trackQuestionTiming') },
      { name: 'simplifiedInterface', enabled: getFlagValue('useSimplifiedInterface') }
    ];
    
    enabledFeatures.forEach(({ name, enabled }) => {
      trackFeatureUsage(name, enabled);
    });
    
    trackUserJourney('component_loaded', {
      initialStep: currentStep
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleResponse = (itemId: number, value: ResponseValue) => {
    const timeTaken = Date.now() - questionStartTime;
    
    setResponses(prev => ({
      ...prev,
      [itemId]: value
    }));
    
    // Track response with timing if enabled
    const trackingData: any = {
      questionId: itemId,
      value,
      questionIndex: currentQuestionIndex,
      totalQuestions: mqItems.length
    };
    
    if (getFlagValue('trackQuestionTiming')) {
      trackingData.timeTaken = timeTaken;
    }
    
    trackUserBehavior('question_answered', trackingData);
    
    if (currentQuestionIndex < mqItems.length - 1) {
      const transitionDelay = getFlagValue('enableQuestionTransitions') ? 300 : 0;
      setTimeout(() => {
        setCurrentQuestionIndex(prev => prev + 1);
        setQuestionStartTime(Date.now());
      }, transitionDelay);
    }
  };

  

  const handleStartOver = () => {
    trackUserJourney('restart', {
      completedSteps: currentStep,
      answeredQuestions: Object.keys(responses).length
    });
    setCurrentStep(0);
    setResponses({});
    setDemographics({ autistic: null, adhd: null, age: '', education: '' });
    setCurrentQuestionIndex(0);
    setQuestionStartTime(Date.now());
  };

  const steps = [
    { title: "Introduction", icon: BookOpen },
    { title: "Background", icon: User },
    { title: "Questionnaire", icon: BarChart3 },
    { title: "Results", icon: ChevronRight }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;
              
              return (
                <div key={index} className="flex items-center">
                  <div className={`flex items-center gap-2 ${isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}`}>
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{step.title}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-16 h-px mx-4 ${isCompleted ? 'bg-green-300' : 'bg-gray-300'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="py-8">
        {currentStep === 0 && <Introduction onBegin={() => {
          trackUserJourney('started');
          setCurrentStep(1);
        }} />}
        {currentStep === 1 && (
          <Background
            demographics={demographics}
            setDemographics={setDemographics}
            onBack={() => setCurrentStep(0)}
            onContinue={() => {
              const demographicData = getFlagValue('trackDetailedDemographics') ? {
                autistic: demographics.autistic,
                adhd: demographics.adhd,
                hasAge: Boolean(demographics.age),
                hasEducation: Boolean(demographics.education)
              } : {
                hasAge: Boolean(demographics.age),
                hasEducation: Boolean(demographics.education)
              };
              
              trackUserJourney('background_completed', demographicData);
              setCurrentStep(2);
            }}
          />
        )}
        {currentStep === 2 && (
          <Questionnaire
            responses={responses}
            handleResponse={handleResponse}
            mqItems={mqItems}
            questionSections={questionSections}
            currentQuestionIndex={currentQuestionIndex}
            setCurrentQuestionIndex={setCurrentQuestionIndex}
            setCurrentStep={(step: number) => {
              if (step === 3) {
                const totalScore = calculateScore(responses, mqItems);
                const factorScores = calculateFactorScores(responses, mqItems, factorStructure);
                
                trackUserJourney('questionnaire_completed', {
                  totalScore,
                  completedQuestions: Object.keys(responses).length,
                  totalQuestions: mqItems.length,
                  ...(getFlagValue('showFactorBreakdown') && { factorScores })
                });
              }
              setCurrentStep(step);
            }}
          />
        )}
        {currentStep === 3 && (
          <Results
            totalScore={calculateScore(responses, mqItems)}
            factorScores={calculateFactorScores(responses, mqItems, factorStructure)}
            demographics={demographics}
            onStartOver={handleStartOver}
          />
        )}
      </div>
    </div>
  );
};

export default MonotropismQuestionnaire;
