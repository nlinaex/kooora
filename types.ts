
export interface Source {
  title: string;
  uri: string;
}

export interface PredictionResult {
  winner: string;
  predictedScore: string;
  probabilities: {
    homeWin: number;
    draw: number;
    awayWin: number;
  };
  analysis: string;
  sources?: Source[];
}
