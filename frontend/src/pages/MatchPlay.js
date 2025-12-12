import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Play, Pause, Zap } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// MATCH STATES
const MATCH_STATE = {
  READY: 'READY',
  SIMULATION: 'SIMULATION',
  HIGHLIGHT: 'HIGHLIGHT',
  FINISHED: 'FINISHED'
};

// Player positions (2D coordinates)
const PLAYER_POSITIONS = {
  // HOME TEAM (4-4-2)
  HOME_GK:   { x: 250, y: 60 },

  HOME_DEF1: { x: 120, y: 130 },
  HOME_DEF2: { x: 190, y: 130 },
  HOME_DEF3: { x: 310, y: 130 },
  HOME_DEF4: { x: 380, y: 130 },

  HOME_MID1: { x: 120, y: 230 },
  HOME_MID2: { x: 190, y: 230 },
  HOME_MID3: { x: 310, y: 230 },
  HOME_MID4: { x: 380, y: 230 },

  HOME_FW1:  { x: 200, y: 330 },
  HOME_FW2:  { x: 300, y: 330 },

  // AWAY TEAM (4-4-2)
  AWAY_GK:   { x: 250, y: 540 },

  AWAY_DEF1: { x: 120, y: 470 },
  AWAY_DEF2: { x: 190, y: 470 },
  AWAY_DEF3: { x: 310, y: 470 },
  AWAY_DEF4: { x: 380, y: 470 },

  AWAY_MID1: { x: 120, y: 370 },
  AWAY_MID2: { x: 190, y: 370 },
  AWAY_MID3: { x: 310, y: 370 },
  AWAY_MID4: { x: 380, y: 370 },

  AWAY_FW1:  { x: 200, y: 270 },
  AWAY_FW2:  { x: 300, y: 270 },
};

