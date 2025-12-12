import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trophy, TrendingUp, Award, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function SeasonSummary() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    // URL'den sezon bilgisini al veya career'dan
    loadSummary();
  }, []);

  const loadSummary = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (!oyuncuId) {
      navigate('/');
      return;
    }

    try {
      const response = await axios.get(`${API}/career/status?oyuncu_id=${oyuncuId}`);
      // Şimdilik mevcut sezon bilgilerini göster
      setSummary(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Sezon özeti yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSeason = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    setCompleting(true);

    try {
      const response = await axios.post(`${API}/season/complete?oyuncu_id=${oyuncuId}`);
      const { sampiyonluk, siralama, toplam_gol, toplam_asist } = response.data;

      if (sampiyonluk) {
        toast.success('🏆 ŞAMPİYONLUK! Tebrikler!');
      } else if (siralama <= 4) {
        toast.success(`Harika sezon! ${siralama}. sırada bitirdin!`);
      } else {
        toast.info(`Sezon tamamlandı. Sıralama: ${siralama}`);
      }

      setTimeout(() => {
        navigate('/career-hub');
      }, 2000);
    } catch (error) {
      console.error(error);
      toast.error('Sezon tamamlanamadı');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">YÜKLENIYOR...</div>
      </div>
    );
  }

  if (!summary) return null;

  const { oyuncu, career } = summary;

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="season-summary-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <Trophy className="w-20 h-20 text-yellow-400 animate-pulse" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
            SEZON {career.sezon} ÖZETİ
          </h1>
          <p className="text-lg font-outfit text-slate-300">Performansını değerlendir</p>
        </div>

        {/* Player Performance */}
        <Card className="bg-gradient-to-br from-blue-500/20 to-purple-600/20 border-blue-500/50 p-6">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-8 h-8 text-blue-400" />
            <h2 className="text-2xl font-anton uppercase text-blue-400">PERFORMANSIN</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900/50 p-4 rounded-lg text-center">
              <p className="text-3xl font-anton text-yellow-400">{career.toplam_gol || 0}</p>
              <p className="text-sm font-outfit text-slate-300">Gol</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg text-center">
              <p className="text-3xl font-anton text-green-400">{career.toplam_asist || 0}</p>
              <p className="text-sm font-outfit text-slate-300">Asist</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg text-center">
              <p className="text-3xl font-anton text-blue-400">{career.toplam_mac || 0}</p>
              <p className="text-sm font-outfit text-slate-300">Maç</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg text-center">
              <p className="text-3xl font-anton text-purple-400">{oyuncu.level}</p>
              <p className="text-sm font-outfit text-slate-300">Level</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg text-center">
              <p className="text-3xl font-anton text-pink-400">{oyuncu.itibar}</p>
              <p className="text-sm font-outfit text-slate-300">İtibar</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg text-center">
              <p className="text-3xl font-anton text-yellow-400">₺{career.para.toLocaleString()}</p>
              <p className="text-sm font-outfit text-slate-300">Para</p>
            </div>
          </div>
        </Card>

        {/* Season Info */}
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-600/20 border-purple-500/50 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Award className="w-8 h-8 text-purple-400" />
            <h2 className="text-2xl font-anton uppercase text-purple-400">SEZON BİLGİLERİ</h2>
          </div>

          <div className="space-y-3 font-outfit text-slate-200">
            <p>• Sezon {career.sezon} tamamlanmak üzere</p>
            <p>• {career.hafta} hafta oynandı</p>
            <p>• Mevcut para: ₺{career.para.toLocaleString()}</p>
            <p>• Haftalık maaş: ₺{career.haftalik_maas.toLocaleString()}</p>
          </div>
        </Card>

        {/* Complete Season Button */}
        <Button
          onClick={handleCompleteSeason}
          disabled={completing}
          className="w-full arcade-btn bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white text-2xl py-8 border-b-4 border-yellow-700"
        >
          <Trophy className="mr-2 w-8 h-8" />
          {completing ? 'SEZON TAMAMLANIYOR...' : 'SEZONU TAMAMLA'}
          <ChevronRight className="ml-2 w-8 h-8" />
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
