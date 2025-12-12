# ai_service.py
# Lokal geliştirme için, Emergent'in LLM paketi olmadan çalışan
# basit bir "AI yorum motoru".

from typing import Any, Dict, List
import random


class AICommentService:
    """
    Gerçek LLM yerine şablonlu yorumlar üreten servis.
    server.py içinden hangi method çağrılırsa çağrılsın,
    en azından boş da olsa geçerli bir cevap döner.
    """

    def __init__(self) -> None:
        # Basit şablonlar – istersek sonra genişletiriz.
        self.coach_templates = {
            "high": [
                "Bugün sahada gerçek bir lider vardı. Böyle devam ederse dünya yıldızı olur.",
                "Mükemmel performans. Kritik anlarda sorumluluk aldı ve maçı taşıdı.",
                "Formunun zirvesinde. Takım onun etrafında şekillenmeli."
            ],
            "mid": [
                "İşini yaptı ama daha iyisini yapabilecek kapasitesi var.",
                "Bazı anlarda etkiliydi, bazı anlarda kayboldu. Dalgalı bir performans.",
                "Ne çok iyi ne çok kötü; ortalama bir maç çıkardı."
            ],
            "low": [
                "Bugün hiç oyuna giremedi, mental olarak maça hazır değildi.",
                "Beklentinin altında kaldı, özellikle karar anlarında çok hata yaptı.",
                "Kariyeri için unutmak isteyeceği bir maç oldu."
            ],
        }

        self.media_templates = {
            "win": [
                "Genç yıldız sahne aldı: Kritik maçta sahne onun oldu!",
                "Tribünler onu ayakta alkışladı: Takımını zafere taşıdı.",
                "Basamakları hızla çıkıyor: Bu performansla manşetleri süsledi."
            ],
            "draw": [
                "Savaştı ama yetmedi: Dengeli maçta kilidi açamadı.",
                "Takım puanı paylaştı, onun performansı ise soru işareti bıraktı.",
            ],
            "lose": [
                "Kabus gece: Takımla birlikte o da dağıldı.",
                "Büyük maçta sahne alamadı, eleştirilerin hedefinde.",
            ],
        }

        self.fan_templates_good = [
            "Bu çocuk bizden, böyle oynamaya devam ederse formamı duvara asarım!",
            "Helal olsun, her pozisyonda mücadele etti.",
            "Artık takımın gerçek lideri o, maç maç büyüyor."
        ]

        self.fan_templates_bad = [
            "Bu nasıl performans, gözlerimize inanamadık.",
            "Böyle oynayacaksanız bilet parası iade olsun!",
            "Bugün sahada yürüdü resmen, toparlanması lazım."
        ]

    async def generate_match_comments(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Maç sonucu / rating'e göre hoca yorumu, manşet ve taraftar tepkileri üretir.
        context dict'inin içinde genelde şunlar olur (tahmini):
            - rating (float)
            - result: 'win' / 'draw' / 'lose'
            - goals_for, goals_against vs.
        Bunlar yoksa da default değerlerle çalışır.
        """
        rating = float(context.get("rating", 6.5) or 6.5)
        result = context.get("result", "draw")

        # Rating bandı
        if rating >= 8.0:
            coach_comment = random.choice(self.coach_templates["high"])
            fans = random.sample(self.fan_templates_good, k=min(3, len(self.fan_templates_good)))
        elif rating >= 6.5:
            coach_comment = random.choice(self.coach_templates["mid"])
            fans = random.sample(
                self.fan_templates_good + self.fan_templates_bad,
                k=min(3, len(self.fan_templates_good + self.fan_templates_bad)),
            )
        else:
            coach_comment = random.choice(self.coach_templates["low"])
            fans = random.sample(self.fan_templates_bad, k=min(3, len(self.fan_templates_bad)))

        media_pool = self.media_templates.get(result, self.media_templates["draw"])
        media_headline = random.choice(media_pool)

        return {
            "coach_comment": coach_comment,
            "media_headline": media_headline,
            "fan_comments": fans,
        }

    async def generate_social_media_posts(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Sosyal medya akışı için basit post üretir.
        Frontend ne bekliyorsa ona göre key'ler sonradan ayarlanabilir;
        şimdilik generic bir yapı döndürüyoruz.
        """
        rating = float(context.get("rating", 6.5) or 6.5)
        followers = int(context.get("followers", 5_000) or 5_000)

        if rating >= 8.0:
            tone = "pozitif"
            base_posts = [
                "Bugünkü maçtan sonra senin formanı istiyorum! 🔥",
                "Böyle devam et, seni Avrupa devlerinde görmek istiyoruz.",
                "Sahada bıraktığın enerji efsaneydi, helal olsun."
            ]
        elif rating >= 6.5:
            tone = "karışık"
            base_posts = [
                "Fena değildin ama daha iyisini bekliyoruz.",
                "İyi oynadın ama kritik pozisyonda daha net olmalıydın.",
                "Takım iyiydi, sen de idare ettin."
            ]
        else:
            tone = "negatif"
            base_posts = [
                "Bu performansla ilk 11'de işin zor...",
                "Bugün hiç hazır değildin, toparlanman lazım.",
                "Maç senin için unutulması gereken bir gündü."
            ]

        return {
            "tone": tone,
            "posts": base_posts,
            "meta": {
                "followers": followers,
            },
        }

    def __getattr__(self, name: str):
        """
        server.py içinde tanımlı başka async fonksiyonlar çağrılıyorsa
        (örneğin generate_news_headlines, generate_event_text vs.)
        ve biz burada yazmayı unuttuysak, AttributeError atmamak için
        hepsi için generic, boş bir async fonksiyon döndürüyoruz.
        """

        async def dummy_method(*args: Any, **kwargs: Any) -> Dict[str, Any]:
            return {}

        return dummy_method
