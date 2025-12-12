import random
from typing import List, Dict
from models import SocialEvent

class SocialLifeService:
    """Özel hayat ve sosyal olaylar servisi"""
    
    EVENT_TEMPLATES = [
        {
            "tip": "arkadas_daveti",
            "baslik": "Arkadaşlardan Parti Daveti",
            "aciklama": "Eski okul arkadaşların seni partiye davet ediyor. Ancak yarın antrenman var.",
            "secenekler": [
                {"text": "Partiye git, eğlen!", "etkiler": {"moral": 10, "stamina": -15, "itibar": -5}},
                {"text": "Kibarca reddet, evde dinlen", "etkiler": {"moral": -5, "stamina": 10, "form": 5}},
                {"text": "Kısa süre uğra, erken ayrıl", "etkiler": {"moral": 5, "stamina": -5}}
            ]
        },
        {
            "tip": "aile_sorunu",
            "baslik": "Aile Baskısı",
            "aciklama": "Ailen futbolu bırakıp 'gerçek' bir iş bulmanı istiyor.",
            "secenekler": [
                {"text": "Onları dinle ve üzül", "etkiler": {"moral": -15, "zihin": -5}},
                {"text": "Hayallerini savun!", "etkiler": {"moral": 10, "zihin": 5}},
                {"text": "Diyaloğa gir, ikna et", "etkiler": {"moral": 5}}
            ]
        },
        {
            "tip": "medya_ilgisi",
            "baslik": "Paparazzi Takibi",
            "aciklama": "Paparazzi seni takip ediyor. Her hareketini çekiyorlar.",
            "secenekler": [
                {"text": "Gülümse ve poz ver", "etkiler": {"itibar": 10, "moral": 5}},
                {"text": "Sinirlen ve tartış", "etkiler": {"itibar": -15, "moral": -10}},
                {"text": "Görmezden gel", "etkiler": {"itibar": 0}}
            ]
        },
        {
            "tip": "sponsor_teklifi",
            "baslik": "Sponsor Anlaşması Teklifi",
            "aciklama": "Yerel bir marka sana sponsorluk teklif ediyor.",
            "secenekler": [
                {"text": "Kabul et, para kazan", "etkiler": {"para": 10000, "itibar": 5}},
                {"text": "Reddet, odaklan", "etkiler": {"form": 5, "zihin": 5}}
            ]
        },
        {
            "tip": "parti",
            "baslik": "Gece Kulübü Daveti",
            "aciklama": "Ünlü bir futbolcu seni VIP kulübe davet ediyor.",
            "secenekler": [
                {"text": "Git ve sabahla!", "etkiler": {"moral": 15, "stamina": -25, "itibar": -10, "form": -10}},
                {"text": "Nazikçe reddet", "etkiler": {"moral": -5, "form": 5}}
            ]
        }
    ]
    
    @staticmethod
    def generate_random_event(oyuncu_id: str, hafta: int) -> SocialEvent:
        """Rastgele sosyal olay üret"""
        template = random.choice(SocialLifeService.EVENT_TEMPLATES)
        
        event = SocialEvent(
            oyuncu_id=oyuncu_id,
            tip=template["tip"],
            baslik=template["baslik"],
            aciklama=template["aciklama"],
            secenekler=template["secenekler"]
        )
        
        return event
    
    @staticmethod
    def should_trigger_event(hafta: int) -> bool:
        """Bu hafta olay tetiklenmeli mi?"""
        # Her 2-3 haftada bir olay
        return random.random() < 0.35
