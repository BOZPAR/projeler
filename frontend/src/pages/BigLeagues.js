import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trophy, Shield, ArrowLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function BigLeagues() {
  const navigate = useNavigate();
  const [leagues, setLeagues] = useState([]);
  const [selectedLeague, setSelectedLeague] = useState(null);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeagues();
  }, []);

  const loadLeagues = async () => {
    try {
      const response = await axios.get(`${API}/big-leagues`);
      setLeagues(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Ligler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const loadLeagueTeams = async (leagueId, leagueName) => {
    setSelectedLeague({ id: leagueId, name: leagueName });
    setLoading(true);
    
    try {
      const response = await axios.get(`${API}/big-leagues/${leagueId}/teams`);
      setTeams(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Takımlar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const getGucColor = (guc) => {
    if (guc >= 85) return 'text-red-400';
    if (guc >= 75) return 'text-orange-400';
    if (guc >= 65) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getGucBg = (guc) => {
    if (guc >= 85) return 'from-red-500 to-red-600';
    if (guc >= 75) return 'from-orange-500 to-orange-600';
    if (guc >= 65) return 'from-yellow-500 to-yellow-600';
    return 'from-green-500 to-green-600';
  };

  if (loading && !selectedLeague) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">YÜKLENIYOR...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="big-leagues-screen">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <Trophy className="w-16 h-16 text-yellow-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
            {selectedLeague ? selectedLeague.name : 'LİGLER'}
          </h1>
          {selectedLeague && (
            <Button
              onClick={() => setSelectedLeague(null)}
              variant="ghost"
              className="text-slate-400 hover:text-white"
            >
              ← Liglere Dön
            </Button>
          )}
        </div>

        {!selectedLeague ? (
          // Lig Listesi
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {leagues.map((league) => (
              <Card
                key={league.id}
                onClick={() => loadLeagueTeams(league.id, league.name)}
                className="group relative overflow-hidden bg-slate-900/80 border-2 border-slate-700 hover:border-yellow-500 transition-all cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                
                <div className="relative p-6">
                  <div className="flex flex-col items-center text-center gap-4">
                    <div className="text-6xl">{league.flag}</div>
                    <div>
                      <h3 className="text-2xl font-anton uppercase text-white mb-2">
                        {league.name}
                      </h3>
                      <p className="text-sm text-slate-400 font-outfit">{league.country}</p>
                      <p className="text-xs text-slate-500 font-outfit mt-2">{league.total_teams} takım</p>
                    </div>
                    <ChevronRight className="w-6 h-6 text-yellow-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          // Takım Listesi
          <div>
            {loading ? (
              <div className="text-center py-8">
                <div className="text-xl font-anton text-blue-400 animate-pulse">TAKIMLAR YÜKLENIYOR...</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {teams.map((team, index) => (
                  <Card key={team.id} className="group relative overflow-hidden bg-slate-900/80 border-2 border-slate-700 hover:border-slate-500 transition-all">
                    <div className="relative p-6">
                      <div className="flex items-center gap-4">
                        {/* Sıra */}
                        <div className="text-3xl font-anton text-slate-600">
                          #{index + 1}
                        </div>
                        
                        {/* Logo */}
                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${getGucBg(team.guc)} flex items-center justify-center shadow-lg flex-shrink-0`}>
                          <Shield className="w-7 h-7 text-white" strokeWidth={2.5} />
                        </div>

                        {/* İsim ve Güç */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-anton uppercase text-white truncate">
                            {team.ad}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`font-anton text-xl ${getGucColor(team.guc)}`}>
                              {team.guc}
                            </span>
                            <span className="text-xs text-slate-400 font-outfit">GÜÇ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        <Button onClick={() => navigate('/career-hub')} variant="ghost" className="w-full text-slate-400 hover:text-white">
          <ArrowLeft className="mr-2 w-4 h-4" />
          Geri Dön
        </Button>
      </div>
    </div>
  );
}
