import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trophy, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function MatchResult() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [resultData, setResultData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResult();
  }, []);

  const loadResult = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    
    try {
      const response = await axios.post(
  `${API_BASE_URL}/match/complete/${matchId}?oyuncu_id=${oyuncuId}`
);

      setResultData(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Maç sonuçları yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">MAÇ SONUÇLARI HAZIRLANYOR...</div>
      </div>
    );
  }

  if (!resultData) return null;

  const { rating, goller, asistler, yeni_basarilar, hoca_guveni, kulup_statusu } = resultData;
  const isGoodPerformance = rating >= 7.5;

  return (
    <div className="min-h-screen p-6" data-testid="match-result-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Result Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            {isGoodPerformance ? (
              <Trophy className="w-20 h-20 text-yellow-400 animate-bounce" strokeWidth={3} />
            ) : (
              <TrendingUp className="w-20 h-20 text-blue-400" strokeWidth={3} />
            )}
          </div>
          <h1 className="text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-400">
            MAÇ SONUCU
          </h1>
        </div>

        {/* Stats Card */}
        <Card className={`p-8 text-center border-2 ${isGoodPerformance ? 'bg-gradient-to-br from-yellow-500/20 to-orange-600/20 border-yellow-500/50' : 'bg-gradient-to-br from-blue-500/20 to-purple-600/20 border-blue-500/50'}`}>
          <div className="space-y-4">
            <div>
              <div className="text-7xl font-anton text-yellow-400" data-testid="match-rating">{rating}</div>
              <div className="text-xl font-outfit text-slate-300">Rating</div>
            </div>
            <div className="flex justify-center gap-8 text-2xl font-outfit">
              <div>
                <span className="font-anton text-white" data-testid="match-goals">{goller}</span>
                <span className="text-slate-400 ml-2">Gol</span>
              </div>
              <div>
                <span className="font-anton text-white" data-testid="match-assists">{asistler}</span>
                <span className="text-slate-400 ml-2">Asist</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Career Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="bg-gradient-to-r from-green-500/20 to-green-600/20 border-green-500/50 p-6">
            <h3 className="text-lg font-anton uppercase text-green-400 mb-2">Hocanın Güveni</h3>
            <div className="text-4xl font-anton text-white">{hoca_guveni}/100</div>
          </Card>
          
          <Card className="bg-gradient-to-r from-purple-500/20 to-purple-600/20 border-purple-500/50 p-6">
            <h3 className="text-lg font-anton uppercase text-purple-400 mb-2">Kulüp Statüsü</h3>
            <div className="text-2xl font-anton text-white uppercase">{kulup_statusu}</div>
          </Card>
        </div>

        {/* Achievements */}
        {yeni_basarilar && yeni_basarilar.length > 0 && (
          <Card className="bg-gradient-to-r from-yellow-500/20 to-orange-600/20 border-yellow-500/50 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Trophy className="w-8 h-8 text-yellow-400" />
              <h3 className="text-xl font-anton uppercase text-yellow-400">Yeni Başarılar!</h3>
            </div>
            <div className="space-y-2">
              {yeni_basarilar.map((achievement, idx) => (
                <div key={idx} className="font-outfit text-slate-200">
                  🏆 {achievement.baslik}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Info Message */}
        <Card className="bg-slate-800/90 border-slate-600 p-4 text-center">
          <p className="text-sm font-outfit text-slate-300">
            💬 Yorumlar ve tepkiler için <span className="text-cyan-400 font-bold">Sosyal Medya</span> sayfasını ziyaret edin!
          </p>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => navigate('/career-hub')}
            className="arcade-btn bg-green-500 hover:bg-green-600 text-white text-xl py-6 border-b-4 border-green-700"
            data-testid="back-to-career-btn"
          >
            Kariyere Dön
          </Button>
          <Button
            onClick={() => navigate('/league')}
            className="arcade-btn bg-yellow-500 hover:bg-yellow-600 text-white text-xl py-6 border-b-4 border-yellow-700"
          >
            Lig Tablosu
          </Button>
        </div>
      </div>
    </div>
  );
}
