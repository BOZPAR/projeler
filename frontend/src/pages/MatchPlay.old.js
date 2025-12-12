import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Play, Pause } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function MatchPlay() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  
  const [matchMinute, setMatchMinute] = useState(0);
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawPath, setDrawPath] = useState([]);
  const [commentary, setCommentary] = useState('Maça başlamak için BAŞLA tuşuna bas!');
  
  const timerRef = useRef(null);

  useEffect(() => {
    if (isPlaying && matchMinute < 90) {
      timerRef.current = setInterval(() => {
        setMatchMinute(prev => {
          if (prev >= 90) {
            finishMatch();
            return prev;
          }
          
          // Her 10 dakikada bir olay
          if ((prev + 1) % 10 === 0) {
            generateRandomEvent(prev + 1);
          }
          
          return prev + 1;
        });
      }, 1000); // 1 saniye = 1 dakika
      
      return () => clearInterval(timerRef.current);
    }
  }, [isPlaying, matchMinute]);

  const generateRandomEvent = (minute) => {
    const events = [
      'Tehlikeli atak!',
      'Korner kazanıldı!',
      'Şut!',
      'Kurtarış!',
      'Pas başarılı!',
      'Top ele geçti!'
    ];
    
    const event = events[Math.floor(Math.random() * events.length)];
    setCommentary(`${minute}' - ${event}`);
    
    // Random gol şansı (her 10 dakikada %30)
    if (Math.random() < 0.3) {
      if (Math.random() < 0.5) {
        setHomeScore(prev => prev + 1);
        setCommentary(`${minute}' - ⚽ GOOOL! Ev sahibi!`);
        toast.success('⚽ GOOOL!');
      } else {
        setAwayScore(prev => prev + 1);
        setCommentary(`${minute}' - ⚽ GOOOL! Deplasman!`);
      }
    }
  };

  const handleStartMatch = () => {
    setIsPlaying(true);
    setCommentary('Maç başladı! 1. dakika...');
  };

  const handlePauseMatch = () => {
    setIsPlaying(false);
    setCommentary('Maç duraklatıldı');
    clearInterval(timerRef.current);
  };

  const finishMatch = async () => {
    setIsPlaying(false);
    clearInterval(timerRef.current);
    setCommentary('Maç bitti! Sonuçlar kaydediliyor...');
    
    const oyuncuId = localStorage.getItem('oyuncu_id');
    
    try {
      await axios.post(`${API}/match/simulate/${matchId}?oyuncu_id=${oyuncuId}`);
      
      setTimeout(() => {
        navigate(`/match/result/${matchId}`);
      }, 2000);
    } catch (error) {
      console.error(error);
      toast.error('Maç kaydedilemedi');
    }
  };

  // Canvas çizim fonksiyonları
  const handleCanvasMouseDown = (e) => {
    if (!isPlaying || matchMinute >= 90) return;
    setIsDrawing(true);
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setDrawPath([{ x, y }]);
  };

  const handleCanvasTouchStart = (e) => {
    if (!isPlaying || matchMinute >= 90) return;
    e.preventDefault();
    setIsDrawing(true);
    const rect = canvasRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    setDrawPath([{ x, y }]);
  };

  const handleCanvasMouseMove = (e) => {
    if (!isDrawing) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setDrawPath(prev => [...prev, { x, y }]);
    
    // Canvas'a çiz
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    if (drawPath.length > 0) {
      const lastPoint = drawPath[drawPath.length - 1];
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const handleCanvasTouchMove = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    handleCanvasMouseMove({ clientX: touch.clientX, clientY: touch.clientY });
  };

  const handleCanvasMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    
    // Top hareketi simüle et
    if (drawPath.length > 2) {
      const lastPoint = drawPath[drawPath.length - 1];
      
      // Gol kontrolü (kale alanı - üst kısım)
      const canvas = canvasRef.current;
      const goalAreaLeft = canvas.width * 0.3;
      const goalAreaRight = canvas.width * 0.7;
      const goalLine = canvas.height * 0.15;
      
      if (lastPoint.y < goalLine && lastPoint.x > goalAreaLeft && lastPoint.x < goalAreaRight) {
        setHomeScore(prev => prev + 1);
        setCommentary(`${matchMinute}' - ⚽ GOOOOL! Harika çizim!`);
        toast.success('⚽ GOOOOL! +1 Skor');
      } else {
        const messages = ['İyi deneme!', 'Çok yaklaştı!', 'Şut kötü değil!', 'Bir dahaki sefere!'];
        setCommentary(`${matchMinute}' - ${messages[Math.floor(Math.random() * messages.length)]}`);
      }
      
      // Canvas temizle
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    
    setDrawPath([]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
  }, []);

  return (
    <div className="min-h-screen p-4 sm:p-6 bg-gradient-to-b from-slate-900 to-slate-800" data-testid="match-play-screen">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Score Display */}
        <Card className="bg-gradient-to-r from-slate-900 to-slate-800 border-2 border-slate-700 p-6">
          <div className="flex items-center justify-between">
            <div className="text-center flex-1">
              <div className="text-5xl font-anton text-white">{homeScore}</div>
              <div className="text-sm text-slate-400 font-outfit mt-1">Ev Sahibi</div>
            </div>
            
            <div className="text-center px-6">
              <div className="text-6xl font-anton text-yellow-400">{matchMinute}'</div>
              <div className="text-sm text-slate-400 font-outfit">/ 90'</div>
            </div>
            
            <div className="text-center flex-1">
              <div className="text-5xl font-anton text-white">{awayScore}</div>
              <div className="text-sm text-slate-400 font-outfit mt-1">Deplasman</div>
            </div>
          </div>
        </Card>

        {/* Commentary */}
        <Card className="bg-blue-500/10 border-2 border-blue-500/30 p-4 text-center">
          <div className="text-xl font-outfit text-white animate-pulse">{commentary}</div>
        </Card>

        {/* Playing Field Canvas */}
        <Card className="bg-gradient-to-b from-green-700 to-green-800 border-4 border-white/20 p-0 overflow-hidden relative">
          {/* Field Markings */}
          <div className="absolute inset-0 pointer-events-none z-0">
            {/* Center Line */}
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-white/50"></div>
            {/* Center Circle */}
            <div className="absolute top-1/2 left-1/2 w-32 h-32 border-2 border-white/50 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            {/* Goal Areas */}
            <div className="absolute top-0 left-1/4 right-1/4 h-24 border-2 border-white/50 border-t-0 bg-white/5"></div>
            <div className="absolute bottom-0 left-1/4 right-1/4 h-24 border-2 border-white/50 border-b-0 bg-white/5"></div>
          </div>

          {/* Canvas for Drawing */}
          <canvas
            ref={canvasRef}
            className="w-full h-96 sm:h-[500px] relative z-10 cursor-crosshair"
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
            onTouchStart={handleCanvasTouchStart}
            onTouchMove={handleCanvasTouchMove}
            onTouchEnd={handleCanvasMouseUp}
          />

          {/* Instructions Overlay */}
          {!isPlaying && matchMinute === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-20">
              <div className="text-center p-8">
                <h2 className="text-3xl font-anton text-white mb-4">Nasıl Oynanır?</h2>
                <p className="text-lg font-outfit text-slate-200 mb-2">✏️ Parmağınla veya mouse ile çizerek topu yönlendir</p>
                <p className="text-lg font-outfit text-slate-200 mb-2">⚽ Üst kalede gol atmaya çalış</p>
                <p className="text-lg font-outfit text-slate-200 mb-6">⏱️ 1 saniye = 1 dakika</p>
              </div>
            </div>
          )}
        </Card>

        {/* Controls */}
        <div className="flex gap-4">
          {!isPlaying ? (
            <Button
              onClick={handleStartMatch}
              disabled={matchMinute >= 90}
              className="flex-1 arcade-btn bg-gradient-to-r from-green-500 to-green-600 text-white py-6 text-xl border-b-4 border-green-700 flex items-center justify-center gap-2"
            >
              <Play className="w-6 h-6" />
              <span className="font-anton">{matchMinute === 0 ? 'BAŞLA' : 'DEVAM ET'}</span>
            </Button>
          ) : (
            <Button
              onClick={handlePauseMatch}
              className="flex-1 arcade-btn bg-gradient-to-r from-yellow-500 to-yellow-600 text-white py-6 text-xl border-b-4 border-yellow-700 flex items-center justify-center gap-2"
            >
              <Pause className="w-6 h-6" />
              <span className="font-anton">DURAKLAT</span>
            </Button>
          )}
          
          {matchMinute >= 90 && (
            <Button
              onClick={finishMatch}
              className="flex-1 arcade-btn bg-gradient-to-r from-blue-500 to-blue-600 text-white py-6 text-xl border-b-4 border-blue-700"
            >
              <span className="font-anton">SONUÇLARI GÖR</span>
            </Button>
          )}
        </div>

        {/* Help Text */}
        {isPlaying && (
          <Card className="bg-slate-800/50 border border-slate-700 p-4 text-center">
            <p className="text-sm font-outfit text-slate-300">
              💡 İpucu: Üst kaleye doğru çizerek gol atmayı dene!
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