export default function MatchPlay() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  
  // Match state
  const [matchState, setMatchState] = useState(MATCH_STATE.READY);
  const [matchMinute, setMatchMinute] = useState(0);
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [commentary, setCommentary] = useState('Maça başlamak için BAŞLA tuşuna bas!');
  
  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawPath, setDrawPath] = useState([]);
  
  // Player positions with animation
  const [playerPositions, setPlayerPositions] = useState(PLAYER_POSITIONS);
  const [ballPosition, setBallPosition] = useState({ x: 250, y: 300 });
  
  const timerRef = useRef(null);
  const matchStatsRef = useRef({
    homeGoals: 0,
    awayGoals: 0,
    homeShots: 0,
    awayShots: 0,
    playerGoals: 0,
    playerShots: 0
  });

  // ===== MERKEZI GOL FONKSİYONU =====
  const registerGoal = (team, isPlayerGoal = false) => {
    if (team === 'home') {
      setHomeScore(prev => prev + 1);
      matchStatsRef.current.homeGoals += 1;
      if (isPlayerGoal) {
        matchStatsRef.current.playerGoals += 1;
      }
    } else {
      setAwayScore(prev => prev + 1);
      matchStatsRef.current.awayGoals += 1;
    }
    
    // Gol animasyonu ve yorum
    setCommentary(`${matchMinute}' - ⚽ GOOOOL! ${team === 'home' ? 'Ev Sahibi' : 'Deplasman'}!`);
    toast.success(`⚽ GOOOOL! ${isPlayerGoal ? 'SENİN GOLÜN!' : ''}`);
    
    // Topu orta yere getir
    setBallPosition({ x: 250, y: 300 });
  };

  // ===== ÇİZGİ DEĞERLENDİRME SİSTEMİ =====
  const evaluateShot = (path) => {
    if (path.length < 3) return { result: 'invalid', quality: 0 };
    
    const start = path[0];
    const end = path[path.length - 1];
    
    // 1. Mesafe hesapla
    const directDistance = Math.sqrt(
      Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)
    );
    
    // 2. Gerçek path uzunluğu
    let pathLength = 0;
    for (let i = 1; i < path.length; i++) {
      pathLength += Math.sqrt(
        Math.pow(path[i].x - path[i-1].x, 2) + 
        Math.pow(path[i].y - path[i-1].y, 2)
      );
    }
    
    // 3. Dolambaçlılık oranı (1'e yakın = düz, yüksek = çok kıvrımlı)
    const tortuosity = pathLength / (directDistance || 1);
    
    // 4. Saçma çizgi kontrolü
    if (tortuosity > 2.5) {
      return { result: 'invalid', quality: 0, reason: 'Çok kıvrımlı!' };
    }
    
    // 5. Kale kontrolü
    const canvas = canvasRef.current;
    const goalLeft = canvas.width * 0.3;
    const goalRight = canvas.width * 0.7;
    const goalTop = 30;
    const goalBottom = 80;
    
    const inGoalArea = end.y < goalBottom && end.y > goalTop && 
                       end.x > goalLeft && end.x < goalRight;
    
    // 6. Şut kalitesi hesapla (0-100)
    let quality = 50;
    
    // Düzlük bonusu (düz çizgi iyi)
    if (tortuosity < 1.2) quality += 30;
    else if (tortuosity < 1.5) quality += 15;
    else quality -= 10;
    
    // Mesafe bonusu (uzun şut daha zor)
    if (directDistance > 200) quality -= 10;
    else if (directDistance < 100) quality += 10;
    
    // Hedef bonusu (kaleye yakınlık)
    if (inGoalArea) {
      quality += 20;
      // Kale merkezine yakınlık
      const goalCenterX = canvas.width / 2;
      const distanceFromCenter = Math.abs(end.x - goalCenterX);
      if (distanceFromCenter < 50) quality += 10;
    } else {
      quality -= 20;
    }
    
    // 7. Sonuç belirleme (olasılıklı)
    quality = Math.max(0, Math.min(100, quality));
    const random = Math.random() * 100;
    
    let result;
    if (random < quality * 0.7) {
      result = 'goal';
    } else if (random < quality * 0.85) {
      result = 'save';
    } else {
      result = 'miss';
    }
    
    return { result, quality, tortuosity, inGoalArea };
  };

  // ===== SİMÜLASYON LOOP =====
  useEffect(() => {
    if (matchState === MATCH_STATE.SIMULATION && matchMinute < 90) {
      timerRef.current = setInterval(() => {
       setMatchMinute(prev => {
  const newMinute = prev + 1;

  // 90'a ulaştıysak maçı bitir
  if (newMinute >= 90) {
    setMatchState(MATCH_STATE.FINISHED);
    return 90; // dakika 90'da sabitlensin
  }

  // Her 15 dakikada bir highlight fırsatı
  if (newMinute % 15 === 0 && Math.random() < 0.6) {
    triggerHighlight();
  }

  // Her 20 dakikada simülasyon golü (%40 şans)
  if (newMinute % 20 === 0 && Math.random() < 0.4) {
    const scorer = Math.random() < 0.5 ? 'home' : 'away';
    registerGoal(scorer, false);
  }

  return newMinute;
});
 
      }, 1000); // 1 saniye = 1 dakika
      
      return () => clearInterval(timerRef.current);
    }
  }, [matchState, matchMinute]);

  // ===== HIGHLIGHT TRİGGER =====
  const triggerHighlight = () => {
    setMatchState(MATCH_STATE.HIGHLIGHT);
    clearInterval(timerRef.current);
    setCommentary(`${matchMinute}' - 🔥 KRİTİK AN! Şut çek!`);
    toast.info('⚡ ŞUT ZAMANI! Canvas\'ta çiz!', { duration: 3000 });
    
      // 10 saniye sonra otomatik devam
  setTimeout(() => {
    setMatchState(prev => {
      if (prev !== MATCH_STATE.HIGHLIGHT) {
        // Maç zaten bitmiş veya başka state'e geçmiş, dokunma
        return prev;
      }
      setCommentary(`${matchMinute}' - Fırsat kaçtı...`);
      return MATCH_STATE.SIMULATION;
    });
  }, 10000);

  };

  // ===== CANVAS ÇİZİM =====
  const handleCanvasMouseDown = (e) => {
    if (matchState !== MATCH_STATE.HIGHLIGHT) return;
    
    setIsDrawing(true);
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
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
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#60A5FA';
    
    if (drawPath.length > 0) {
      const lastPoint = drawPath[drawPath.length - 1];
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const handleCanvasMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    
    matchStatsRef.current.playerShots += 1;
    matchStatsRef.current.homeShots += 1;
    
    // ÇİZGİ DEĞERLENDİR
    const evaluation = evaluateShot(drawPath);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (evaluation.result === 'invalid') {
      setCommentary(`${matchMinute}' - 🚫 Geçersiz şut! ${evaluation.reason}`);
      toast.error(evaluation.reason);
    } else if (evaluation.result === 'goal') {
      registerGoal('home', true);
    } else if (evaluation.result === 'save') {
      setCommentary(`${matchMinute}' - 🧤 Kaleci kurtardı! (Kalite: ${evaluation.quality.toFixed(0)})`);
      toast.warning('Kaleci kurtardı!');
    } else {
      setCommentary(`${matchMinute}' - ⛔ Şut auta gitti! (Kalite: ${evaluation.quality.toFixed(0)})`);
      toast.error('Auta gitti!');
    }
    
    // Canvas temizle
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    redrawField(ctx);
    
    setDrawPath([]);
    
    // Highlight bitir, gerekiyorsa simülasyona dön
setTimeout(() => {
  setMatchState(prev =>
    prev === MATCH_STATE.HIGHLIGHT ? MATCH_STATE.SIMULATION : prev
  );
}, 2000);

  };

  // ===== MAÇI BAŞLAT =====
  const handleStartMatch = () => {
    setMatchState(MATCH_STATE.SIMULATION);
    setCommentary('Maç başladı! 1. dakika...');
  };

  // ===== MAÇI BİTİR =====
  const finishMatch = async () => {
    setMatchState(MATCH_STATE.FINISHED);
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

  // ===== CANVAS RENDER =====
  const redrawField = (ctx) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;

    // Arka plan (stadyum karanlık ton)
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    const fieldMarginX = 40;
    const fieldMarginY = 60;
    const fieldWidth = width - fieldMarginX * 2;
    const fieldHeight = height - fieldMarginY * 2;

    const fieldLeft = fieldMarginX;
    const fieldTop = fieldMarginY;

    // Tribünler (üst ve alt)
    const standHeight = 40;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(fieldLeft, fieldTop - standHeight, fieldWidth, standHeight);
    ctx.fillRect(fieldLeft, fieldTop + fieldHeight, fieldWidth, standHeight);

    // Tribünlerde kalabalık noktalar
    ctx.fillStyle = '#f97316';
    for (let i = 0; i < 40; i++) {
      const x = fieldLeft + Math.random() * fieldWidth;
      const yTop = fieldTop - standHeight + 8 + Math.random() * (standHeight - 16);
      const yBottom = fieldTop + fieldHeight + 8 + Math.random() * (standHeight - 16);
      ctx.fillRect(x, yTop, 3, 3);
      ctx.fillRect(x, yBottom, 3, 3);
    }

    // Saha zemini
    ctx.fillStyle = '#065f46';
    ctx.fillRect(fieldLeft, fieldTop, fieldWidth, fieldHeight);

    // Çim çizgileri (dikey şeritler)
    const stripeCount = 8;
    const stripeWidth = fieldWidth / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(16,185,129,0.25)';
        ctx.fillRect(fieldLeft + i * stripeWidth, fieldTop, stripeWidth, fieldHeight);
      }
    }

    // Dış çizgi
    ctx.strokeStyle = '#f9fafb';
    ctx.lineWidth = 3;
    ctx.strokeRect(fieldLeft, fieldTop, fieldWidth, fieldHeight);

    // Orta çizgi
    ctx.beginPath();
    ctx.moveTo(fieldLeft, fieldTop + fieldHeight / 2);
    ctx.lineTo(fieldLeft + fieldWidth, fieldTop + fieldHeight / 2);
    ctx.stroke();

    // Orta yuvarlak
    ctx.beginPath();
    ctx.arc(fieldLeft + fieldWidth / 2, fieldTop + fieldHeight / 2, 40, 0, Math.PI * 2);
    ctx.stroke();

    // Ceza sahaları
    const boxWidth = fieldWidth * 0.5;
    const boxDepth = 70;

    // Üst ceza sahası
    ctx.strokeRect(
      fieldLeft + (fieldWidth - boxWidth) / 2,
      fieldTop,
      boxWidth,
      boxDepth
    );

    // Alt ceza sahası
    ctx.strokeRect(
      fieldLeft + (fieldWidth - boxWidth) / 2,
      fieldTop + fieldHeight - boxDepth,
      boxWidth,
      boxDepth
    );

    // Kale çizgileri
    const goalWidth = fieldWidth * 0.3;
    const goalDepth = 14;

    // Üst kale
    ctx.strokeRect(
      fieldLeft + (fieldWidth - goalWidth) / 2,
      fieldTop - goalDepth,
      goalWidth,
      goalDepth
    );

    // Alt kale
    ctx.strokeRect(
      fieldLeft + (fieldWidth - goalWidth) / 2,
      fieldTop + fieldHeight,
      goalWidth,
      goalDepth
    );

    // Penaltı noktaları
    ctx.beginPath();
    ctx.arc(fieldLeft + fieldWidth / 2, fieldTop + boxDepth * 0.6, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#f9fafb';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(
      fieldLeft + fieldWidth / 2,
      fieldTop + fieldHeight - boxDepth * 0.6,
      2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Oyuncular (2D daireler)
    Object.entries(playerPositions).forEach(([key, pos]) => {
      const isHome = key.startsWith('HOME');
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = isHome ? '#3B82F6' : '#EF4444';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Top
    ctx.beginPath();
    ctx.arc(ballPosition.x, ballPosition.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF';
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      
      const ctx = canvas.getContext('2d');
      redrawField(ctx);
      
      // Animation loop
      const animate = () => {
        if (matchState === MATCH_STATE.SIMULATION) {
          // Oyuncular hafif hareket etsin
          setPlayerPositions(prev => {
            const newPos = {};
            Object.entries(prev).forEach(([key, pos]) => {
              newPos[key] = {
                x: pos.x + (Math.random() - 0.5) * 2,
                y: pos.y + (Math.random() - 0.5) * 2
              };
            });
            return newPos;
          });

          // Top sahada hafifçe hareket etsin
          setBallPosition(prev => {
            const maxX = canvas.width - 60;
            const minX = 60;
            const maxY = canvas.height - 80;
            const minY = 80;
            let x = prev.x + (Math.random() - 0.5) * 1.5;
            let y = prev.y + (Math.random() - 0.5) * 1.5;
            if (x < minX) x = minX;
            if (x > maxX) x = maxX;
            if (y < minY) y = minY;
            if (y > maxY) y = maxY;
            return { x, y };
          });
          
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          redrawField(ctx);
        }
        
        animationRef.current = requestAnimationFrame(animate);
      };
      
      animate();
      
      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }
  }, [matchState, playerPositions, ballPosition]);

  return (
    <div className="min-h-screen p-4 sm:p-6 bg-gradient-to-b from-slate-900 to-slate-800">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Score */}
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

        {/* State Indicator */}
        <Card className={`p-4 text-center border-2 ${
          matchState === MATCH_STATE.HIGHLIGHT ? 'bg-orange-500/20 border-orange-500 animate-pulse' : 
          matchState === MATCH_STATE.SIMULATION ? 'bg-green-500/10 border-green-500/30' :
          'bg-blue-500/10 border-blue-500/30'
        }`}>
          <div className="flex items-center justify-center gap-3">
            {matchState === MATCH_STATE.HIGHLIGHT && <Zap className="w-6 h-6 text-orange-400 animate-bounce" />}
            <div className="text-xl font-outfit text-white">{commentary}</div>
            {matchState === MATCH_STATE.HIGHLIGHT && <Zap className="w-6 h-6 text-orange-400 animate-bounce" />}
          </div>
        </Card>

        {/* Field Canvas */}
        <Card className="bg-gradient-to-b from-green-700 to-green-800 border-4 border-white/20 p-0 relative">
          <canvas
            ref={canvasRef}
            className="w-full h-[600px] relative z-10 cursor-crosshair"
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
          />
          
          {matchState === MATCH_STATE.READY && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-20">
              <div className="text-center p-8">
                <h2 className="text-3xl font-anton text-white mb-4">YENİ SİSTEM!</h2>
                <p className="text-lg font-outfit text-slate-200 mb-2">⚡ Simülasyon + Highlight sistemi</p>
                <p className="text-lg font-outfit text-slate-200 mb-2">🎯 Akıllı çizgi değerlendirme</p>
                <p className="text-lg font-outfit text-slate-200 mb-6">👥 Oyuncular sahada!</p>
              </div>
            </div>
          )}
        </Card>

        {/* Controls */}
        <div className="flex gap-4">
          {matchState === MATCH_STATE.READY && (
            <Button
              onClick={handleStartMatch}
              className="flex-1 arcade-btn bg-gradient-to-r from-green-500 to-green-600 text-white py-6 text-xl border-b-4 border-green-700"
            >
              <Play className="w-6 h-6 mr-2" />
              <span className="font-anton">BAŞLA</span>
            </Button>
          )}
          
          {matchState === MATCH_STATE.FINISHED && (
            <Button
              onClick={finishMatch}
              className="flex-1 arcade-btn bg-gradient-to-r from-blue-500 to-blue-600 text-white py-6 text-xl border-b-4 border-blue-700"
            >
              <span className="font-anton">SONUÇLARI GÖR</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
