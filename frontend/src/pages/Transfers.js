import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TrendingUp, X, Check } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Transfers() {
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (!oyuncuId) {
      navigate('/');
      return;
    }

    try {
      const response = await axios.get(`${API}/transfers?oyuncu_id=${oyuncuId}`);
      setOffers(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Teklifler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (offerId, kabul) => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    try {
      await axios.post(`${API}/transfer/respond?offer_id=${offerId}&oyuncu_id=${oyuncuId}&kabul=${kabul}`);
      if (kabul) {
        toast.success('Transfer kabul edildi! Yeni takımına hoş geldin!');
        setTimeout(() => { navigate('/career-hub'); }, 2000);
      } else {
        toast.info('Transfer reddedildi');
        loadOffers();
      }
    } catch (error) {
      console.error(error);
      toast.error('İşlem başarısız');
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
    <div className="min-h-screen p-4 sm:p-6" data-testid="transfers-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <TrendingUp className="w-16 h-16 text-green-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">
            TRANSFER TEKLİFLERİ
          </h1>
        </div>

        {offers.length > 0 ? (
          <div className="space-y-4">
            {offers.map((offer) => (
              <Card key={offer.id} className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 border-green-500/50 p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-anton uppercase text-white">{offer.teklif_veren_takim_adi}</h3>
                    <p className="text-sm font-outfit text-slate-300">Transfer teklifi gönderiyor</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-900/50 p-4 rounded-lg">
                    <p className="text-xs font-outfit text-slate-400 mb-1">Transfer Ücreti</p>
                    <p className="text-2xl font-anton text-yellow-400">₺{offer.transfer_ucreti.toLocaleString()}</p>
                  </div>
                  <div className="bg-slate-900/50 p-4 rounded-lg">
                    <p className="text-xs font-outfit text-slate-400 mb-1">Yeni Maaş (Haftalık)</p>
                    <p className="text-2xl font-anton text-green-400">₺{offer.yeni_maas.toLocaleString()}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Button onClick={() => handleRespond(offer.id, true)} className="arcade-btn bg-green-500 hover:bg-green-600 text-white py-4 border-b-4 border-green-700">
                    <Check className="mr-2 w-5 h-5" /> Kabul Et
                  </Button>
                  <Button onClick={() => handleRespond(offer.id, false)} className="arcade-btn bg-red-500 hover:bg-red-600 text-white py-4 border-b-4 border-red-700">
                    <X className="mr-2 w-5 h-5" /> Reddet
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-slate-800/90 p-8 text-center">
            <p className="text-lg font-outfit text-slate-300">Şu an transfer teklifi yok. Daha iyi performans göster!</p>
          </Card>
        )}

        <Button onClick={() => navigate('/career-hub')} className="w-full arcade-btn bg-slate-600 hover:bg-slate-700 text-white py-6 border-b-4 border-slate-800">
          Kariyere Dön
        </Button>
      </div>
    </div>
  );
}
