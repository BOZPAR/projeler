import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Target, Trophy, Zap } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function PreMatch() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatchData();
  }, []);

  const loadMatchData = async () => {
    try {
      const response = await axios.get(`${API}/match/pre-match/${matchId}`);
      setMatchData(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Maç bilgileri yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">YÜKLENİYOR...</div>
      </div>
    );
  }

  if (!matchData) return null;

  const { mac, ev_takim, deplasman_takim, hedefler } = matchData;

  return (
    <div className="min-h-screen flex items-center justify-center p-6" data-testid="pre-match-screen">
      <div className="max-w-3xl w-full space-y-8">
        {/* Match Title */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-pink-400">
            MAÇ ÖNCESİ
          </h1>
          <p className="text-lg font-outfit text-slate-300">Hafta {mac.hafta}</p>
        </div>

        {/* Teams */}
        <div className="grid grid-cols-3 gap-4 items-center">
          {/* Home Team */}
          <Card className="bg-slate-800/90 backdrop-blur-md border border-white/10 p-6 text-center">
            <div 
              className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl font-anton sticker-border"
              style={{ background: `linear-gradient(135deg, ${ev_takim.renk_1}, ${ev_takim.renk_2})` }}
            >
              {ev_takim.ad.charAt(0)}
            </div>
            <h2 className="text-xl font-anton uppercase text-white" data-testid="home-team-name">{ev_takim.ad}</h2>
            <p className="text-sm font-outfit text-slate-400">Güç: {ev_takim.guc}</p>
          </Card>

          {/* VS */}
          <div className="text-center">
            <div className="text-6xl font-anton text-yellow-400">VS</div>
          </div>

          {/* Away Team */}
          <Card className="bg-slate-800/90 backdrop-blur-md border border-white/10 p-6 text-center">
            <div 
              className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl font-anton sticker-border"
              style={{ background: `linear-gradient(135deg, ${deplasman_takim.renk_1}, ${deplasman_takim.renk_2})` }}
            >
              {deplasman_takim.ad.charAt(0)}
            </div>
            <h2 className="text-xl font-anton uppercase text-white" data-testid="away-team-name">{deplasman_takim.ad}</h2>
            <p className="text-sm font-outfit text-slate-400">Güç: {deplasman_takim.guc}</p>
          </Card>
        </div>

        {/* Objectives */}
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-600/20 border-purple-500/50 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Target className="w-8 h-8 text-purple-400" />
            <h2 className="text-2xl font-anton uppercase text-purple-400">Hedefler</h2>
          </div>
          <ul className="space-y-2">
            {hedefler.map((hedef, idx) => (
              <li key={idx} className="flex items-center gap-2 font-outfit text-slate-200">
                <Zap className="w-5 h-5 text-yellow-400" />
                {hedef}
              </li>
            ))}
          </ul>
        </Card>

        {/* Start Match Button */}
        <Button
          onClick={() => navigate(`/match/play/${matchId}`)}
          className="w-full arcade-btn bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white text-2xl py-8 border-b-4 border-green-700"
          data-testid="start-match-btn"
        >
          <Trophy className="mr-2 w-8 h-8" />
          MAÇI BAŞLAT
        </Button>

        <Button
          onClick={() => navigate('/career-hub')}
          variant="ghost"
          className="w-full text-slate-400 hover:text-white"
        >
          Geri Dön
        </Button>
      </div>
    </div>
  );
}
