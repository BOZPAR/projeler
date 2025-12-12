import random
from typing import List, Tuple
from models import MatchHighlight

class GameEngine:
    """Maç simülasyon motoru"""
    
    @staticmethod
    def simulate_match(oyuncu_guc: int, rakip_guc: int, oyuncu_form: int) -> Tuple[int, int, List[MatchHighlight], float]:
        """
        Maç simülasyonu yap
        Returns: (ev_skor, deplasman_skor, highlights, oyuncu_rating)
        """
        highlights = []
        oyuncu_gol = 0
        oyuncu_asist = 0
        rating = 6.0
        
        # 3-6 kritik pozisyon üret
        highlight_sayisi = random.randint(3, 6)
        
        for i in range(highlight_sayisi):
            dakika = random.randint(5, 90)
            
            # Pozisyon tipi belirleme
            tip_secim = random.choices(
                ["sut", "pas", "kafa", "orta", "frikiK"],
                weights=[40, 25, 15, 10, 10]
            )[0]
            
            # Başarı şansı hesapla (form + güç etkisi)
            basari_sansi = (oyuncu_guc + oyuncu_form) / 200.0
            basari_sansi = min(max(basari_sansi, 0.3), 0.8)  # 0.3-0.8 arası
            
            basarili = random.random() < basari_sansi
            
            if tip_secim in ["sut", "kafa", "frikiK"]:
                if basarili:
                    # Gol olma şansı
                    gol_sansi = 0.6 if tip_secim == "frikiK" else 0.5
                    if random.random() < gol_sansi:
                        sonuc = "gol"
                        oyuncu_gol += 1
                        rating += 1.5
                    else:
                        sonuc = random.choice(["kacti", "kurtardi"])
                        rating += 0.3
                else:
                    sonuc = random.choice(["blok", "kacti"])
                    rating -= 0.2
            elif tip_secim == "pas":
                if basarili:
                    sonuc = "basarili"
                    # Asist olabilir
                    if random.random() < 0.4:
                        oyuncu_asist += 1
                        rating += 1.0
                    else:
                        rating += 0.4
                else:
                    sonuc = "basarisiz"
                    rating -= 0.3
            else:  # orta
                sonuc = "basarili" if basarili else "basarisiz"
                rating += 0.5 if basarili else -0.2
            
            highlight = MatchHighlight(
                tip=tip_secim,
                sonuc=sonuc,
                dakika=dakika,
                rating_etkisi=rating - 6.0
            )
            highlights.append(highlight)
        
        # Takım skorları (oyuncu golü + takım golleri)
        takim_gol = random.randint(0, 2)
        rakip_gol = random.randint(0, 2)
        
        ev_skor = oyuncu_gol + takim_gol
        deplasman_skor = rakip_gol
        
        # Rating'i normalize et
        rating = max(3.0, min(10.0, rating))
        
        return ev_skor, deplasman_skor, highlights, round(rating, 1)
    
    @staticmethod
    def evaluate_draw_quality(cizgi_data: dict, highlight_tip: str) -> float:
        """
        Oyuncunun çizdiği çizginin kalitesini değerlendir
        Returns: 0.0 (kötü) - 1.0 (mükemmel) arası skor
        """
        # MVP'de basitleştirilmiş: random + küçük hesaplama
        # İleride gerçek çizgi analizi yapılabilir
        
        if not cizgi_data:
            return 0.5
        
        # Çizgi uzunluğu
        points = cizgi_data.get('points', [])
        if len(points) < 2:
            return 0.3
        
        # Basit kalite skoru (2-10 nokta arası ideal)
        if 2 <= len(points) <= 10:
            kalite = 0.7 + random.uniform(-0.2, 0.3)
        else:
            kalite = 0.5 + random.uniform(-0.2, 0.2)
        
        return max(0.0, min(1.0, kalite))
    
    @staticmethod
    def calculate_xp_gain(rating: float, kazandi_mi: bool, goller: int) -> int:
        """Maçtan kazanılan XP hesapla"""
        base_xp = 100
        rating_bonus = int((rating - 6.0) * 20)
        win_bonus = 50 if kazandi_mi else 0
        goal_bonus = goller * 30
        
        total_xp = base_xp + rating_bonus + win_bonus + goal_bonus
        return max(50, total_xp)
