from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Literal
from datetime import datetime
import uuid

class PlayerStats(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    sut: int = Field(default=50, ge=0, le=100)  # Şut
    pas: int = Field(default=50, ge=0, le=100)  # Pas
    hiz: int = Field(default=50, ge=0, le=100)  # Hız
    dayaniklilik: int = Field(default=50, ge=0, le=100)  # Dayanıklılık
    zihin: int = Field(default=50, ge=0, le=100)  # Zihin

class Player(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ad: str
    soyad: str
    pozisyon: Literal["forvet", "orta_saha", "defans", "kaleci"]
    forma_no: int = Field(ge=1, le=99)
    stats: PlayerStats
    level: int = Field(default=1)
    xp: int = Field(default=0)
    form: int = Field(default=75, ge=0, le=100)  # 75: normal
    stamina: int = Field(default=100, ge=0, le=100)
    moral: int = Field(default=75, ge=0, le=100)
    itibar: int = Field(default=50, ge=0, le=100)
    takim_id: Optional[str] = None
    
    # B6: Kulüp İçi Statü
    kulup_statusu: Literal["yedek", "rotasyon", "ilk_11"] = Field(default="rotasyon")
    hoca_guveni: int = Field(default=50, ge=0, le=100)
    
    # B7: Milli Takım
    milli_takim_cagrisi: bool = Field(default=False)
    milli_mac_sayisi: int = Field(default=0)
    milli_gol: int = Field(default=0)
    
    # Sosyal Medya
    takipci_sayisi: int = Field(default=1000)
    sohret: int = Field(default=10, ge=0, le=100)

class Team(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ad: str
    renk_1: str  # hex color
    renk_2: str  # hex color
    lig_seviyesi: int = Field(ge=1, le=5)
    guc: int = Field(default=50, ge=0, le=100)  # Takım gücü

class MatchHighlight(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tip: Literal["sut", "pas", "kafa", "orta", "savunma", "frikiK"]  # K büyük harf olmalı, "frikik" yerine
    sonuc: Literal["gol", "kacti", "kurtardi", "blok", "basarili", "basarisiz"]
    dakika: int
    cizgi_data: Optional[dict] = None  # Çizilen yol verisi
    rating_etkisi: float = Field(default=0.0)  # -2.0 ile +2.0 arası

class Match(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ev_sahibi_id: str
    deplasman_id: str
    ev_skor: int = Field(default=0)
    deplasman_skor: int = Field(default=0)
    hafta: int
    oynanmis_mi: bool = Field(default=False)
    highlights: List[MatchHighlight] = Field(default_factory=list)
    oyuncu_rating: Optional[float] = None
    oyuncu_gol: int = Field(default=0)
    oyuncu_asist: int = Field(default=0)
    
    # B8: Büyük Maçlar
    derbi_mi: bool = Field(default=False)
    buyuk_mac_mi: bool = Field(default=False)  # Final, şampiyonluk mücadelesi vb.
    onem_seviyesi: int = Field(default=1, ge=1, le=5)  # 1=normal, 5=sezon finalı
    mac_turu: Optional[str] = None  # "lig", "kupa", "milli"

class LeagueStanding(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    takim_id: str
    takim_adi: str
    oynanan: int = Field(default=0)
    galibiyet: int = Field(default=0)
    beraberlik: int = Field(default=0)
    maglubiyet: int = Field(default=0)
    atilan_gol: int = Field(default=0)
    yenilen_gol: int = Field(default=0)
    puan: int = Field(default=0)

class CareerProgress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    takim_id: str
    sezon: int = Field(default=1)
    hafta: int = Field(default=1)
    para: int = Field(default=50000)


# ========== D. ÖZEL HAYAT & SOSYAL YAŞAM ==========

class DailyChoice(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    hafta: int
    aktivite: Literal["antrenman", "dinlenme", "gece_hayati", "aile_zamani", "sponsorluk_etkinligi", "hakeme_rusvet"]
    stamina_etkisi: int = Field(default=0)
    moral_etkisi: int = Field(default=0)
    form_etkisi: int = Field(default=0)
    itibar_etkisi: int = Field(default=0)
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class SocialEvent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    tip: Literal["arkadas_daveti", "parti", "aile_sorunu", "medya_ilgisi", "sponsor_teklifi"]
    baslik: str
    aciklama: str
    secenekler: List[dict]
    cozuldu_mu: bool = Field(default=False)
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

# ========== E. KARANLIK DÜNYA ==========

class Scandal(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    tip: Literal["gece_hayati", "kavga", "hakem_tartismasi", "doping_suclama", "magazin", "sosyal_medya_skandali", "rusvet_skandali"]
    siddet: Literal["hafif", "orta", "agir"]
    baslik: str
    aciklama: str
    itibar_kaybi: int = Field(ge=0, le=50)
    para_cezasi: int = Field(default=0)
    mac_cezasi: int = Field(default=0)
    cozuldu_mu: bool = Field(default=False)
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class BriberyOffer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    tip: Literal["rusvet_hakem", "mac_satma", "bahis_teklifi"]
    miktar: int
    aciklama: str
    kabul_edildi_mi: Optional[bool] = None
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

# ========== F. EKONOMİ & TRANSFER ==========

class Contract(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    takim_id: str
    haftalik_maas: int
    bonus_gol: int = Field(default=1000)
    bonus_galibiyet: int = Field(default=2000)
    sure_hafta: int = Field(default=52)
    kalan_hafta: int = Field(default=52)

class TransferOffer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    teklif_veren_takim_id: str
    teklif_veren_takim_adi: str
    transfer_ucreti: int
    yeni_maas: int
    durum: Literal["beklemede", "kabul", "red"] = Field(default="beklemede")
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class Sponsorship(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    sponsor_adi: str
    haftalik_gelir: int
    sure_hafta: int
    kalan_hafta: int
    aktif_mi: bool = Field(default=True)

# ========== G. BAŞARILAR ==========

class Achievement(BaseModel):
    model_config = ConfigDict(extra="ignore")


# ========== B7. MİLLİ TAKIM ==========

class NationalTeam(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ulke_adi: str
    kadro_oyuncu_idleri: List[str] = Field(default_factory=list)
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class NationalMatch(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ulke_1: str
    ulke_2: str
    skor_1: int = Field(default=0)
    skor_2: int = Field(default=0)
    oyuncu_id: Optional[str] = None  # Çağrılan oyuncu
    oyuncu_oynanadi_mi: bool = Field(default=False)
    oyuncu_gol: int = Field(default=0)
    oyuncu_rating: Optional[float] = None
    mac_turu: str = Field(default="hazirlik")  # hazirlik, eleme, final
    tarih: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    tip: Literal["ilk_gol", "hat_trick", "10_gol", "50_gol", "sampiyonluk", "gol_krali", "yilin_oyuncusu"]
    baslik: str
    aciklama: str
    kazanilma_tarihi: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class AIComment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    mac_id: str
    tip: Literal["teknik_direktor", "medya", "sosyal_medya"]
    yorum: str
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class SocialMediaPost(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    oyuncu_id: str
    icerik: str
    tip: Literal["gol", "antrenman", "ozel_hayat", "transfer", "basari", "takim"] = Field(default="takim")
    begeni: int = Field(default=0)
    yorum_sayisi: int = Field(default=0)
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
