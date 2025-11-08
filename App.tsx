
import React, { useState, useCallback } from 'react';
import { PredictionResult } from './types';
import getMatchPrediction from './services/geminiService';
import PredictionCard from './components/PredictionCard';
import SoccerBallIcon from './components/icons/SoccerBallIcon';

const App: React.FC = () => {
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePredict = useCallback(async () => {
    if (!homeTeam || !awayTeam) {
      setError('الرجاء إدخال أسماء الفريقين.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setPrediction(null);
    try {
      const result = await getMatchPrediction(homeTeam, awayTeam);
      setPrediction(result);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع.');
    } finally {
      setIsLoading(false);
    }
  }, [homeTeam, awayTeam]);
  
  const handleNewPrediction = () => {
    setPrediction(null);
    setHomeTeam('');
    setAwayTeam('');
    setError(null);
  }

  return (
    <div className="min-h-screen bg-gray-900 bg-gradient-to-br from-gray-900 to-blue-900/40 text-white p-4 sm:p-6 md:p-8 flex flex-col items-center">
      <header className="text-center mb-8 w-full max-w-4xl">
        <div className="flex justify-center items-center gap-4 mb-2">
           <SoccerBallIcon className="w-12 h-12 text-cyan-400" />
           <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
             متوقع المباريات
           </h1>
        </div>
        <p className="text-lg text-gray-300">
          احصل على توقعات دقيقة للمباريات مدعومة بتحليل الذكاء الاصطناعي
        </p>
      </header>

      <main className="w-full max-w-4xl flex-grow">
        {!prediction && (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl shadow-lg p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label htmlFor="homeTeam" className="block text-sm font-medium text-gray-300 mb-2">الفريق المضيف</label>
                <input
                  type="text"
                  id="homeTeam"
                  value={homeTeam}
                  onChange={(e) => setHomeTeam(e.target.value)}
                  placeholder="مثال: ريال مدريد"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition duration-200"
                  disabled={isLoading}
                />
              </div>
              <div>
                <label htmlFor="awayTeam" className="block text-sm font-medium text-gray-300 mb-2">الفريق الضيف</label>
                <input
                  type="text"
                  id="awayTeam"
                  value={awayTeam}
                  onChange={(e) => setAwayTeam(e.target.value)}
                  placeholder="مثال: برشلونة"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition duration-200"
                  disabled={isLoading}
                />
              </div>
            </div>
            
            <button
              onClick={handlePredict}
              disabled={isLoading || !homeTeam || !awayTeam}
              className="w-full flex items-center justify-center bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg text-lg transition duration-300 transform hover:scale-105 disabled:scale-100"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ms-1 me-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  جاري التحليل...
                </>
              ) : (
                'توقع النتيجة'
              )}
            </button>
          </div>
        )}

        {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mt-6 text-center" role="alert">
                <strong className="font-bold">خطأ!</strong>
                <span className="block sm:inline ms-2">{error}</span>
            </div>
        )}

        {prediction && (
            <>
                <PredictionCard prediction={prediction} homeTeam={homeTeam} awayTeam={awayTeam} />
                <div className="text-center mt-6">
                    <button
                        onClick={handleNewPrediction}
                        className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-lg transition duration-300"
                    >
                        توقع مباراة أخرى
                    </button>
                </div>
            </>
        )}
      </main>

      <footer className="text-center text-gray-500 text-sm mt-8 pb-4">
        <p>النتائج هي توقعات مبنية على الذكاء الاصطناعي وليست مضمونة.</p>
        <p>&copy; {new Date().getFullYear()} متوقع المباريات. جميع الحقوق محفوظة.</p>
      </footer>
    </div>
  );
};

export default App;
