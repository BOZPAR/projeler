import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { User, TrendingUp, Award } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function PlayerProfile() {
  const { playerId } = useParams();
  const navigate = useNavigate();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlayer();
  }, []);

  const loadPlayer = async () => {
    try {
      const response = await axios.get(`${API}/player/${playerId}`);
      setPlayer(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Oyuncu bilgileri yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (statName) => {
    try {
      await axios.post(`${API}/player/upgrade-stat?player_id=${playerId}&stat_name=${statName}`);
      toast.success(`${statName} +5 arttırıldı!`);
      loadPlayer();
    } catch (error) {
      console.error(error);
      toast.error('Stat yükseltilemedi');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">YÜKLENİYOR...</div>
      </div>
    );
  }

  if (!player) return null;

  const totalStats = player.stats.sut + player.stats.pas + player.stats.hiz + player.stats.dayaniklilik + player.stats.zihin;
  const avgRating = (totalStats / 5).toFixed(1);

  return (
    <div className="min-h-screen p-6" data-testid="player-profile">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center sticker-border">
              <User className="w-20 h-20 text-white" strokeWidth={2.5} />
            </div>
          </div>
          <h1 className="text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-pink-400">
            {player.ad} {player.soyad}
          </h1>
          <p className="text-xl font-outfit text-slate-300">#{player.forma_no} • {player.pozisyon.toUpperCase()}</p>
        </div>

        {/* Overall Rating */}
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-600/20 border-yellow-500/50 p-8 text-center">
          <div className="text-8xl font-anton text-yellow-400">{avgRating}</div>
          <div className="text-2xl font-outfit text-slate-200 mt-2">Overall Rating</div>
        </Card>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          <StatCard
            label="Şut"
            value={player.stats.sut}
            color="from-red-500 to-red-600"
            onUpgrade={() => handleUpgrade('sut')}
          />
          <StatCard
            label="Pas"
            value={player.stats.pas}
            color="from-blue-500 to-blue-600"
            onUpgrade={() => handleUpgrade('pas')}
          />
          <StatCard
            label="Hız"
            value={player.stats.hiz}
            color="from-yellow-500 to-yellow-600"
            onUpgrade={() => handleUpgrade('hiz')}
          />
          <StatCard
            label="Dayanıklılık"
            value={player.stats.dayaniklilik}
            color="from-green-500 to-green-600"
            onUpgrade={() => handleUpgrade('dayaniklilik')}
          />
          <StatCard
            label="Zihin"
            value={player.stats.zihin}
            color="from-purple-500 to-purple-600"
            onUpgrade={() => handleUpgrade('zihin')}
          />
        </div>

        {/* Level & XP */}
        <Card className="bg-slate-800/90 backdrop-blur-md border border-white/10 p-6">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-8 h-8 text-green-400" />
            <h2 className="text-2xl font-anton uppercase text-green-400">Level & XP</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-lg font-outfit text-slate-300">Level {player.level}</span>
              <Award className="w-6 h-6 text-yellow-400" />
            </div>
            <Progress value={(player.xp % 1000) / 10} className="h-4" />
            <p className="text-sm text-slate-400">{player.xp % 1000} / 1000 XP</p>
          </div>
        </Card>

        {/* Back Button */}
        <Button
          onClick={() => navigate('/career-hub')}
          className="w-full arcade-btn bg-slate-600 hover:bg-slate-700 text-white py-6 border-b-4 border-slate-800"
        >
          Kariyere Dön
        </Button>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, onUpgrade }) {
  return (
    <Card className={`bg-gradient-to-br ${color}/20 border-2 border-white/10 p-6`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-anton uppercase text-white">{label}</h3>
        <div className="text-4xl font-anton text-white">{value}</div>
      </div>
      <Progress value={value} className="h-3 mb-3" />
      <Button
        onClick={onUpgrade}
        className="w-full arcade-btn bg-white/10 hover:bg-white/20 text-white py-2 text-sm border-b-2 border-white/20"
        disabled={value >= 100}
      >
        {value >= 100 ? 'MAX' : 'Yükselt (+5)'}
      </Button>
    </Card>
  );
}
