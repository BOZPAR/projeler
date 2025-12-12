import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Shield, TrendingUp, Star, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const STATUS_CONFIG = {
  ilk_11: {
    label: 'İLK 11',
    color: 'from-green-500 to-emerald-600',
    icon: Star,
    desc: 'Takımın vazgeçilmez oyuncususun!'
  },
  rotasyon: {
    label: 'ROTASYON',
    color: 'from-yellow-500 to-orange-600',
    icon: TrendingUp,
    desc: 'Rotasyonda oynuyorsun. Daha iyi performans göster!'
  },
  yedek: {
    label: 'YEDEK',
    color: 'from-red-500 to-red-600',
    icon: AlertCircle,
    desc: 'Yedek oyuncusun. Forma kapma mücadelesi ver!'
  }
};

export default function ClubStatus() {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (!oyuncuId) {
      navigate('/');
      return;
    }

    try {
      const response = await axios.get(`${API}/club/status?oyuncu_id=${oyuncuId}`);
      setStatus(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Statü yüklenemedi');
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

  if (!status) return null;

  const statusConfig = STATUS_CONFIG[status.kulup_statusu] || STATUS_CONFIG.rotasyon;
  const Icon = statusConfig.icon;

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="club-status-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <Shield className="w-16 h-16 text-blue-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            KULÜP STATÜSÜ
          </h1>
        </div>

        {/* Current Status */}
        <Card className={`bg-gradient-to-br ${statusConfig.color}/20 border-2 p-6 sm:p-8 text-center`}>
          <div className="flex justify-center mb-4">
            <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${statusConfig.color} flex items-center justify-center`}>
              <Icon className="w-12 h-12 text-white" strokeWidth={2.5} />
            </div>
          </div>
          <h2 className="text-4xl sm:text-5xl font-anton uppercase text-white mb-2">
            {statusConfig.label}
          </h2>
          <p className="text-base sm:text-lg font-outfit text-slate-200">{statusConfig.desc}</p>
        </Card>

        {/* Coach Confidence */}
        <Card className="bg-slate-800/90 backdrop-blur-md border border-white/10 p-6">
          <h3 className="text-2xl font-anton uppercase text-blue-400 mb-4">HOCANIN GÜVENİ</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-outfit text-slate-300">Güven Seviyesi</span>
              <span className="text-2xl font-anton text-white">{status.hoca_guveni}</span>
            </div>
            <Progress value={status.hoca_guveni} className="h-4" />
            <div className="grid grid-cols-3 gap-2 text-xs font-outfit text-slate-400 mt-2">
              <div className="text-left">Düşük (0-30)</div>
              <div className="text-center">Orta (31-69)</div>
              <div className="text-right">Yüksek (70-100)</div>
            </div>
          </div>
        </Card>

        {/* Performance */}
        <Card className="bg-slate-800/90 backdrop-blur-md border border-white/10 p-6">
          <h3 className="text-2xl font-anton uppercase text-purple-400 mb-4">SON PERFORMANS</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-outfit text-slate-300">Ortalama Rating (Son 5 Maç)</span>
              <span className="text-3xl font-anton text-yellow-400">{status.ortalama_rating.toFixed(1)}</span>
            </div>
            {status.son_5_mac_rating.length > 0 && (
              <div className="grid grid-cols-5 gap-2 mt-4">
                {status.son_5_mac_rating.map((rating, idx) => (
                  <div key={idx} className="bg-slate-900/50 p-3 rounded-lg text-center">
                    <p className="text-2xl font-anton text-white">{rating.toFixed(1)}</p>
                    <p className="text-xs font-outfit text-slate-400">Maç {idx + 1}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Tips */}
        <Card className="bg-gradient-to-br from-blue-500/20 to-purple-600/20 border-blue-500/50 p-6">
          <h3 className="text-xl font-anton uppercase text-blue-400 mb-3">İPUÇLARI</h3>
          <ul className="space-y-2 font-outfit text-slate-200 text-sm">
            <li>• 7.0+ rating ile hocanın güvenini arttır</li>
            <li>• Ardışık kötü performanslar statünü düşürür</li>
            <li>• İlk 11'e girmek için 70+ güven ve 7.5+ ortalama rating gerekir</li>
            <li>• Yedek olursan transfer seçeneklerin açılır</li>
          </ul>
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
