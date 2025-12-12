import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trophy, Calendar, Shield } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function LeagueTable() {
  const navigate = useNavigate();
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStandings();
  }, []);

  const loadStandings = async () => {
    try {
      const response = await axios.get(`${API}/league/table`);
      setStandings(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Lig tablosu yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">YÜKLENİYOR...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6" data-testid="league-table">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <Trophy className="w-16 h-16 text-yellow-400" strokeWidth={3} />
          </div>
          <h1 className="text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
            LİG TABLOSU
          </h1>
        </div>

        {/* Table */}
        <Card className="bg-slate-800/90 backdrop-blur-md border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-900/50 text-slate-300 font-anton uppercase text-sm">
                  <th className="p-4 text-left">Sıra</th>
                  <th className="p-4 text-left">Takım</th>
                  <th className="p-4 text-center">O</th>
                  <th className="p-4 text-center">G</th>
                  <th className="p-4 text-center">B</th>
                  <th className="p-4 text-center">M</th>
                  <th className="p-4 text-center">A</th>
                  <th className="p-4 text-center">Y</th>
                  <th className="p-4 text-center">Puan</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((team, idx) => (
                  <tr 
                    key={team.takim_id} 
                    className={`border-t border-slate-700/50 font-outfit hover:bg-slate-700/30 transition-colors ${
                      idx === 0 ? 'bg-yellow-500/10' : 
                      idx < 4 ? 'bg-green-500/10' : 
                      idx >= standings.length - 3 ? 'bg-red-500/10' : ''
                    }`}
                  >
                    <td className="p-4 text-white font-bold">{idx + 1}</td>
                    <td className="p-4 text-white font-semibold">{team.takim_adi}</td>
                    <td className="p-4 text-center text-slate-300">{team.oynanan}</td>
                    <td className="p-4 text-center text-green-400">{team.galibiyet}</td>
                    <td className="p-4 text-center text-yellow-400">{team.beraberlik}</td>
                    <td className="p-4 text-center text-red-400">{team.maglubiyet}</td>
                    <td className="p-4 text-center text-slate-300">{team.atilan_gol}</td>
                    <td className="p-4 text-center text-slate-300">{team.yenilen_gol}</td>
                    <td className="p-4 text-center text-blue-400 font-anton text-lg">{team.puan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Legend */}
        <div className="flex justify-center gap-6 text-sm font-outfit">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500/30 rounded"></div>
            <span className="text-slate-300">Şampiyon</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500/30 rounded"></div>
            <span className="text-slate-300">Avrupa</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500/30 rounded"></div>
            <span className="text-slate-300">Düşme</span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => navigate('/fixtures')}
            className="arcade-btn bg-gradient-to-r from-green-500 to-green-600 text-white py-6 border-b-4 border-green-700 flex items-center justify-center gap-2"
          >
            <Calendar className="w-5 h-5" />
            <span className="font-anton">FİKSTÜR</span>
          </Button>
          <Button
            onClick={() => navigate('/teams')}
            className="arcade-btn bg-gradient-to-r from-blue-500 to-blue-600 text-white py-6 border-b-4 border-blue-700 flex items-center justify-center gap-2"
          >
            <Shield className="w-5 h-5" />
            <span className="font-anton">TAKIMLAR</span>
          </Button>
        </div>

        {/* Back Button */}
        <Button
          onClick={() => navigate('/career-hub')}
          className="w-full arcade-btn bg-slate-600 hover:bg-slate-700 text-white py-6 border-b-4 border-slate-800"
        >
          Kariyere Dön
        </Button>
      </div>
    </div>
  );
}
