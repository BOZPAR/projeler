import random

class NationalTeamService:
    """Milli takım servisi"""
    
    @staticmethod
    def should_call_up(oyuncu_level: int, itibar: int, son_performans: list) -> bool:
        """
        Oyuncu milli takıma çağrılmalı mı?
        """
        # Minimum kriterler
        if oyuncu_level < 5:
            return False
        
        if itibar < 40:
            return False
        
        # Performans kontrolü
        if son_performans:
            avg_rating = sum(son_performans) / len(son_performans)
            if avg_rating < 7.0:
                return False
        
        # Şans faktörü (her 10 maçta 1)
        return random.random() < 0.1
    
    @staticmethod
    def generate_national_match_opponent() -> str:
        """
        Rakip ülke oluştur
        """
        opponents = [
            "Almanya", "Fransa", "İtalya", "İspanya", "Portekiz",
            "Hollanda", "Belçika", "İngiltere", "Arjantin", "Brezilya",
            "Japonya", "Güney Kore", "Meksika", "ABD", "Rusya",
            "Polonya", "İsveç", "Norveç", "Danimarka", "İsviçre"
        ]
        return random.choice(opponents)
    
    @staticmethod
    def calculate_national_match_importance(mac_turu: str) -> int:
        """
        Milli maç önem seviyesini hesapla
        """
        importance_map = {
            "hazirlik": 2,
            "eleme": 3,
            "playoff": 4,
            "final": 5
        }
        return importance_map.get(mac_turu, 2)
