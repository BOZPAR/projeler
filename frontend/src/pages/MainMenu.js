import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Zap, Trophy, User } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function MainMenu() {
  const navigate = useNavigate();
  const [showNewCareer, setShowNewCareer] = useState(false);
  const [ad, setAd] = useState('');
  const [soyad, setSoyad] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNewCareer = async () => {
    if (!ad || !soyad) {
      toast.error('Ad ve soyad gerekli!');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/career/start?ad=${ad}&soyad=${soyad}`);
      const { oyuncu } = response.data;
      
      localStorage.setItem('oyuncu_id', oyuncu.id);
      toast.success(`Hoş geldin ${ad} ${soyad}!`);
      
      setTimeout(() => {
        navigate('/career-hub');
      }, 1000);
    } catch (error) {
      console.error(error);
      toast.error('Kariyer başlatılamadı. Seed data çalıştırıldı mı?');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (oyuncuId) {
      navigate('/career-hub');
    } else {
      toast.error('Önce kariyer başlatmalısınız!');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Hero glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-64 sm:h-96 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl"></div>
      
      <div className="relative z-10 text-center space-y-6 sm:space-y-8 max-w-2xl w-full px-4">
        {/* Logo/Title */}
        <div className="space-y-3 sm:space-y-4">
          <div className="flex justify-center mb-4 sm:mb-6">
            <Zap className="w-16 h-16 sm:w-20 sm:h-20 text-yellow-400 animate-pulse" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-anton uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400" data-testid="game-title">
            STRIKER STORY
          </h1>
          <p className="text-base sm:text-lg md:text-xl font-outfit text-slate-300 px-4">Arcade Futbol Kariyer Oyunu</p>
        </div>

        {/* Main Menu Buttons */}
        <div className="space-y-3 sm:space-y-4 w-full">
          <Button
            onClick={() => setShowNewCareer(true)}
            className="w-full max-w-md mx-auto arcade-btn bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white text-lg sm:text-xl py-6 sm:py-7 border-b-4 border-blue-700"
            data-testid="new-career-btn"
          >
            <Trophy className="mr-2 w-5 h-5 sm:w-6 sm:h-6" />
            Yeni Kariyer
          </Button>

          <Button
            onClick={handleContinue}
            className="w-full max-w-md mx-auto arcade-btn bg-green-500 hover:bg-green-600 active:bg-green-700 text-white text-lg sm:text-xl py-6 sm:py-7 border-b-4 border-green-700"
            data-testid="continue-career-btn"
          >
            <User className="mr-2 w-5 h-5 sm:w-6 sm:h-6" />
            Kariyere Devam Et
          </Button>
        </div>

        {/* Footer */}
        <div className="mt-8 sm:mt-12 text-xs sm:text-sm text-slate-500 font-outfit">
          Score Hero x Blue Lock Inspired
        </div>
      </div>

      {/* New Career Dialog */}
      <Dialog open={showNewCareer} onOpenChange={setShowNewCareer}>
        <DialogContent className="bg-slate-800/95 backdrop-blur-md border border-white/10 w-[90%] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl sm:text-2xl font-anton uppercase text-center text-blue-400">Oyuncunu Oluştur</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-outfit text-slate-300 mb-2 block">Adın</label>
              <Input
                value={ad}
                onChange={(e) => setAd(e.target.value)}
                placeholder="Örn: Emre"
                className="bg-slate-900 border-2 border-slate-700 text-white h-12"
                data-testid="player-name-input"
              />
            </div>
            
            <div>
              <label className="text-sm font-outfit text-slate-300 mb-2 block">Soyadın</label>
              <Input
                value={soyad}
                onChange={(e) => setSoyad(e.target.value)}
                placeholder="Örn: Yıldız"
                className="bg-slate-900 border-2 border-slate-700 text-white h-12"
                data-testid="player-surname-input"
              />
            </div>

            <Button
              onClick={handleNewCareer}
              disabled={loading}
              className="w-full arcade-btn bg-pink-500 hover:bg-pink-600 active:bg-pink-700 text-white py-6 border-b-4 border-pink-700"
              data-testid="start-career-btn"
            >
              {loading ? 'Başlatılıyor...' : 'Kariyeri Başlat'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
