import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plane, TrendingUp, DollarSign, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COUNTRIES = {
  'Almanya': '🇩🇪',
  'İngiltere': '🇬🇧',
  'İspanya': '🇪🇸',
  'İtalya': '🇮🇹',
  'Fransa': '🇫🇷',
  'Hollanda': '🇳🇱'
};

export default function ForeignOffers() {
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
      const response = await axios.get(`${API}/economy/foreign-offers?oyuncu_id=${oyuncuId}`);
      setOffers(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Teklifler yüklenemedi');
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
    <div className="min-h-screen p-4 sm:p-6" data-testid="foreign-offers-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <Plane className="w-16 h-16 text-blue-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
            YABANCI LİG TEKLİFLERİ
          </h1>
          <p className="text-base sm:text-lg font-outfit text-slate-300">Avrupa'dan gelen transfer teklifleri</p>
        </div>

        {offers.length > 0 ? (
          <div className="space-y-4">
            {offers.map((offer) => (
              <Card key={offer.id} className="group relative overflow-hidden bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border-2 border-blue-500/30 hover:border-blue-400/60 transition-all">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                
                <div className="relative p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="text-6xl">{COUNTRIES[offer.ulke] || '🌍'}</div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-anton uppercase text-blue-400 mb-1">
                        {offer.takim_adi}
                      </h3>
                      <p className="text-lg font-outfit text-slate-300">{offer.ulke} • {offer.lig}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-slate-800/60 p-4 rounded-lg">
                      <div className="flex items-center gap-2 text-green-400 mb-2">
                        <DollarSign className="w-5 h-5" />
                        <span className="font-anton text-sm">HAFTALIK MAAŞ</span>
                      </div>
                      <div className="text-3xl font-anton text-white">
                        ₺{offer.yeni_maas.toLocaleString()}
                      </div>
                      {offer.artis_yuzdesi && (
                        <div className="text-sm text-green-400 font-outfit mt-1">
                          +{offer.artis_yuzdesi}% artış
                        </div>
                      )}
                    </div>

                    <div className="bg-slate-800/60 p-4 rounded-lg">
                      <div className="flex items-center gap-2 text-yellow-400 mb-2">
                        <TrendingUp className="w-5 h-5" />
                        <span className="font-anton text-sm">BONSERVE</span>
                      </div>
                      <div className="text-3xl font-anton text-white">
                        ₺{offer.transfer_ucreti.toLocaleString()}
                      </div>
                      <div className="text-sm text-slate-400 font-outfit mt-1">
                        Kulübüne
                      </div>
                    </div>
                  </div>

                  {offer.aciklama && (
                    <div className="bg-blue-500/10 p-4 rounded-lg mb-4">
                      <p className="text-sm font-outfit text-slate-300 leading-relaxed">
                        💬 "{offer.aciklama}"
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button
                      onClick={() => toast.info('Transfer sistemi yakında aktif olacak!')}
                      className="flex-1 arcade-btn bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-4 border-b-4 border-green-700"
                    >
                      <span className="font-anton">KABUL ET</span>
                    </Button>
                    <Button
                      onClick={() => toast.info('Teklif reddedildi')}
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
            <Plane className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-lg font-outfit text-slate-300">Henüz yabancı lig teklifi yok.</p>
            <p className="text-sm font-outfit text-slate-400 mt-2">
              Performansını artır, iyi oyna ve Avrupa kulüpleri seni fark edecek!
            </p>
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
