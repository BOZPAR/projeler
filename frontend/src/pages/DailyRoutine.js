import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { Dumbbell, Bed, PartyPopper, Heart, Briefcase, BadgeDollarSign, ArrowLeft } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ACTIVITIES = [
  {
    id: 'antrenman',
    icon: Dumbbell,
    title: 'Antrenman',
    desc: 'Ekstra antrenman yap, formunu arttır',
    color: 'from-blue-500 to-blue-600',
    effects: 'Form +10, Stamina -10'
  },
  {
    id: 'dinlenme',
    icon: Bed,
    title: 'Dinlen',
    desc: 'Evde kal, staminanı topla',
    color: 'from-green-500 to-green-600',
    effects: 'Stamina +20, Form +5, Moral +10'
  },
  {
    id: 'gece_hayati',
    icon: PartyPopper,
    title: 'Gece Hayatı',
    desc: 'Arkadaşlarınla eğlen (riskli!)',
    color: 'from-purple-500 to-purple-600',
    effects: 'Moral +15, Stamina -25, Form -10, İtibar -10'
  },
  {
    id: 'aile_zamani',
    icon: Heart,
    title: 'Aile Zamanı',
    desc: 'Ailenle vakit geçir',
    color: 'from-pink-500 to-pink-600',
    effects: 'Moral +15, İtibar +5, Stamina +5'
  },
  {
    id: 'sponsorluk_etkinligi',
    icon: Briefcase,
    title: 'Sponsorluk',
    desc: 'Sponsor etkinliğine katıl',
    color: 'from-yellow-500 to-yellow-600',
    effects: 'İtibar +10, Para +₺5,000, Stamina -5'
  },
  {
    id: 'hakeme_rusvet',
    icon: BadgeDollarSign,
    title: 'Hakeme Rüşvet Ver',
    desc: 'Bir sonraki maçta avantaj kazanmak için (riskli!)',
    color: 'from-red-500 to-red-600',
    effects: 'Para -₺10,000, Maç Bonus +15%, Skandal Riski!'
  }
];

export default function DailyRoutine() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleChoose = async (aktivite) => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (!oyuncuId) {
      toast.error('Oyuncu bulunamadı');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/daily/choose?oyuncu_id=${oyuncuId}&aktivite=${aktivite}`);
      toast.success('Aktivite seçildi!');
      setTimeout(() => {
        navigate('/career-hub');
      }, 1000);
    } catch (error) {
      console.error(error);
      toast.error('Aktivite seçilemedi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="daily-routine-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            ÖZEL HAYAT
          </h1>
        </div>

        <div className="grid gap-4">
          {ACTIVITIES.map((activity) => {
            const Icon = activity.icon;
            return (
              <Card 
                key={activity.id} 
                className="group relative overflow-hidden bg-slate-900/80 backdrop-blur-md border-2 border-white/5 hover:border-white/20 transition-all duration-300 cursor-pointer"
                onClick={() => !loading && handleChoose(activity.id)}
              >
                {/* Background Gradient Overlay */}
                <div className={`absolute inset-0 bg-gradient-to-r ${activity.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                
                <div className="relative p-4 sm:p-6">
                  <div className="flex items-center gap-4">
                    {/* Icon Circle */}
                    <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${activity.color} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                      <Icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" strokeWidth={2.5} />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-anton uppercase text-white mb-1 tracking-wide">
                        {activity.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-outfit text-slate-400 mb-2 line-clamp-2">
                        {activity.desc}
                      </p>
                      <div className="flex flex-wrap gap-1 text-xs font-outfit text-slate-500">
                        {activity.effects.split(',').map((effect, idx) => (
                          <span key={idx} className="bg-slate-800/60 px-2 py-0.5 rounded-full">
                            {effect.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    {/* Action Button */}
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleChoose(activity.id);
                      }}
                      disabled={loading}
                      className={`arcade-btn bg-gradient-to-r ${activity.color} hover:scale-105 text-white py-3 px-6 border-b-4 border-opacity-50 flex-shrink-0 shadow-lg transition-transform`}
                      data-testid={`choose-${activity.id}-btn`}
                    >
                      <span className="font-anton text-sm sm:text-base">SEÇ</span>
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
