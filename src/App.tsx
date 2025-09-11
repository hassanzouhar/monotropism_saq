import React from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import MonotropismQuestionnaire from './monotropism-questionnaire';

function App() {
  return (
    <div className="App">
      <MonotropismQuestionnaire />
      <Analytics />
      <SpeedInsights />
    </div>
  );
}

export default App;
