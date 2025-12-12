import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Shield, Users, TrendingUp, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Teams() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      const response = await axios.get(`${API}/league/teams`);
      setTeams(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Takımlar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const getGucColor = (guc) => {
    if (guc >= 80) return 'text-red-400';
    if (guc >= 70) return 'text-orange-400';
    if (guc >= 60) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getGucBg = (guc) => {
    if (guc >= 80) return 'from-red-500 to-red-600';
    if (guc >= 70) return 'from-orange-500 to-orange-600';
    if (guc >= 60) return 'from-yellow-500 to-yellow-600';
    return 'from-green-500 to-green-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">YÜKLENIYOR...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="teams-screen">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <Shield className="w-16 h-16 text-blue-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
            TAKIMLAR
          </h1>
          <p className="text-sm sm:text-base font-outfit text-slate-300">{teams.length} takım</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.map((team) => (
            <Card key={team.id} className="group relative overflow-hidden bg-slate-900/80 border-2 border-slate-700 hover:border-slate-500 transition-all">
              <div className="relative p-6">
                <div className="flex flex-col items-center text-center gap-4">
                  {/* Team Icon */}
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${getGucBg(team.guc)} flex items-center justify-center shadow-lg`}>
                    <Shield className="w-8 h-8 text-white" strokeWidth={2.5} />
                  </div>

                  {/* Team Name */}
                  <div>
                    <h3 className="text-xl font-anton uppercase text-white mb-2">{team.ad}</h3>
                    
                    {/* Stats */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-2 text-sm font-outfit">
                        <TrendingUp className={`w-4 h-4 ${getGucColor(team.guc)}`} />
                        <span className={`font-anton text-lg ${getGucColor(team.guc)}`}>
                          {team.guc} GÜÇ
                        </span>
                      </div>
                      
                      {team.oyuncu_sayisi > 0 && (
                        <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-outfit">
                          <Users className="w-3 h-3" />
                          <span>{team.oyuncu_sayisi} oyuncu</span>
                          {team.ortalama_guc && (
                            <span>• Ort: {team.ortalama_guc}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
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
