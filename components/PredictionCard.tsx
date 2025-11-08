
import React, { useMemo } from 'react';
import { PredictionResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import SoccerBallIcon from './icons/SoccerBallIcon';

interface PredictionCardProps {
  prediction: PredictionResult;
  homeTeam: string;
  awayTeam: string;
}

const PredictionCard: React.FC<PredictionCardProps> = ({ prediction, homeTeam, awayTeam }) => {
  const COLORS = ['#10B981', '#6B7280', '#3B82F6'];
  
  const data = useMemo(() => [
    { name: `فوز ${homeTeam}`, value: prediction.probabilities.homeWin },
    { name: 'تعادل', value: prediction.probabilities.draw },
    { name: `فوز ${awayTeam}`, value: prediction.probabilities.awayWin },
  ], [prediction, homeTeam, awayTeam]);

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="14px" fontWeight="bold">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl shadow-lg p-6 md:p-8 w-full max-w-4xl mx-auto my-8 animate-fade-in-up">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-cyan-400">نتيجة المباراة المتوقعة</h2>
        <p className="text-gray-400 mt-1">{homeTeam} ضد {awayTeam}</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div className="flex flex-col items-center justify-center p-6 bg-gray-900 rounded-xl h-full">
          <p className="text-lg text-gray-300 mb-2">الفائز المتوقع</p>
          <p className="text-4xl font-bold text-white">{prediction.winner}</p>
          <hr className="w-1/3 border-gray-600 my-4" />
          <p className="text-lg text-gray-300 mb-2">النتيجة المتوقعة</p>
          <p className="text-5xl font-bold text-white tracking-wider">{prediction.predictedScore}</p>
        </div>
        
        <div className="w-full h-64 md:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ 
                  backgroundColor: 'rgba(31, 41, 55, 0.8)', 
                  borderColor: '#4B5563',
                  borderRadius: '0.75rem'
                }}
                itemStyle={{ color: '#D1D5DB' }}
              />
              <Legend iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="mt-8 pt-6 border-t border-gray-700">
        <h3 className="text-2xl font-bold text-cyan-400 mb-4">تحليل الذكاء الاصطناعي الحصري</h3>
        <p className="text-gray-300 whitespace-pre-line leading-relaxed text-justify">
          {prediction.analysis}
        </p>
      </div>
      
      {prediction.sources && prediction.sources.length > 0 && (
        <div className="mt-8 pt-6 border-t border-gray-700">
          <h3 className="text-2xl font-bold text-cyan-400 mb-4">المصادر</h3>
          <ul className="space-y-3">
            {prediction.sources.map((source, index) => (
              <li key={index} className="flex items-start">
                <span className="text-cyan-400 me-3 mt-1">&#9679;</span>
                <a 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-gray-300 hover:text-cyan-400 transition-colors duration-200 underline underline-offset-4"
                >
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PredictionCard;
