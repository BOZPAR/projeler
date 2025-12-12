from models import Achievement

class AchievementService:
    """Başarı kontrol ve ödüllendirme servisi"""
    
    @staticmethod
    async def check_and_award(db, oyuncu_id: str, career_data: dict, match_data: dict = None):
        """
        Başarıları kontrol et ve ödüllendir
        """
        achievements_to_add = []
        
        toplam_gol = career_data.get('toplam_gol', 0)
        toplam_asist = career_data.get('toplam_asist', 0)
        
        # İlk gol kontrolü
        if toplam_gol == 1:
            existing = await db.achievements.find_one({
                "oyuncu_id": oyuncu_id,
                "tip": "ilk_gol"
            })
            if not existing:
                achievements_to_add.append(Achievement(
                    oyuncu_id=oyuncu_id,
                    tip="ilk_gol",
                    baslik="İlk Gol!",
                    aciklama="Kariyerinde ilk golünü attın!"
                ))
        
        # Hat-trick kontrolü (maç bazlı)
        if match_data and match_data.get('oyuncu_gol', 0) >= 3:
            existing = await db.achievements.find_one({
                "oyuncu_id": oyuncu_id,
                "tip": "hat_trick"
            })
            if not existing:
                achievements_to_add.append(Achievement(
                    oyuncu_id=oyuncu_id,
                    tip="hat_trick",
                    baslik="Hat-Trick!",
                    aciklama="Tek maçta 3 gol attın!"
                ))
        
        # 10 gol kontrolü
        if toplam_gol >= 10:
            existing = await db.achievements.find_one({
                "oyuncu_id": oyuncu_id,
                "tip": "10_gol"
            })
            if not existing:
                achievements_to_add.append(Achievement(
                    oyuncu_id=oyuncu_id,
                    tip="10_gol",
                    baslik="10 Gol!",
                    aciklama="Kariyerinde 10 gol attın!"
                ))
        
        # 50 gol kontrolü
        if toplam_gol >= 50:
            existing = await db.achievements.find_one({
                "oyuncu_id": oyuncu_id,
                "tip": "50_gol"
            })
            if not existing:
                achievements_to_add.append(Achievement(
                    oyuncu_id=oyuncu_id,
                    tip="50_gol",
                    baslik="50 Gol Efsanesi!",
                    aciklama="Kariyerinde 50 gol attın! İnanılmaz!"
                ))
        
        # Başarıları kaydet
        if achievements_to_add:
            await db.achievements.insert_many([a.model_dump() for a in achievements_to_add])
        
        return len(achievements_to_add)
