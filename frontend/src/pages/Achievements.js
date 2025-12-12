import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trophy, Target, Zap, Star, Award } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ACHIEVEMENT_ICONS = {
  ilk_gol: Target,
  hat_trick: Zap,
  '10_gol': Star,
  '50_gol': Trophy,
  sampiyonluk: Award,
  gol_krali: Trophy,
  yilin_oyuncusu: Star
};

export default function Achievements() {
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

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
      const [achievementsRes, careerRes] = await Promise.all([
        axios.get(`${API}/achievements?oyuncu_id=${oyuncuId}`),
        axios.get(`${API}/career/status?oyuncu_id=${oyuncuId}`)
      ]);

      setAchievements(achievementsRes.data);
      setStats(careerRes.data.career);
    } catch (error) {
      console.error(error);
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">YÜKLENIYOR...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="achievements-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <Trophy className="w-16 h-16 text-yellow-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
            BAŞARILAR
          </h1>
        </div>

        {/* Career Stats */}
        {stats && (
          <Card className="bg-gradient-to-br from-blue-500/20 to-purple-600/20 border-blue-500/50 p-6">
            <h2 className="text-2xl font-anton uppercase text-blue-400 mb-4">KARİYER İSTATİSTİKLERİ</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-3xl font-anton text-yellow-400">{stats.toplam_gol || 0}</p>
                <p className="text-sm font-outfit text-slate-300">Toplam Gol</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-anton text-green-400">{stats.toplam_asist || 0}</p>
                <p className="text-sm font-outfit text-slate-300">Toplam Asist</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-anton text-blue-400">{stats.toplam_mac || 0}</p>
                <p className="text-sm font-outfit text-slate-300">Toplam Maç</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-anton text-purple-400">{stats.sezon || 1}</p>
                <p className="text-sm font-outfit text-slate-300">Sezon</p>
              </div>
            </div>
          </Card>
        )}

        {/* Achievements List */}
        {achievements.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-2xl font-anton uppercase text-yellow-400">KAZANILAN ROZETLER</h2>
            {achievements.map((achievement) => {
              const Icon = ACHIEVEMENT_ICONS[achievement.tip] || Award;
              return (
                <Card key={achievement.id} className="bg-gradient-to-br from-yellow-500/20 to-orange-600/20 border-yellow-500/50 p-4 sm:p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-8 h-8 text-white" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl sm:text-2xl font-anton uppercase text-white mb-1">{achievement.baslik}</h3>
                      <p className="text-sm sm:text-base font-outfit text-slate-200 mb-2">{achievement.aciklama}</p>
                      <p className="text-xs font-outfit text-slate-400">
                        {new Date(achievement.kazanilma_tarihi).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="bg-slate-800/90 p-8 text-center">
            <Award className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-lg font-outfit text-slate-300">Henüz başarı kazanmadın. Oyna ve başarıları topla!</p>
          </Card>
        )}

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
