import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Flag, Trophy, Target } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function NationalTeam() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [pendingMatch, setPendingMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (!oyuncuId) {
      navigate('/');
      return;
    }

    try {
      const response = await axios.get(`${API}/national-team/matches?oyuncu_id=${oyuncuId}`);
      const allMatches = response.data;
      
      const pending = allMatches.find(m => !m.oyuncu_oynanadi_mi);
      const played = allMatches.filter(m => m.oyuncu_oynanadi_mi);
      
      setPendingMatch(pending);
      setMatches(played);
    } catch (error) {
      console.error(error);
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayMatch = async (matchId) => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    setPlaying(true);

    try {
      const response = await axios.post(`${API}/national-team/play/${matchId}?oyuncu_id=${oyuncuId}`);
      const { turkiye_skor, rakip_skor, kazandi_mi, oyuncu_gol, rating, itibar_artis } = response.data;

      if (kazandi_mi) {
        toast.success(`\ud83c\uddf9\ud83c\uddf7 T\u00fcrkiye ${turkiye_skor}-${rakip_skor} Kazand\u0131! Rating: ${rating}, Gol: ${oyuncu_gol}`);
      } else {
        toast.info(`Ma\u00e7 Bitti: T\u00fcrkiye ${turkiye_skor}-${rakip_skor}. Rating: ${rating}`);
      }

      setTimeout(() => {
        loadData();
      }, 2000);
    } catch (error) {
      console.error(error);
      toast.error('Ma\u00e7 oynanamad\u0131');
    } finally {
      setPlaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">Y\u00dcKLEN\u0130YOR...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="national-team-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <Flag className="w-16 h-16 text-red-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-white">
            M\u0130LL\u0130 TAKIM
          </h1>
          <p className="text-lg font-outfit text-slate-300">\ud83c\uddf9\ud83c\uddf7 T\u00fcrkiye Milli Tak\u0131m\u0131</p>
        </div>

        {/* Pending Match */}
        {pendingMatch && (
          <Card className="bg-gradient-to-br from-red-500/20 to-white/20 border-red-500/50 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-8 h-8 text-red-400" />
              <h2 className="text-2xl font-anton uppercase text-red-400">S\u0130RADAKi MA\u00c7</h2>
            </div>
            
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-4">
                <div className="text-center">
                  <p className="text-3xl mb-2">\ud83c\uddf9\ud83c\uddf7</p>
                  <p className="text-xl font-anton text-white">T\u00fcrkiye</p>
                </div>
                <div className="text-4xl font-anton text-yellow-400">VS</div>
                <div className="text-center">
                  <p className="text-3xl mb-2">\ud83c\udf0d</p>
                  <p className="text-xl font-anton text-white">{pendingMatch.ulke_2}</p>
                </div>
              </div>

              <p className="text-sm font-outfit text-slate-300">Ma\u00e7 T\u00fcr\u00fc: {pendingMatch.mac_turu}</p>

              <Button
                onClick={() => handlePlayMatch(pendingMatch.id)}
                disabled={playing}
                className="arcade-btn bg-gradient-to-r from-red-500 to-white hover:from-red-600 hover:to-gray-100 text-white text-xl py-6 border-b-4 border-red-700"
              >
                {playing ? 'MA\u00c7 OYNANIYOR...' : 'MILLI MA\u00c7I OYNA'}
              </Button>
            </div>
          </Card>
        )}

        {/* Match History */}
        {matches.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-anton uppercase text-blue-400">MA\u00c7 GE\u00c7M\u0130\u015e\u0130</h2>
            {matches.map((match) => (
              <Card key={match.id} className="bg-slate-800/90 backdrop-blur-md border border-white/10 p-4 sm:p-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex-1">
                    <p className="text-lg font-anton text-white mb-1">
                      \ud83c\uddf9\ud83c\uddf7 T\u00fcrkiye {match.skor_1} - {match.skor_2} {match.ulke_2}
                    </p>
                    <p className="text-sm font-outfit text-slate-400">{new Date(match.tarih).toLocaleDateString('tr-TR')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-anton text-yellow-400">{match.oyuncu_rating}</p>
                    <p className="text-xs font-outfit text-slate-400">Rating</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-anton text-green-400">{match.oyuncu_gol}</p>
                    <p className="text-xs font-outfit text-slate-400">Gol</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!pendingMatch && matches.length === 0 && (
          <Card className="bg-slate-800/90 p-8 text-center">
            <Flag className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-lg font-outfit text-slate-300 mb-2">Hen\u00fcz milli tak\u0131m \u00e7a\u011fr\u0131s\u0131 almad\u0131n.</p>
            <p className="text-sm font-outfit text-slate-400">Performans\u0131n\u0131 y\u00fckselt, Level 5+ ol ve itibar kazan!</p>
          </Card>
        )}

        {/* Back Button */}
        <Button
          onClick={() => navigate('/career-hub')}
          className="w-full arcade-btn bg-slate-600 hover:bg-slate-700 text-white py-6 border-b-4 border-slate-800"
        >
          Kariyere D\u00f6n
        </Button>
      </div>
    </div>
  );
}
