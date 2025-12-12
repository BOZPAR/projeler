import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Calendar, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Fixtures() {
  const navigate = useNavigate();
  const [fixtures, setFixtures] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [loading, setLoading] = useState(true);
  const [maxWeek, setMaxWeek] = useState(34);

  useEffect(() => {
    loadFixtures();
  }, [selectedWeek]);

  const loadFixtures = async () => {
    try {
      const response = await axios.get(`${API}/league/fixtures?hafta=${selectedWeek}`);
      setFixtures(response.data);
      
      // Max hafta hesapla
      const allResponse = await axios.get(`${API}/league/fixtures`);
      const weeks = allResponse.data.map(m => m.hafta);
      setMaxWeek(Math.max(...weeks));
    } catch (error) {
      console.error(error);
      toast.error('Fikstür yüklenemedi');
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
    <div className="min-h-screen p-4 sm:p-6" data-testid="fixtures-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <Calendar className="w-16 h-16 text-green-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">
            LİG FİKSTÜRÜ
          </h1>
        </div>

        {/* Week Selector */}
        <div className="flex items-center justify-center gap-4">
          <Button
            onClick={() => setSelectedWeek(Math.max(1, selectedWeek - 1))}
            disabled={selectedWeek === 1}
            className="arcade-btn bg-slate-700 hover:bg-slate-600 text-white p-3"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          
          <div className="text-center">
            <div className="text-3xl font-anton text-white">HAFTA {selectedWeek}</div>
            <div className="text-sm text-slate-400 font-outfit">{maxWeek} hafta</div>
          </div>

          <Button
            onClick={() => setSelectedWeek(Math.min(maxWeek, selectedWeek + 1))}
            disabled={selectedWeek === maxWeek}
            className="arcade-btn bg-slate-700 hover:bg-slate-600 text-white p-3"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Matches */}
        <div className="space-y-3">
          {fixtures.map((match) => (
            <Card key={match.id} className="bg-slate-900/80 border-2 border-slate-700 hover:border-slate-600 transition-all">
              <div className="p-4 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  {/* Home Team */}
                  <div className="flex-1 text-right">
                    <div className="text-lg sm:text-xl font-anton text-white truncate">
                      {match.ev_sahibi_adi}
                    </div>
                  </div>

                  {/* Score or VS */}
                  <div className="flex-shrink-0 w-24 text-center">
                    {match.oynanmis_mi ? (
                      <div className="text-3xl font-anton text-yellow-400">
                        {match.ev_skor} - {match.deplasman_skor}
                      </div>
                    ) : (
                      <div className="text-xl font-anton text-slate-500">VS</div>
                    )}
                  </div>

                  {/* Away Team */}
                  <div className="flex-1 text-left">
                    <div className="text-lg sm:text-xl font-anton text-white truncate">
                      {match.deplasman_adi}
                    </div>
                  </div>
                </div>

                {/* Match Status */}
                {match.oynanmis_mi && (
                  <div className="mt-2 text-center">
                    <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-outfit">
                      Tamamlandı
                    </span>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>

        <Button onClick={() => navigate('/career-hub')} variant="ghost" className="w-full text-slate-400 hover:text-white">
          <ArrowLeft className="mr-2 w-4 h-4" />
          Geri Dön
        </Button>
      </div>
    </div>
  );
}
