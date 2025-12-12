class ClubStatusService:
    """Kulüp içi statü yönetimi servisi"""
    
    @staticmethod
    def calculate_status(son_5_mac_rating: list, hoca_guveni: int) -> str:
        """
        Oyuncunun kulüp statüsünü hesapla
        """
        if not son_5_mac_rating:
            return "rotasyon"
        
        avg_rating = sum(son_5_mac_rating) / len(son_5_mac_rating)
        
        # İlk 11 kriterleri
        if avg_rating >= 7.5 and hoca_guveni >= 70:
            return "ilk_11"
        
        # Yedek kriterleri
        elif avg_rating < 6.0 or hoca_guveni < 30:
            return "yedek"
        
        # Rotasyon
        else:
            return "rotasyon"
    
    @staticmethod
    def update_coach_confidence(current: int, rating: float, kazandi_mi: bool) -> int:
        """
        Hocanın güvenini güncelle
        """
        change = 0
        
        # Rating bazlı değişim
        if rating >= 8.0:
            change += 5
        elif rating >= 7.0:
            change += 2
        elif rating < 6.0:
            change -= 3
        elif rating < 5.0:
            change -= 5
        
        # Kazanma/kaybetme etkisi
        if kazandi_mi:
            change += 2
        else:
            change -= 2
        
        new_confidence = max(0, min(100, current + change))
        return new_confidence
