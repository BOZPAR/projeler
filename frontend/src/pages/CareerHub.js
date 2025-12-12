import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { Dumbbell, Bed, Users, TrendingUp, Calendar, Award, Shield, Flag, User, Trophy, MessageCircle, ShoppingBag, AlertTriangle, Globe } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function CareerHub() {
  const navigate = useNavigate();
  const [careerData, setCareerData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCareerData();
  }, []);

  const loadCareerData = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (!oyuncuId) {
      navigate('/');
      return;
    }

    try {
      const response = await axios.get(`${API}/career/status?oyuncu_id=${oyuncuId}`);
      setCareerData(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Veri yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleAntrenman = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    try {
      await axios.post(`${API}/daily/choose?oyuncu_id=${oyuncuId}&aktivite=antrenman`);
      toast.success('💪 Antrenman yaptın! Form +10, Stamina -10');
      loadCareerData();
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  const handleDinlen = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    try {
      await axios.post(`${API}/daily/choose?oyuncu_id=${oyuncuId}&aktivite=dinlenme`);
      toast.success('😴 Dinlendin! Stamina +20, Form +5, Moral +10');
      loadCareerData();
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl sm:text-2xl font-anton text-blue-400 animate-pulse">YÜKLENİYOR...</div>
      </div>
    );
  }

  if (!careerData) return null;

  const { oyuncu, takim, career, sonraki_mac } = careerData;
  const totalStats = oyuncu.stats.sut + oyuncu.stats.pas + oyuncu.stats.hiz + oyuncu.stats.dayaniklilik + oyuncu.stats.zihin;
  const avgRating = (totalStats / 5).toFixed(1);

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="career-hub">
      {/* Header */}
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
        {/* Player Info Bar */}
        <div className="bg-slate-800/90 backdrop-blur-md border border-white/10 rounded-xl p-4 sm:p-6 hard-shadow">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-anton uppercase text-blue-400 truncate" data-testid="player-name">
                {oyuncu.ad} {oyuncu.soyad}
              </h1>
              <p className="text-sm sm:text-base md:text-lg font-outfit text-slate-300 truncate">{takim.ad} • Forma #{oyuncu.forma_no}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-4xl sm:text-5xl font-anton text-yellow-400">{avgRating}</div>
              <div className="text-xs sm:text-sm font-outfit text-slate-400">OVR</div>
            </div>
          </div>

          {/* Stats Bars */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4 mt-4 sm:mt-6">
            <StatBar label="Şut" value={oyuncu.stats.sut} color="bg-red-500" />
            <StatBar label="Pas" value={oyuncu.stats.pas} color="bg-blue-500" />
            <StatBar label="Hız" value={oyuncu.stats.hiz} color="bg-yellow-500" />
            <StatBar label="Dayanıklılık" value={oyuncu.stats.dayaniklilik} color="bg-green-500" />
            <StatBar label="Zihin" value={oyuncu.stats.zihin} color="bg-purple-500" />
          </div>
        </div>

        {/* Career Info Grid */}
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
          {/* Next Match */}
          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 border-green-500/50 p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-4">
              <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-green-400" />
              <h2 className="text-xl sm:text-2xl font-anton uppercase text-green-400">Sonraki Maç</h2>
            </div>
            {sonraki_mac ? (
              <div>
                <p className="text-base sm:text-lg font-outfit text-slate-200 mb-4">Hafta {sonraki_mac.hafta}</p>
                <Button
                  onClick={() => navigate(`/match/pre/${sonraki_mac.id}`)}
                  className="w-full arcade-btn bg-green-500 hover:bg-green-600 active:bg-green-700 text-white py-5 sm:py-6 border-b-4 border-green-700 text-base sm:text-lg"
                  data-testid="next-match-btn"
                >
                  Maça Çık
                </Button>
              </div>
            ) : (
              <p className="text-slate-300 font-outfit">Maç bulunamadı</p>
            )}
          </Card>

          {/* Career Progress */}
          <Card className="bg-gradient-to-br from-purple-500/20 to-pink-600/20 border-purple-500/50 p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400" />
              <h2 className="text-xl sm:text-2xl font-anton uppercase text-purple-400">Kariyer</h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-outfit text-slate-300">Sezon {career.sezon} • Hafta {career.hafta}</p>
              </div>
              <div>
                <p className="text-sm font-outfit text-slate-300 mb-1">Level {oyuncu.level}</p>
                <Progress value={(oyuncu.xp % 1000) / 10} className="h-3" />
                <p className="text-xs text-slate-400 mt-1">{oyuncu.xp % 1000} / 1000 XP</p>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" />
                <span className="font-outfit text-slate-200 text-sm sm:text-base">₺{career.para.toLocaleString()}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Training Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="group relative overflow-hidden bg-gradient-to-br from-blue-500/10 to-blue-600/20 border-2 border-blue-500/30 hover:border-blue-400/60 transition-all duration-300 cursor-pointer" onClick={handleAntrenman}>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-blue-600 opacity-0 group-hover:opacity-20 transition-opacity"></div>
            <div className="relative p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Dumbbell className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-anton uppercase text-blue-400 tracking-wide">ANTRENMAN</h3>
                <p className="text-xs text-slate-400 font-outfit">Form +10, Stamina -10</p>
              </div>
            </div>
          </Card>
          
          <Card className="group relative overflow-hidden bg-gradient-to-br from-green-500/10 to-green-600/20 border-2 border-green-500/30 hover:border-green-400/60 transition-all duration-300 cursor-pointer" onClick={handleDinlen}>
            <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-green-600 opacity-0 group-hover:opacity-20 transition-opacity"></div>
            <div className="relative p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg">
                <Bed className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-anton uppercase text-green-400 tracking-wide">DINLEN</h3>
                <p className="text-xs text-slate-400 font-outfit">Stamina +20, Moral +10</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <ActionCard
            icon={Users}
            label="Özel Hayat"
            color="purple"
            onClick={() => navigate('/daily-routine')}
          />
          <ActionCard
            icon={MessageCircle}
            label="Sosyal Medya"
            color="cyan"
            onClick={() => navigate('/social-media')}
          />
          <ActionCard
            icon={TrendingUp}
            label="Transfer"
            color="emerald"
            onClick={() => navigate('/transfers')}
          />
          <ActionCard
            icon={Shield}
            label="Kulüp Statüsü"
            color="teal"
            onClick={() => navigate('/club-status')}
          />
          {oyuncu.milli_takim_cagrisi && (
            <ActionCard
              icon={Flag}
              label="🇹🇷 Milli Takım"
              color="red"
              onClick={() => navigate('/national-team')}
              pulse={true}
            />
          )}
          <ActionCard
            icon={Award}
            label="Başarılar"
            color="yellow"
            onClick={() => navigate('/achievements')}
          />
          <ActionCard
            icon={User}
            label="Profil"
            color="blue"
            onClick={() => navigate(`/player/${oyuncu.id}`)}
            testId="player-profile-btn"
          />
          <ActionCard
            icon={Trophy}
            label="Lig Tablosu"
            color="orange"
            onClick={() => navigate('/league')}
            testId="league-table-btn"
          />
          <ActionCard
            icon={ShoppingBag}
            label="Mağaza"
            color="yellow"
            onClick={() => navigate('/shop')}
          />
          <ActionCard
            icon={AlertTriangle}
            label="Karanlık Dünya"
            color="red"
            onClick={() => navigate('/dark-world')}
          />
          <ActionCard
            icon={Globe}
            label="Ligler"
            color="yellow"
            onClick={() => navigate('/big-leagues')}
          />
        </div>
      </div>
    </div>
  );
}

function StatBar({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs sm:text-sm font-outfit mb-1">
        <span className="text-slate-300">{label}</span>
        <span className="text-white font-bold">{value}</span>
      </div>
      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all duration-300`} style={{ width: `${value}%` }}></div>
      </div>
    </div>
  );
}

function ActionCard({ icon: Icon, label, color, onClick, pulse = false, testId }) {
  const colorMap = {
    purple: 'from-purple-500 to-purple-600 border-purple-500/30 hover:border-purple-400/60 text-purple-400',
    cyan: 'from-cyan-500 to-cyan-600 border-cyan-500/30 hover:border-cyan-400/60 text-cyan-400',
    emerald: 'from-emerald-500 to-emerald-600 border-emerald-500/30 hover:border-emerald-400/60 text-emerald-400',
    teal: 'from-teal-500 to-teal-600 border-teal-500/30 hover:border-teal-400/60 text-teal-400',
    red: 'from-red-500 to-red-600 border-red-500/30 hover:border-red-400/60 text-red-400',
    yellow: 'from-yellow-500 to-yellow-600 border-yellow-500/30 hover:border-yellow-400/60 text-yellow-400',
    blue: 'from-blue-500 to-blue-600 border-blue-500/30 hover:border-blue-400/60 text-blue-400',
    orange: 'from-orange-500 to-orange-600 border-orange-500/30 hover:border-orange-400/60 text-orange-400'
  };

  const bgMap = {
    purple: 'from-purple-500 to-purple-600',
    cyan: 'from-cyan-500 to-cyan-600',
    emerald: 'from-emerald-500 to-emerald-600',
    teal: 'from-teal-500 to-teal-600',
    red: 'from-red-500 to-red-600',
    yellow: 'from-yellow-500 to-yellow-600',
    blue: 'from-blue-500 to-blue-600',
    orange: 'from-orange-500 to-orange-600'
  };

  return (
    <Card 
      className={`group relative overflow-hidden bg-slate-900/60 backdrop-blur-md border-2 ${colorMap[color].split(' ').slice(2).join(' ')} hover:scale-105 transition-all duration-300 cursor-pointer ${pulse ? 'animate-pulse' : ''}`}
      onClick={onClick}
      data-testid={testId}
    >
      <div className={`absolute inset-0 bg-gradient-to-r ${bgMap[color]} opacity-0 group-hover:opacity-20 transition-opacity`}></div>
      <div className="relative p-4 flex flex-col items-center gap-3 text-center">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${bgMap[color]} flex items-center justify-center shadow-lg`}>
          <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
        </div>
        <span className={`font-anton text-sm uppercase tracking-wide ${colorMap[color].split(' ')[4]}`}>
          {label}
        </span>
      </div>
    </Card>
  );
}
