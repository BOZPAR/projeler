import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertCircle, DollarSign, ArrowLeft, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Debt() {
  const navigate = useNavigate();
  const [playerData, setPlayerData] = useState(null);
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
      const response = await axios.get(`${API}/career/status?oyuncu_id=${oyuncuId}`);
      setPlayerData(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Veri yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-red-400 animate-pulse">YÜKLENIYOR...</div>
      </div>
    );
  }

  const money = playerData?.career?.para || 0;
  const salary = playerData?.career?.haftalik_maas || 5000;
  const isInDebt = money < 0;
  const debtAmount = Math.abs(money);

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="debt-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            {isInDebt ? (
              <AlertCircle className="w-16 h-16 text-red-500 animate-pulse" strokeWidth={3} />
            ) : (
              <DollarSign className="w-16 h-16 text-green-400" strokeWidth={3} />
            )}
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">
            EKONOMİK DURUM
          </h1>
        </div>

        {/* Current Balance */}
        <Card className={`p-8 text-center ${isInDebt ? 'bg-gradient-to-br from-red-900/30 to-orange-900/30 border-2 border-red-500/50' : 'bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-2 border-green-500/50'}`}>
          <div className="space-y-4">
            <div>
              <div className="text-sm text-slate-400 font-outfit mb-2">Mevcut Bakiye</div>
              <div className={`text-6xl font-anton ${isInDebt ? 'text-red-400' : 'text-green-400'}`}>
                {isInDebt ? '-' : ''}₺{Math.abs(money).toLocaleString()}
              </div>
            </div>
            
            {isInDebt && (
              <div className="bg-red-500/20 p-4 rounded-lg">
                <div className="flex items-center justify-center gap-2 text-red-300 mb-2">
                  <AlertCircle className="w-5 h-5" />
                  <span className="font-anton text-lg">BORÇ DURUMU</span>
                </div>
                <p className="text-sm font-outfit text-red-200">
                  Borcunu ödemezsen itibarın düşecek ve skandal riski artacak!
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Income & Expenses */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="bg-slate-800/90 border-2 border-green-500/30 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-white rotate-180" />
              </div>
              <div>
                <h3 className="text-xl font-anton text-green-400">GELİR</h3>
              </div>
            </div>
            <div className="space-y-3 font-outfit text-slate-300">
              <div className="flex justify-between">
                <span>Haftalık Maaş:</span>
                <span className="text-green-400 font-bold">₺{salary.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-400">
                <span>Sezonluk (34 hafta):</span>
                <span>₺{(salary * 34).toLocaleString()}</span>
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800/90 border-2 border-red-500/30 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-anton text-red-400">GİDERLER</h3>
              </div>
            </div>
            <div className="space-y-3 font-outfit text-slate-300">
              <div className="flex justify-between">
                <span>Yaşam Masrafları:</span>
                <span className="text-red-400 font-bold">₺{Math.floor(salary * 0.3).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-400">
                <span>Lüks Harcamalar:</span>
                <span>Mağazaya bağlı</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Tips */}
        <Card className="bg-blue-500/10 border-2 border-blue-500/30 p-6">
          <h3 className="text-xl font-anton text-blue-400 mb-3">💡 İPUÇLARI</h3>
          <ul className="space-y-2 font-outfit text-slate-300 text-sm">
            <li>• Her hafta maaşın otomatik olarak hesabına yatırılır</li>
            <li>• Lüks harcamalar yaparken dikkatli ol</li>
            <li>• Yatırım yaparak pasif gelir elde edebilirsin</li>
            <li>• Borçlanırsan itibarın düşer ve şüpheli teklifler gelir</li>
            <li>• Transfer olarak daha yüksek maaş kazanabilirsin</li>
          </ul>
        </Card>

        <Button onClick={() => navigate('/career-hub')} variant="ghost" className="w-full text-slate-400 hover:text-white">
          <ArrowLeft className="mr-2 w-4 h-4" />
          Geri Dön
        </Button>
      </div>
    </div>
  );
}
