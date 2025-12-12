import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertTriangle, DollarSign, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function DarkWorld() {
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
      const response = await axios.get(`${API}/dark-world/bribery-offers?oyuncu_id=${oyuncuId}`);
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
      await axios.post(`${API}/dark-world/respond-bribery?offer_id=${offerId}&oyuncu_id=${oyuncuId}&kabul=${kabul}`);
      if (kabul) {
        toast.success('💰 Teklif kabul edildi! Dikkatli ol, skandal riski var...');
      } else {
        toast.info('Teklifi reddettiniz.');
      }
      loadOffers();
    } catch (error) {
      console.error(error);
      toast.error('İşlem başarısız');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-red-400 animate-pulse">YÜKLENIYOR...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="dark-world-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <AlertTriangle className="w-16 h-16 text-red-500 animate-pulse" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">
            KARANLIK DÜNYA
          </h1>
          <p className="text-base sm:text-lg font-outfit text-slate-300">Şüpheli teklifler ve riskli işler...</p>
        </div>

        {offers.length > 0 ? (
          <div className="space-y-4">
            {offers.map((offer) => (
              <Card key={offer.id} className="group relative overflow-hidden bg-gradient-to-br from-red-900/20 to-orange-900/20 border-2 border-red-500/30 hover:border-red-400/60 transition-all">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                
                <div className="relative p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                      <DollarSign className="w-7 h-7 text-white" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-anton uppercase text-red-400 mb-2">{offer.tip === 'rusvet_hakem' ? '🤫 Hakem Rüşveti' : offer.tip === 'mac_satma' ? '⚽ Maç Satma' : '🎲 Bahis Teklifi'}</h3>
                      <p className="text-sm sm:text-base font-outfit text-slate-300 leading-relaxed mb-3">
                        {offer.aciklama}
                      </p>
                      <div className="flex items-center gap-2 text-yellow-400">
                        <DollarSign className="w-5 h-5" />
                        <span className="text-2xl font-anton">₺{offer.miktar.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleRespond(offer.id, true)}
                      className="flex-1 arcade-btn bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-4 border-b-4 border-red-700"
                    >
                      <span className="font-anton">KABUL ET</span>
                    </Button>
                    <Button
                      onClick={() => handleRespond(offer.id, false)}
                      className="flex-1 arcade-btn bg-slate-600 hover:bg-slate-700 text-white py-4 border-b-4 border-slate-800"
                    >
                      <span className="font-anton">REDDET</span>
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-slate-800/90 p-8 text-center">
            <AlertTriangle className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-lg font-outfit text-slate-300">Şu an teklif yok.</p>
            <p className="text-sm font-outfit text-slate-400 mt-2">Düşük itibarın olursa şüpheli teklifler gelebilir...</p>
          </Card>
        )}

        <Button onClick={() => navigate('/career-hub')} variant="ghost" className="w-full text-slate-400 hover:text-white">
          <ArrowLeft className="mr-2 w-4 h-4" />
          Geri Dön
        </Button>
      </div>
    </div>
  );
}
