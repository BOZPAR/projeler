import random
from models import BriberyOffer

class DarkWorldService:
    """Karanlık dünya servisi - Rüşvet, bahis, mafya"""
    
    @staticmethod
    def should_offer_bribery(oyuncu_itibar: int, oyuncu_para: int) -> bool:
        """
        Rüşvet teklifi gelmeli mi?
        """
        # Düşük itibar veya yüksek para → daha fazla teklif
        risk = 0.05  # Base %5
        
        if oyuncu_itibar < 40:
            risk += 0.10
        
        if oyuncu_para > 100000:
            risk += 0.05
        
        return random.random() < risk
    
    @staticmethod
    def generate_bribery_offer(oyuncu_id: str) -> BriberyOffer:
        """
        Rüşvet teklifi oluştur
        """
        tip_secim = random.choice(["rusvet_hakem", "mac_satma", "bahis_teklifi"])
        
        offers = {
            "rusvet_hakem": {
                "miktar": random.randint(20000, 50000),
                "aciklama": "Şüpheli bir adam yaklaşıyor: 'Yarınki maçta hakem sana yardımcı olabilir. Sadece küçük bir ücret...'"
            },
            "mac_satma": {
                "miktar": random.randint(50000, 150000),
                "aciklama": "Gizemli bir numara mesaj atıyor: 'Yarın maçı kaybederseniz, çok para kazanacaksınız. İlgilenirmisiniz?'"
            },
            "bahis_teklifi": {
                "miktar": random.randint(30000, 80000),
                "aciklama": "Tanımadığın biri kulüpte yaklaşıyor: 'Maça bahis koyuyorum, içerden bilgi lazım. Yarınki maç ne olacak?'"
            }
        }
        
        selected = offers[tip_secim]
        
        return BriberyOffer(
            oyuncu_id=oyuncu_id,
            tip=tip_secim,
            miktar=selected["miktar"],
            aciklama=selected["aciklama"]
        )
    
    @staticmethod
    def calculate_bribery_consequences(kabul_edildi: bool, tip: str):
        """
        Rüşvet sonuçlarını hesapla
        """
        if kabul_edildi:
            # Kabul edilirse: para + ama itibar kaybı ve yakalanma riski
            yakalandi_mi = random.random() < 0.3  # %30 yakalanma riski
            
            if yakalandi_mi:
                return {
                    "yakalandi": True,
                    "itibar_kaybi": 40,
                    "para_cezasi": 100000,
                    "mac_cezasi": 6,
                    "mesaj": "Yakalandın! Federasyon seni cezalandırıyor!"
                }
            else:
                return {
                    "yakalandi": False,
                    "itibar_kaybi": 10,
                    "mesaj": "Tehlikeli bir oyun oynadın... Şimdilik kimse bilmiyor."
                }
        else:
            # Red edilirse: itibar + ama mafya kızabilir
            return {
                "itibar_artis": 5,
                "mesaj": "Doğru kararı verdin. İtibarın arttı."
            }
