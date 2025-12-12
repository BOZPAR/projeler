import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShoppingBag, Car, Home, Watch, TrendingUp, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ITEM_ICONS = {
  araba: Car,
  ev: Home,
  saat: Watch,
  yatirim: TrendingUp
};

export default function Shop() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [playerMoney, setPlayerMoney] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShop();
  }, []);

  const loadShop = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (!oyuncuId) {
      navigate('/');
      return;
    }

    try {
      const [shopRes, careerRes] = await Promise.all([
        axios.get(`${API}/economy/shop`),
        axios.get(`${API}/career/status?oyuncu_id=${oyuncuId}`)
      ]);
      
      setItems(shopRes.data);
      setPlayerMoney(careerRes.data.career.para);
    } catch (error) {
      console.error(error);
      toast.error('Mağaza yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (itemId) => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    try {
      const response = await axios.post(`${API}/economy/purchase?oyuncu_id=${oyuncuId}&item_id=${itemId}`);
      toast.success(`🎉 ${response.data.mesaj}`);
      loadShop();
    } catch (error) {
      console.error(error);
      if (error.response?.status === 400) {
        toast.error('Yeterli paran yok!');
      } else {
        toast.error('Satın alma başarısız');
      }
    }
  };

  const getIcon = (itemId) => {
    if (itemId.startsWith('araba')) return ITEM_ICONS.araba;
    if (itemId.startsWith('ev')) return ITEM_ICONS.ev;
    if (itemId.startsWith('saat')) return ITEM_ICONS.saat;
    if (itemId.startsWith('yatirim')) return ITEM_ICONS.yatirim;
    return ShoppingBag;
  };

  const getColor = (itemId) => {
    if (itemId.startsWith('araba')) return { from: 'from-blue-500', to: 'to-blue-600', text: 'text-blue-400', border: 'border-blue-500/30' };
    if (itemId.startsWith('ev')) return { from: 'from-purple-500', to: 'to-purple-600', text: 'text-purple-400', border: 'border-purple-500/30' };
    if (itemId.startsWith('saat')) return { from: 'from-yellow-500', to: 'to-yellow-600', text: 'text-yellow-400', border: 'border-yellow-500/30' };
    if (itemId.startsWith('yatirim')) return { from: 'from-green-500', to: 'to-green-600', text: 'text-green-400', border: 'border-green-500/30' };
    return { from: 'from-gray-500', to: 'to-gray-600', text: 'text-gray-400', border: 'border-gray-500/30' };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">YÜKLENIYOR...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="shop-screen">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <ShoppingBag className="w-16 h-16 text-yellow-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
            MAĞAZA
          </h1>
          <div className="flex justify-center items-center gap-2 text-2xl font-anton text-green-400">
            <span>💰 Paran:</span>
            <span>₺{playerMoney.toLocaleString()}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const Icon = getIcon(item.id);
            const colors = getColor(item.id);
            const canAfford = playerMoney >= item.fiyat;

            return (
              <Card key={item.id} className={`group relative overflow-hidden bg-slate-900/80 border-2 ${colors.border} ${canAfford ? 'hover:border-opacity-60' : 'opacity-60'} transition-all`}>
                <div className={`absolute inset-0 bg-gradient-to-r ${colors.from} ${colors.to} opacity-0 group-hover:opacity-10 transition-opacity`}></div>
                
                <div className="relative p-6">
                  <div className="flex flex-col items-center text-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${colors.from} ${colors.to} flex items-center justify-center shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" strokeWidth={2.5} />
                    </div>
                    
                    <div>
                      <h3 className={`text-xl font-anton uppercase ${colors.text} mb-2`}>{item.label}</h3>
                      <div className="text-2xl font-anton text-yellow-400 mb-2">₺{item.fiyat.toLocaleString()}</div>
                      
                      <div className="space-y-1 text-xs font-outfit text-slate-400">
                        {item.itibar > 0 && (
                          <div className="bg-slate-800/60 px-2 py-1 rounded-full inline-block">
                            İtibar +{item.itibar}
                          </div>
                        )}
                        {item.gelir > 0 && (
                          <div className="bg-green-800/60 px-2 py-1 rounded-full inline-block ml-1">
                            Haftalık +₺{item.gelir.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>

                    <Button
                      onClick={() => handlePurchase(item.id)}
                      disabled={!canAfford}
                      className={`w-full arcade-btn ${canAfford ? `bg-gradient-to-r ${colors.from} ${colors.to}` : 'bg-slate-700'} text-white py-3 border-b-4 ${canAfford ? 'border-opacity-50' : 'border-slate-900'}`}
                    >
                      <span className="font-anton">{canAfford ? 'SATIN AL' : 'YETERSİZ PARA'}</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <Button onClick={() => navigate('/career-hub')} variant="ghost" className="w-full text-slate-400 hover:text-white">
          <ArrowLeft className="mr-2 w-4 h-4" />
          Geri Dön
        </Button>
      </div>
    </div>
  );
}
