import React from 'react';
import { Analytics } from '@vercel/analytics/react';
import MonotropismQuestionnaire from './monotropism-questionnaire';

function App() {
  return (
    <div className="App">
      <MonotropismQuestionnaire />
      <Analytics />
    </div>
  );
}

export default App;
