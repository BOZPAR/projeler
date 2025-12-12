import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertTriangle, Users } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function SocialLife() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [scandals, setScandals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (!oyuncuId) {
      navigate('/');
      return;
    }

    try {
      const [eventsRes, scandalsRes] = await Promise.all([
        axios.get(`${API}/social/events?oyuncu_id=${oyuncuId}`),
        axios.get(`${API}/scandals?oyuncu_id=${oyuncuId}`)
      ]);
      setEvents(eventsRes.data);
      setScandals(scandalsRes.data);
    } catch (error) {
      console.error(error);
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveEvent = async (eventId, secenekIndex) => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    try {
      await axios.post(`${API}/social/resolve-event?event_id=${eventId}&oyuncu_id=${oyuncuId}&secenek_index=${secenekIndex}`);
      toast.success('Olay çözüldü!');
      loadData();
    } catch (error) {
      console.error(error);
      toast.error('Olay çözülemedi');
    }
  };

  const handleResolveScandal = async (scandalId) => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    try {
      const response = await axios.post(`${API}/scandal/resolve?scandal_id=${scandalId}&oyuncu_id=${oyuncuId}`);
      const { itibar_kaybi, para_cezasi, mac_cezasi } = response.data;
      toast.error(`Skandal çözüldü: İtibar -${itibar_kaybi}, Para -₺${para_cezasi}, ${mac_cezasi} maç ceza`);
      loadData();
    } catch (error) {
      console.error(error);
      toast.error('Skandal çözülemedi');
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
    <div className="min-h-screen p-4 sm:p-6" data-testid="social-life-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            SOSYAL HAYAT
          </h1>
        </div>

        {scandals.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-red-400" />
              <h2 className="text-2xl font-anton uppercase text-red-400">SKANDALLAR</h2>
            </div>
            {scandals.map((scandal) => (
              <Card key={scandal.id} className="bg-gradient-to-br from-red-500/20 to-red-600/20 border-red-500/50 p-4 sm:p-6">
                <h3 className="text-xl font-anton uppercase text-white mb-2">{scandal.baslik}</h3>
                <p className="text-sm font-outfit text-slate-200 mb-4">{scandal.aciklama}</p>
                <div className="flex flex-wrap gap-2 mb-4 text-sm font-outfit">
                  <span className="bg-red-500/20 px-3 py-1 rounded-full text-red-200">İtibar -{scandal.itibar_kaybi}</span>
                  {scandal.para_cezasi > 0 && (
                    <span className="bg-red-500/20 px-3 py-1 rounded-full text-red-200">Ceza: ₺{scandal.para_cezasi}</span>
                  )}
                  {scandal.mac_cezasi > 0 && (
                    <span className="bg-red-500/20 px-3 py-1 rounded-full text-red-200">{scandal.mac_cezasi} maç ceza</span>
                  )}
                </div>
                <Button onClick={() => handleResolveScandal(scandal.id)} className="arcade-btn bg-red-500 hover:bg-red-600 text-white border-b-4 border-red-700">
                  Cezayı Kabul Et
                </Button>
              </Card>
            ))}
          </div>
        )}

        {events.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-400" />
              <h2 className="text-2xl font-anton uppercase text-blue-400">SOSYAL OLAYLAR</h2>
            </div>
            {events.map((event) => (
              <Card key={event.id} className="bg-gradient-to-br from-blue-500/20 to-purple-600/20 border-blue-500/50 p-4 sm:p-6">
                <h3 className="text-xl font-anton uppercase text-white mb-2">{event.baslik}</h3>
                <p className="text-sm sm:text-base font-outfit text-slate-200 mb-4">{event.aciklama}</p>
                <div className="space-y-2">
                  {event.secenekler.map((secenek, idx) => (
                    <Button key={idx} onClick={() => handleResolveEvent(event.id, idx)} className="w-full arcade-btn bg-blue-500/20 hover:bg-blue-500/40 text-white border-b-2 border-blue-500/50 text-left justify-start">
                      {secenek.text}
                    </Button>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}

        {events.length === 0 && scandals.length === 0 && (
          <Card className="bg-slate-800/90 p-8 text-center">
            <p className="text-lg font-outfit text-slate-300">Şu an sosyal olay veya skandal yok. Hayatın sakin!</p>
          </Card>
        )}

        <Button onClick={() => navigate('/career-hub')} className="w-full arcade-btn bg-slate-600 hover:bg-slate-700 text-white py-6 border-b-4 border-slate-800">
          Kariyere Dön
        </Button>
      </div>
    </div>
  );
}
