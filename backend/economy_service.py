import random

class EconomyService:
    """Ekonomi servisi - Para harcama, borç, yatırım"""
    
    # F6: Para Harcama Ürünleri
    LUXURY_ITEMS = {
        "araba_ekonomik": {"fiyat": 50000, "label": "Ekonomik Araba", "itibar": 2},
        "araba_spor": {"fiyat": 150000, "label": "Spor Araba", "itibar": 10},
        "araba_lüks": {"fiyat": 500000, "label": "Lüks Araba", "itibar": 25},
        
        "ev_daire": {"fiyat": 200000, "label": "Daire", "itibar": 5},
        "ev_villa": {"fiyat": 800000, "label": "Villa", "itibar": 30},
        
        "saat_orta": {"fiyat": 20000, "label": "Marka Saat", "itibar": 3},
        "saat_lüks": {"fiyat": 100000, "label": "Lüks Saat", "itibar": 15},
        
        "yatirim_isletme": {"fiyat": 300000, "label": "İşletme Yatırımı", "gelir": 10000},
        "yatirim_gayrimenkul": {"fiyat": 500000, "label": "Gayrimenkul", "gelir": 15000}
    }
    
    @staticmethod
    def can_afford(oyuncu_para: int, item_id: str) -> bool:
        """Alım gücü kontrolü"""
        item = EconomyService.LUXURY_ITEMS.get(item_id)
        if not item:
            return False
        return oyuncu_para >= item["fiyat"]
    
    @staticmethod
    def purchase_item(item_id: str):
        """Ürün satın al"""
        item = EconomyService.LUXURY_ITEMS.get(item_id)
        if not item:
            return None
        
        result = {
            "fiyat": item["fiyat"],
            "label": item["label"],
            "itibar_artis": item.get("itibar", 0),
            "haftalik_gelir": item.get("gelir", 0)
        }
        return result
    
    @staticmethod
    def should_trigger_debt(oyuncu_para: int, haftalik_maas: int) -> bool:
        """
        Borç durumu tetiklenmeli mi?
        """
        # Para maaşın altına düşerse borç riski
        return oyuncu_para < haftalik_maas * 2
    
    @staticmethod
    def calculate_tax_problem(yillik_kazanc: int) -> dict:
        """
        Vergi sorunu hesapla
        """
        if yillik_kazanc < 200000:
            return None
        
        # Yüksek kazançta vergi sorunu çıkabilir
        if random.random() < 0.15:
            vergi_borcu = int(yillik_kazanc * 0.25)
            return {
                "vergi_borcu": vergi_borcu,
                "aciklama": f"Vergi dairesi seni incelemeye aldı. {vergi_borcu}₺ vergi borcun var!",
                "son_odeme": 4  # 4 hafta
            }
        return None
    
    @staticmethod
    def generate_foreign_league_offer(oyuncu_level: int, oyuncu_itibar: int):
        """
        F9: Yabancı lig teklifi oluştur
        """
        if oyuncu_level < 8 or oyuncu_itibar < 60:
            return None
        
        leagues = [
            {"ulke": "Suudi Arabistan", "lig": "Saudi Pro League", "carpan": 4.0},
            {"ulke": "Çin", "lig": "Chinese Super League", "carpan": 3.5},
            {"ulke": "ABD", "lig": "MLS", "carpan": 2.5},
            {"ulke": "Katar", "lig": "Qatar Stars League", "carpan": 3.0},
            {"ulke": "BAE", "lig": "UAE Pro League", "carpan": 3.2}
        ]
        
        selected = random.choice(leagues)
        
        return {
            "ulke": selected["ulke"],
            "lig": selected["lig"],
            "maas_carpan": selected["carpan"],
            "aciklama": f"{selected['ulke']} liginden çok yüksek maaşlı teklif aldın!"
        }
