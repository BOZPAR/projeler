import random
from models import Scandal

class ScandalService:
    """Skandal ve karanlık dünya servisi"""
    
    SCANDAL_TEMPLATES = {
        "gece_hayati": {
            "hafif": {
                "baslik": "Gece Kulübünde Görüntülendi",
                "aciklama": "Maç öncesi gece bir kulüpte görüntülendin. Medya sorular soruyor.",
                "itibar_kaybi": 5,
                "para_cezasi": 2000
            },
            "orta": {
                "baslik": "Sabaha Kadar Parti",
                "aciklama": "Maç günü sabahında parti çıkışı görüntülendin. Teknik direktör öfkeli.",
                "itibar_kaybi": 15,
                "para_cezasi": 10000,
                "mac_cezasi": 1
            },
            "agir": {
                "baslik": "Skandal Gece Hayatı",
                "aciklama": "Kulüpte kavga çıkardın ve polise ifade verdin. Kulüp çok kızgın.",
                "itibar_kaybi": 30,
                "para_cezasi": 50000,
                "mac_cezasi": 3
            }
        },
        "hakem_tartismasi": {
            "hafif": {
                "baslik": "Hakemle Tartışma",
                "aciklama": "Hakem kararlarına itiraz ettin. Sarı kart gördün.",
                "itibar_kaybi": 3,
                "para_cezasi": 1000
            },
            "orta": {
                "baslik": "Hakeme Hakaret",
                "aciklama": "Hakeme sert sözler sarfettin. Kırmızı kart ve ceza geldi.",
                "itibar_kaybi": 10,
                "para_cezasi": 15000,
                "mac_cezasi": 2
            },
            "agir": {
                "baslik": "Hakeme Saldırı",
                "aciklama": "Hakeme fiziksel müdahalede bulundun. Federasyon disipline sevk etti.",
                "itibar_kaybi": 40,
                "para_cezasi": 100000,
                "mac_cezasi": 8
            }
        },
        "sosyal_medya_skandali": {
            "hafif": {
                "baslik": "Tartışmalı Tweet",
                "aciklama": "Attığın tweet tartışma yarattı. Taraftarlar ikiye bölündü.",
                "itibar_kaybi": 5,
                "para_cezasi": 0
            },
            "orta": {
                "baslik": "Sosyal Medya Krizi",
                "aciklama": "Paylaşımların medyada gündem oldu. Sponsor rahatsız.",
                "itibar_kaybi": 15,
                "para_cezasi": 5000
            },
            "agir": {
                "baslik": "Viral Skandal",
                "aciklama": "Sosyal medya paylaşımın viral oldu ve itibarına çok zarar verdi.",
                "itibar_kaybi": 25,
                "para_cezasi": 20000
            }
        },
        "kavga": {
            "hafif": {
                "baslik": "Takım Arkadaşıyla Antrenmanda Gerginlik",
                "aciklama": "Antrenmanda takım arkadaşınla tartıştın. Hoca araya girdi.",
                "itibar_kaybi": 5,
                "para_cezasi": 3000
            },
            "orta": {
                "baslik": "Soyunma Odasında Kavga",
                "aciklama": "Takım arkadaşınla soyunma odasında kavga ettin. Kulüp ceza verdi.",
                "itibar_kaybi": 20,
                "para_cezasi": 25000,
                "mac_cezasi": 1
            },
            "agir": {
                "baslik": "Büyük Kavga Skandalı",
                "aciklama": "Restorantta büyük bir kavgaya karıştın. Polis raporu tutuldu.",
                "itibar_kaybi": 35,
                "para_cezasi": 75000,
                "mac_cezasi": 4
            }
        }
    }
    
    @staticmethod
    def trigger_scandal(oyuncu_id: str, tip: str, siddet: str) -> Scandal:
        """Skandal tetikle"""
        template = ScandalService.SCANDAL_TEMPLATES.get(tip, {}).get(siddet)
        
        if not template:
            # Fallback
            template = {
                "baslik": "Küçük Bir Skandal",
                "aciklama": "Medyada hakkında olumsuz haberler çıktı.",
                "itibar_kaybi": 5,
                "para_cezasi": 1000
            }
        
        scandal = Scandal(
            oyuncu_id=oyuncu_id,
            tip=tip,
            siddet=siddet,
            baslik=template["baslik"],
            aciklama=template["aciklama"],
            itibar_kaybi=template["itibar_kaybi"],
            para_cezasi=template.get("para_cezasi", 0),
            mac_cezasi=template.get("mac_cezasi", 0)
        )
        
        return scandal
    
    @staticmethod
    def should_trigger_scandal(itibar: int, moral: int) -> bool:
        """Skandal tetiklenmeli mi?"""
        # Düşük itibar ve moral → daha yüksek skandal riski
        risk = 0.05  # Base %5
        
        if itibar < 30:
            risk += 0.10
        if moral < 40:
            risk += 0.10
        
        return random.random() < risk
