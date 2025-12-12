from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List, Optional
import random
from datetime import datetime

from models import (
    Player, PlayerStats, Team, Match, MatchHighlight,
    LeagueStanding, CareerProgress, AIComment,
    DailyChoice, SocialEvent, Scandal, BriberyOffer,
    Contract, TransferOffer, Sponsorship, Achievement,
    NationalTeam, NationalMatch
)
from ai_service import AICommentService
from game_engine import GameEngine
from social_life_service import SocialLifeService
from scandal_service import ScandalService
from achievement_service import AchievementService
from club_status_service import ClubStatusService
from national_team_service import NationalTeamService
from dark_world_service import DarkWorldService
from economy_service import EconomyService

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

ai_service = AICommentService()
game_engine = GameEngine()
social_service = SocialLifeService()
scandal_service = ScandalService()
achievement_service = AchievementService()
club_status_service = ClubStatusService()
national_team_service = NationalTeamService()
dark_world_service = DarkWorldService()
economy_service = EconomyService()

logger = logging.getLogger(__name__)

# ============= CAREER ENDPOINTS =============

@api_router.post("/career/start")
async def start_career(ad: str, soyad: str):
    """Yeni kariyer başlat"""
    # Oyuncu oluştur
    player = Player(
        ad=ad,
        soyad=soyad,
        pozisyon="forvet",
        forma_no=9,
        stats=PlayerStats(sut=65, pas=60, hiz=70, dayaniklilik=65, zihin=55)
    )
    
    # Random takım seç (yoksa seed data çalıştırılmalı)
    teams = await db.teams.find({}, {"_id": 0}).to_list(100)
    if not teams:
        raise HTTPException(status_code=400, detail="Takımlar yüklenmemiş! Seed data çalıştırın.")
    
    takim = random.choice(teams)
    player.takim_id = takim['id']
    
    # Oyuncuyu kaydet
    player_dict = player.model_dump()
    await db.players.insert_one(player_dict)
    
    # Kariyer ilerlemesini başlat
    career = CareerProgress(
        oyuncu_id=player.id,
        takim_id=takim['id']
    )
    career_dict = career.model_dump()
    await db.career_progress.insert_one(career_dict)
    
    return {
        "oyuncu": player.model_dump(),
        "takim": takim,
        "career": career.model_dump()
    }

@api_router.get("/career/status")
async def get_career_status(oyuncu_id: str):
    """Kariyer durumunu getir"""
    player = await db.players.find_one({"id": oyuncu_id}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Oyuncu bulunamadı")
    
    career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id}, {"_id": 0})
    team = await db.teams.find_one({"id": player['takim_id']}, {"_id": 0})
    
    # Sonraki maçı bul
    sonraki_mac = await db.matches.find_one(
        {"$or": [{"ev_sahibi_id": player['takim_id']}, {"deplasman_id": player['takim_id']}],
         "oynanmis_mi": False},
        {"_id": 0}
    )
    
    return {
        "oyuncu": player,
        "takim": team,
        "career": career,
        "sonraki_mac": sonraki_mac
    }

# ============= MATCH ENDPOINTS =============

@api_router.get("/match/pre-match/{match_id}")
async def get_pre_match(match_id: str):
    """Maç öncesi bilgileri getir"""
    match = await db.matches.find_one({"id": match_id}, {"_id": 0})
    if not match:
        raise HTTPException(status_code=404, detail="Maç bulunamadı")
    
    ev_takim = await db.teams.find_one({"id": match['ev_sahibi_id']}, {"_id": 0})
    deplasman_takim = await db.teams.find_one({"id": match['deplasman_id']}, {"_id": 0})
    
    return {
        "mac": match,
        "ev_takim": ev_takim,
        "deplasman_takim": deplasman_takim,
        "hedefler": [
            "En az 1 gol at",
            "7.0 üzeri rating al"
        ]
    }

@api_router.post("/match/simulate/{match_id}")
async def simulate_match(match_id: str, oyuncu_id: str):
    """Maçı simüle et"""
    match = await db.matches.find_one({"id": match_id})
    if not match:
        raise HTTPException(status_code=404, detail="Maç bulunamadı")
    
    player = await db.players.find_one({"id": oyuncu_id})
    if not player:
        raise HTTPException(status_code=404, detail="Oyuncu bulunamadı")
    
    # Oyuncu gücünü hesapla
    stats = player['stats']
    oyuncu_guc = sum([stats['sut'], stats['pas'], stats['hiz'], stats['dayaniklilik'], stats['zihin']]) // 5
    
    # Rakip takım gücü
    rakip_id = match['deplasman_id'] if match['ev_sahibi_id'] == player['takim_id'] else match['ev_sahibi_id']
    rakip = await db.teams.find_one({"id": rakip_id})
    rakip_guc = rakip['guc']
    
    # Maçı simüle et
    ev_skor, deplasman_skor, highlights, rating = game_engine.simulate_match(
        oyuncu_guc, rakip_guc, player['form']
    )
    
    # Golü say
    oyuncu_gol = sum(1 for h in highlights if h.sonuc == "gol" and h.tip in ["sut", "kafa", "frikiK"])
    oyuncu_asist = sum(1 for h in highlights if h.tip == "pas" and h.sonuc == "basarili" and random.random() < 0.4)
    
    # Maçı güncelle
    await db.matches.update_one(
        {"id": match_id},
        {"$set": {
            "ev_skor": ev_skor,
            "deplasman_skor": deplasman_skor,
            "oynanmis_mi": True,
            "highlights": [h.model_dump() for h in highlights],
            "oyuncu_rating": rating,
            "oyuncu_gol": oyuncu_gol,
            "oyuncu_asist": oyuncu_asist
        }}
    )
    
    # XP kazanımı
    kazandi_mi = (ev_skor > deplasman_skor) if match['ev_sahibi_id'] == player['takim_id'] else (deplasman_skor > ev_skor)
    xp_gain = game_engine.calculate_xp_gain(rating, kazandi_mi, oyuncu_gol)
    
    await db.players.update_one(
        {"id": oyuncu_id},
        {"$inc": {"xp": xp_gain}}
    )
    
    # LİG TABLOSUNU GÜNCELLE
    ev_takim_id = match['ev_sahibi_id']
    deplasman_takim_id = match['deplasman_id']
    
    # Ev sahibi için
    if ev_skor > deplasman_skor:
        # Ev sahibi kazandı
        await db.league_standings.update_one(
            {"takim_id": ev_takim_id},
            {"$inc": {"puan": 3, "oynanan": 1, "galibiyet": 1, "atilan_gol": ev_skor, "yenilen_gol": deplasman_skor}},
            upsert=True
        )
        await db.league_standings.update_one(
            {"takim_id": deplasman_takim_id},
            {"$inc": {"oynanan": 1, "maglubiyet": 1, "atilan_gol": deplasman_skor, "yenilen_gol": ev_skor}},
            upsert=True
        )
    elif ev_skor < deplasman_skor:
        # Deplasman kazandı
        await db.league_standings.update_one(
            {"takim_id": deplasman_takim_id},
            {"$inc": {"puan": 3, "oynanan": 1, "galibiyet": 1, "atilan_gol": deplasman_skor, "yenilen_gol": ev_skor}},
            upsert=True
        )
        await db.league_standings.update_one(
            {"takim_id": ev_takim_id},
            {"$inc": {"oynanan": 1, "maglubiyet": 1, "atilan_gol": ev_skor, "yenilen_gol": deplasman_skor}},
            upsert=True
        )
    else:
        # Berabere
        await db.league_standings.update_one(
            {"takim_id": ev_takim_id},
            {"$inc": {"puan": 1, "oynanan": 1, "beraberlik": 1, "atilan_gol": ev_skor, "yenilen_gol": deplasman_skor}},
            upsert=True
        )
        await db.league_standings.update_one(
            {"takim_id": deplasman_takim_id},
            {"$inc": {"puan": 1, "oynanan": 1, "beraberlik": 1, "atilan_gol": deplasman_skor, "yenilen_gol": ev_skor}},
            upsert=True
        )
    
    # Averajı güncelle
    for takim_id in [ev_takim_id, deplasman_takim_id]:
        standing = await db.league_standings.find_one({"takim_id": takim_id})
        if standing:
            averaj = standing.get("atilan_gol", 0) - standing.get("yenilen_gol", 0)
            await db.league_standings.update_one(
                {"takim_id": takim_id},
                {"$set": {"averaj": averaj}}
            )
    
    return {
        "ev_skor": ev_skor,
        "deplasman_skor": deplasman_skor,
        "highlights": [h.model_dump() for h in highlights],
        "rating": rating,
        "goller": oyuncu_gol,
        "asistler": oyuncu_asist,
        "xp_kazanim": xp_gain,
        "kazandi_mi": kazandi_mi
    }

@api_router.post("/match/complete/{match_id}")
async def complete_match(match_id: str, oyuncu_id: str):
    """Maç tamamlandı, AI yorumları üret"""
    match = await db.matches.find_one({"id": match_id}, {"_id": 0})
    player = await db.players.find_one({"id": oyuncu_id}, {"_id": 0})
    career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id})
    
    rating = match.get('oyuncu_rating', 6.0)
    goller = match.get('oyuncu_gol', 0)
    asistler = match.get('oyuncu_asist', 0)
    kazandi_mi = match['ev_skor'] > match['deplasman_skor']
    
    # AI yorumları üret
    coach_comment = await ai_service.generate_coach_comment(rating, goller, asistler, kazandi_mi)
    media_comment = await ai_service.generate_media_comment(rating, goller)
    social_comment = await ai_service.generate_social_media_reaction(rating, goller, kazandi_mi)
    
    # Yorumları kaydet
    comments = [
        AIComment(mac_id=match_id, tip="teknik_direktor", yorum=coach_comment),
        AIComment(mac_id=match_id, tip="medya", yorum=media_comment),
        AIComment(mac_id=match_id, tip="sosyal_medya", yorum=social_comment)
    ]
    
    for comment in comments:
        await db.ai_comments.insert_one(comment.model_dump())
    
    # Hafta ilerlet
    await db.career_progress.update_one(
        {"oyuncu_id": oyuncu_id},
        {"$inc": {"hafta": 1, "toplam_mac": 1, "toplam_gol": goller, "toplam_asist": asistler}}
    )
    
    # Rastgele sosyal olay tetikle
    if social_service.should_trigger_event(career["hafta"]):
        event = social_service.generate_random_event(oyuncu_id, career["hafta"])
        await db.social_events.insert_one(event.model_dump())
    
    # Skandal riski kontrol et
    if scandal_service.should_trigger_scandal(player["itibar"], player["moral"]):
        scandal_types = ["gece_hayati", "hakem_tartismasi", "sosyal_medya_skandali"]
        scandal_tip = random.choice(scandal_types)
        siddet = random.choice(["hafif", "orta"])
        
        scandal = scandal_service.trigger_scandal(oyuncu_id, scandal_tip, siddet)
        await db.scandals.insert_one(scandal.model_dump())
    
    # Transfer teklifi üret (düşük şans)
    if random.random() < 0.05 and player["level"] >= 3:
        teams = await db.teams.find({"id": {"$ne": career["takim_id"]}}, {"_id": 0}).to_list(100)
        if teams:
            teklif_veren = random.choice(teams)
            offer = TransferOffer(
                oyuncu_id=oyuncu_id,
                teklif_veren_takim_id=teklif_veren["id"],
                teklif_veren_takim_adi=teklif_veren["ad"],
                transfer_ucreti=random.randint(100000, 500000),
                yeni_maas=career["haftalik_maas"] + random.randint(2000, 10000)
            )
            await db.transfer_offers.insert_one(offer.model_dump())
    
    # Başarı kontrolü
    updated_career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id})
    new_achievements = await achievement_service.check_and_award(
        db, oyuncu_id, updated_career, match
    )
    
    # B6: Hocanın güvenini güncelle
    current_confidence = player.get("hoca_guveni", 50)
    new_confidence = club_status_service.update_coach_confidence(
        current_confidence, rating, kazandi_mi
    )
    
    # Son 5 maç rating'lerini al
    son_maclar = await db.matches.find(
        {"oynanmis_mi": True},
        {"_id": 0, "oyuncu_rating": 1}
    ).sort("hafta", -1).limit(5).to_list(5)
    son_5_rating = [m.get("oyuncu_rating", 6.0) for m in son_maclar if m.get("oyuncu_rating")]
    
    # Kulüp statüsünü güncelle
    new_status = club_status_service.calculate_status(son_5_rating, new_confidence)
    
    await db.players.update_one(
        {"id": oyuncu_id},
        {"$set": {
            "hoca_guveni": new_confidence,
            "kulup_statusu": new_status
        }}
    )
    
    # B7: Milli takım çağrısı kontrolü (rastgele, düşük şans)
    milli_cagrisi = False
    if random.random() < 0.08 and player.get("level", 1) >= 5:
        should_call = national_team_service.should_call_up(
            player.get("level", 1),
            player.get("itibar", 50),
            son_5_rating
        )
        if should_call:
            milli_cagrisi = True
    
    return {
        "teknik_direktor": coach_comment,
        "medya": media_comment,
        "sosyal_medya": social_comment,
        "rating": rating,
        "goller": goller,
        "asistler": asistler,
        "yeni_basarilar": new_achievements,
        "hoca_guveni": new_confidence,
        "kulup_statusu": new_status,
        "milli_takim_cagrisi": milli_cagrisi
    }

# ============= LEAGUE ENDPOINTS =============

@api_router.get("/league/table")
async def get_league_table():
    """Lig tablosunu getir"""
    standings = await db.league_standings.find({}, {"_id": 0}).sort([("puan", -1), ("averaj", -1), ("atilan_gol", -1)]).to_list(20)
    
    # Takım bilgilerini ekle
    for standing in standings:
        team = await db.teams.find_one({"id": standing["takim_id"]}, {"_id": 0})
        if team:
            standing["takim_adi"] = team["ad"]
            standing["logo_url"] = team.get("logo_url", "")
    
    return standings

@api_router.get("/league/fixtures")
async def get_league_fixtures(hafta: int = None):
    """Lig fikstürünü getir"""
    query = {}
    if hafta:
        query["hafta"] = hafta
    
    fixtures = await db.matches.find(query, {"_id": 0}).sort("hafta", 1).to_list(200)
    
    # Takım bilgilerini ekle
    for match in fixtures:
        ev_sahibi = await db.teams.find_one({"id": match["ev_sahibi_id"]}, {"_id": 0})
        deplasman = await db.teams.find_one({"id": match["deplasman_id"]}, {"_id": 0})
        
        match["ev_sahibi_adi"] = ev_sahibi["ad"] if ev_sahibi else "Bilinmiyor"
        match["deplasman_adi"] = deplasman["ad"] if deplasman else "Bilinmiyor"
    
    return fixtures

@api_router.get("/league/teams")
async def get_all_teams():
    """Tüm takımları getir"""
    teams = await db.teams.find({}, {"_id": 0}).sort("ad", 1).to_list(100)
    
    # Her takım için oyuncu sayısı ve ortalama güç
    for team in teams:
        players = await db.players.find({"takim_id": team["id"]}, {"_id": 0}).to_list(100)
        team["oyuncu_sayisi"] = len(players)
        if players:
            avg_overall = sum(sum([p["stats"]["sut"], p["stats"]["pas"], p["stats"]["hiz"], 
                                   p["stats"]["dayaniklilik"], p["stats"]["zihin"]]) / 5 for p in players) / len(players)
            team["ortalama_guc"] = round(avg_overall, 1)
        else:
            team["ortalama_guc"] = team.get("guc", 65)
    
    return teams

# ============= BÜYÜK LİGLER =============

@api_router.get("/big-leagues")
async def get_big_leagues():
    """5 büyük ligi getir"""
    leagues = await db.leagues.find({}, {"_id": 0}).sort("name", 1).to_list(10)
    return leagues

@api_router.get("/big-leagues/{league_id}/teams")
async def get_big_league_teams(league_id: str):
    """Belirli bir ligdeki takımları getir"""
    teams = await db.big_league_teams.find(
        {"league_id": league_id}, 
        {"_id": 0}
    ).sort("guc", -1).to_list(100)
    return teams

# ============= PLAYER ENDPOINTS =============

@api_router.get("/player/{player_id}")
async def get_player(player_id: str):
    """Oyuncu bilgilerini getir"""
    player = await db.players.find_one({"id": player_id}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Oyuncu bulunamadı")
    return player

@api_router.post("/player/upgrade-stat")
async def upgrade_stat(player_id: str, stat_name: str):
    """Oyuncu statını yükselt"""
    player = await db.players.find_one({"id": player_id})
    if not player:
        raise HTTPException(status_code=404, detail="Oyuncu bulunamadı")
    
    # Stat'ı +5 arttır (max 100)
    stat_path = f"stats.{stat_name}"
    current_value = player['stats'].get(stat_name, 50)
    new_value = min(100, current_value + 5)
    
    await db.players.update_one(
        {"id": player_id},
        {"$set": {stat_path: new_value}}
    )
    
    return {"success": True, "new_value": new_value}


# ============= DAILY ROUTINE & SOCIAL LIFE =============

@api_router.post("/daily/choose")
async def choose_daily_activity(oyuncu_id: str, aktivite: str):
    """Günlük aktivite seç"""
    player = await db.players.find_one({"id": oyuncu_id})
    if not player:
        raise HTTPException(status_code=404, detail="Oyuncu bulunamadı")
    
    career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id})
    
    # Aktivite etkileri
    etkiler = {
        "antrenman": {"stamina": -10, "form": 10, "moral": 5},
        "dinlenme": {"stamina": 20, "form": 5, "moral": 10},
        "gece_hayati": {"stamina": -25, "form": -10, "moral": 15, "itibar": -10},
        "aile_zamani": {"stamina": 5, "moral": 15, "itibar": 5},
        "sponsorluk_etkinligi": {"stamina": -5, "itibar": 10, "para": 5000},
        "hakeme_rusvet": {"para": -10000, "itibar": -5}
    }
    
    etki = etkiler.get(aktivite, {})
    
    # Hakeme rüşvet özel işleme
    if aktivite == "hakeme_rusvet":
        if career["para"] < 10000:
            raise HTTPException(status_code=400, detail="Yeterli paran yok!")
        
        # Sonraki maça bonus ekle
        sonraki_mac = await db.matches.find_one(
            {"hafta": career["hafta"] + 1, "oynanmis_mi": False},
            {"_id": 0}
        )
        if sonraki_mac:
            await db.matches.update_one(
                {"id": sonraki_mac["id"]},
                {"$set": {"hakem_rüşvet_bonus": True}}
            )
        
        # Skandal riski (düşük şans)
        if random.random() < 0.15:
            scandal = scandal_service.trigger_scandal(oyuncu_id, "rusvet_skandali", "agir")
            await db.scandals.insert_one(scandal.model_dump())
    
    # Oyuncuyu güncelle
    update_dict = {}
    if "stamina" in etki:
        new_stamina = max(0, min(100, player["stamina"] + etki["stamina"]))
        update_dict["stamina"] = new_stamina
    if "form" in etki:
        new_form = max(0, min(100, player["form"] + etki["form"]))
        update_dict["form"] = new_form
    if "moral" in etki:
        new_moral = max(0, min(100, player["moral"] + etki["moral"]))
        update_dict["moral"] = new_moral
    if "itibar" in etki:
        new_itibar = max(0, min(100, player["itibar"] + etki["itibar"]))
        update_dict["itibar"] = new_itibar
    
    await db.players.update_one({"id": oyuncu_id}, {"$set": update_dict})
    
    # Para ekle
    if "para" in etki:
        await db.career_progress.update_one(
            {"oyuncu_id": oyuncu_id},
            {"$inc": {"para": etki["para"]}}
        )
    
    # Kaydı sakla
    choice = DailyChoice(
        oyuncu_id=oyuncu_id,
        hafta=career["hafta"],
        aktivite=aktivite,
        **{f"{k}_etkisi": v for k, v in etki.items() if k != "para"}
    )
    await db.daily_choices.insert_one(choice.model_dump())
    
    return {"success": True, "etkiler": etki}

@api_router.get("/social/events")
async def get_social_events(oyuncu_id: str):
    """Sosyal olayları getir"""
    events = await db.social_events.find(
        {"oyuncu_id": oyuncu_id, "cozuldu_mu": False},
        {"_id": 0}
    ).to_list(10)
    return events

@api_router.post("/social/resolve-event")
async def resolve_social_event(event_id: str, oyuncu_id: str, secenek_index: int):
    """Sosyal olayı çöz"""
    event = await db.social_events.find_one({"id": event_id})
    if not event or event["cozuldu_mu"]:
        raise HTTPException(status_code=400, detail="Olay bulunamadı veya çözülmüş")
    
    player = await db.players.find_one({"id": oyuncu_id})
    career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id})
    
    # Seçilen seçeneğin etkilerini uygula
    secenekler = event["secenekler"]
    if secenek_index >= len(secenekler):
        raise HTTPException(status_code=400, detail="Geçersiz seçenek")
    
    secilen = secenekler[secenek_index]
    etkiler = secilen["etkiler"]
    
    # Oyuncuyu güncelle
    update_dict = {}
    for key, value in etkiler.items():
        if key in ["moral", "stamina", "form", "itibar"]:
            current = player.get(key, 50)
            update_dict[key] = max(0, min(100, current + value))
    
    if update_dict:
        await db.players.update_one({"id": oyuncu_id}, {"$set": update_dict})
    
    # Para ekle
    if "para" in etkiler:
        await db.career_progress.update_one(
            {"oyuncu_id": oyuncu_id},
            {"$inc": {"para": etkiler["para"]}}
        )
    
    # Olayı çözülmüş olarak işaretle
    await db.social_events.update_one(
        {"id": event_id},
        {"$set": {"cozuldu_mu": True}}
    )
    
    return {"success": True, "etkiler": etkiler}

# ============= SCANDAL & DARK WORLD =============

@api_router.get("/scandals")
async def get_scandals(oyuncu_id: str):
    """Skandalları getir"""
    scandals = await db.scandals.find(
        {"oyuncu_id": oyuncu_id, "cozuldu_mu": False},
        {"_id": 0}
    ).to_list(10)
    return scandals

@api_router.post("/scandal/resolve")
async def resolve_scandal(scandal_id: str, oyuncu_id: str):
    """Skandalı çöz (ceza uygula)"""
    scandal = await db.scandals.find_one({"id": scandal_id})
    if not scandal:
        raise HTTPException(status_code=404, detail="Skandal bulunamadı")
    
    player = await db.players.find_one({"id": oyuncu_id})
    career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id})
    
    # İtibar kaybı
    new_itibar = max(0, player["itibar"] - scandal["itibar_kaybi"])
    await db.players.update_one(
        {"id": oyuncu_id},
        {"$set": {"itibar": new_itibar}}
    )
    
    # Para cezası
    if scandal["para_cezasi"] > 0:
        new_para = max(0, career["para"] - scandal["para_cezasi"])
        await db.career_progress.update_one(
            {"oyuncu_id": oyuncu_id},
            {"$set": {"para": new_para}}
        )
    
    # Skandalı çözülmüş işaretle
    await db.scandals.update_one(
        {"id": scandal_id},
        {"$set": {"cozuldu_mu": True}}
    )
    
    return {
        "success": True,
        "itibar_kaybi": scandal["itibar_kaybi"],
        "para_cezasi": scandal["para_cezasi"],
        "mac_cezasi": scandal["mac_cezasi"]
    }

# ============= TRANSFER & ECONOMY =============

@api_router.get("/transfers")
async def get_transfer_offers(oyuncu_id: str):
    """Transfer tekliflerini getir"""
    offers = await db.transfer_offers.find(
        {"oyuncu_id": oyuncu_id, "durum": "beklemede"},
        {"_id": 0}
    ).to_list(10)
    return offers

@api_router.post("/transfer/respond")
async def respond_transfer(offer_id: str, oyuncu_id: str, kabul: bool):
    """Transfer teklifine yanıt ver"""
    offer = await db.transfer_offers.find_one({"id": offer_id})
    if not offer:
        raise HTTPException(status_code=404, detail="Teklif bulunamadı")
    
    durum = "kabul" if kabul else "red"
    
    if kabul:
        # Oyuncunun takımını değiştir
        await db.players.update_one(
            {"id": oyuncu_id},
            {"$set": {"takim_id": offer["teklif_veren_takim_id"]}}
        )
        
        # Kariyer takımını güncelle
        await db.career_progress.update_one(
            {"oyuncu_id": oyuncu_id},
            {"$set": {
                "takim_id": offer["teklif_veren_takim_id"],
                "haftalik_maas": offer["yeni_maas"]
            }}
        )
    
    # Teklifi güncelle
    await db.transfer_offers.update_one(
        {"id": offer_id},
        {"$set": {"durum": durum}}
    )
    
    return {"success": True, "durum": durum}

# ============= ACHIEVEMENTS =============

@api_router.get("/achievements")
async def get_achievements(oyuncu_id: str):
    """Başarıları getir"""
    achievements = await db.achievements.find(
        {"oyuncu_id": oyuncu_id},
        {"_id": 0}
    ).sort("kazanilma_tarihi", -1).to_list(100)
    return achievements

# ============= SEASON END =============

@api_router.post("/season/complete")
async def complete_season(oyuncu_id: str):
    """Sezonu tamamla"""
    career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id})
    player = await db.players.find_one({"id": oyuncu_id})
    
    # Sezon istatistiklerini al
    sezon_maclari = await db.matches.find({
        "$or": [
            {"ev_sahibi_id": career["takim_id"]},
            {"deplasman_id": career["takim_id"]}
        ],
        "oynanmis_mi": True
    }, {"_id": 0}).to_list(100)
    
    toplam_gol = sum(m.get("oyuncu_gol", 0) for m in sezon_maclari)
    toplam_asist = sum(m.get("oyuncu_asist", 0) for m in sezon_maclari)
    
    # Lig tablosundan sıralamayı al
    takim_standing = await db.league_standings.find_one({"takim_id": career["takim_id"]}, {"_id": 0})
    
    # Şampiyonluk kontrolü
    tum_standings = await db.league_standings.find({}, {"_id": 0}).sort("puan", -1).to_list(20)
    siralama = next((i+1 for i, s in enumerate(tum_standings) if s["takim_id"] == career["takim_id"]), 99)
    
    sampiyonluk = siralama == 1
    
    # Yeni sezona geç
    await db.career_progress.update_one(
        {"oyuncu_id": oyuncu_id},
        {"$inc": {"sezon": 1}, "$set": {"hafta": 1}}
    )
    
    # Başarılar
    if sampiyonluk:
        achievement = Achievement(
            oyuncu_id=oyuncu_id,
            tip="sampiyonluk",
            baslik="Şampiyonluk!",
            aciklama=f"Sezon {career['sezon']}'de şampiyonluk kazandın!"
        )
        await db.achievements.insert_one(achievement.model_dump())
    
    return {
        "success": True,
        "sezon": career["sezon"],
        "siralama": siralama,
        "sampiyonluk": sampiyonluk,
        "toplam_gol": toplam_gol,
        "toplam_asist": toplam_asist
    }


# ============= B6: CLUB STATUS =============

@api_router.get("/club/status")
async def get_club_status(oyuncu_id: str):
    """Kulüp statüsünü getir"""
    player = await db.players.find_one({"id": oyuncu_id}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Oyuncu bulunamadı")
    
    # Son 5 maç rating'lerini al
    son_maclar = await db.matches.find(
        {"oynanmis_mi": True},
        {"_id": 0, "oyuncu_rating": 1}
    ).sort("hafta", -1).limit(5).to_list(5)
    
    son_5_rating = [m.get("oyuncu_rating", 6.0) for m in son_maclar if m.get("oyuncu_rating")]
    
    return {
        "kulup_statusu": player.get("kulup_statusu", "rotasyon"),
        "hoca_guveni": player.get("hoca_guveni", 50),
        "son_5_mac_rating": son_5_rating,
        "ortalama_rating": sum(son_5_rating) / len(son_5_rating) if son_5_rating else 6.0
    }

# ============= B7: NATIONAL TEAM =============

@api_router.get("/national-team/check-callup")
async def check_national_callup(oyuncu_id: str):
    """Milli takım çağrısı kontrolü"""
    player = await db.players.find_one({"id": oyuncu_id}, {"_id": 0})
    career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id})
    
    if not player or not career:
        raise HTTPException(status_code=404, detail="Oyuncu bulunamadı")
    
    # Son maçlardan performans al
    son_maclar = await db.matches.find(
        {"oynanmis_mi": True},
        {"_id": 0, "oyuncu_rating": 1}
    ).sort("hafta", -1).limit(5).to_list(5)
    
    son_performans = [m.get("oyuncu_rating", 6.0) for m in son_maclar if m.get("oyuncu_rating")]
    
    # Çağrı kontrolü
    cagrildi_mi = national_team_service.should_call_up(
        player.get("level", 1),
        player.get("itibar", 50),
        son_performans
    )
    
    if cagrildi_mi:
        # Oyuncuyu güncelle
        await db.players.update_one(
            {"id": oyuncu_id},
            {"$set": {"milli_takim_cagrisi": True}}
        )
        
        # Milli maç oluştur
        rakip = national_team_service.generate_national_match_opponent()
        national_match = NationalMatch(
            ulke_1="Türkiye",
            ulke_2=rakip,
            oyuncu_id=oyuncu_id,
            mac_turu="hazirlik"
        )
        await db.national_matches.insert_one(national_match.model_dump())
        
        return {
            "cagrildi": True,
            "rakip": rakip,
            "mac_id": national_match.id
        }
    
    return {"cagrildi": False}

@api_router.get("/national-team/matches")
async def get_national_matches(oyuncu_id: str):
    """Milli maçları getir"""
    matches = await db.national_matches.find(
        {"oyuncu_id": oyuncu_id},
        {"_id": 0}
    ).sort("tarih", -1).to_list(20)
    return matches

@api_router.post("/national-team/play/{match_id}")
async def play_national_match(match_id: str, oyuncu_id: str):
    """Milli maç oyna"""
    match = await db.national_matches.find_one({"id": match_id})
    player = await db.players.find_one({"id": oyuncu_id})
    
    if not match or not player:
        raise HTTPException(status_code=404, detail="Maç veya oyuncu bulunamadı")
    
    # Basit simülasyon
    oyuncu_guc = sum([
        player["stats"]["sut"],
        player["stats"]["pas"],
        player["stats"]["hiz"]
    ]) // 3
    
    # Gol ve rating hesapla
    goller = random.randint(0, 2) if random.random() < (oyuncu_guc / 100) else 0
    rating = round(random.uniform(6.0, 9.0), 1)
    
    # Skor
    turkiye_skor = random.randint(0, 3) + goller
    rakip_skor = random.randint(0, 3)
    
    kazandi_mi = turkiye_skor > rakip_skor
    
    # Maçı güncelle
    await db.national_matches.update_one(
        {"id": match_id},
        {"$set": {
            "skor_1": turkiye_skor,
            "skor_2": rakip_skor,
            "oyuncu_oynanadi_mi": True,
            "oyuncu_gol": goller,
            "oyuncu_rating": rating
        }}
    )


# ============= E4-E5: DARK WORLD (Rüşvet, Bahis, Mafya) =============

@api_router.get("/dark-world/bribery-offers")
async def get_bribery_offers(oyuncu_id: str):
    """Rüşvet tekliflerini getir"""
    offers = await db.bribery_offers.find(
        {"oyuncu_id": oyuncu_id, "kabul_edildi_mi": None},
        {"_id": 0}
    ).to_list(10)
    return offers

@api_router.post("/dark-world/respond-bribery")
async def respond_bribery(offer_id: str, oyuncu_id: str, kabul: bool):
    """Rüşvet teklifine yanıt ver"""
    offer = await db.bribery_offers.find_one({"id": offer_id})
    player = await db.players.find_one({"id": oyuncu_id})
    career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id})
    
    if not offer or not player:
        raise HTTPException(status_code=404, detail="Teklif veya oyuncu bulunamadı")
    
    # Sonuçları hesapla
    sonuclar = dark_world_service.calculate_bribery_consequences(kabul, offer["tip"])
    
    # Teklifi güncelle
    await db.bribery_offers.update_one(
        {"id": offer_id},
        {"$set": {"kabul_edildi_mi": kabul}}
    )
    
    updates = {}
    career_updates = {}
    
    if kabul:
        # Parayı ekle
        career_updates["para"] = career["para"] + offer["miktar"]
        
        if sonuclar.get("yakalandi"):
            # Yakalandı - ağır ceza
            updates["itibar"] = max(0, player["itibar"] - sonuclar["itibar_kaybi"])
            career_updates["para"] = max(0, career_updates["para"] - sonuclar["para_cezasi"])
            
            # Skandal oluştur
            from models import Scandal
            scandal = Scandal(
                oyuncu_id=oyuncu_id,
                tip="doping_suclama",
                siddet="agir",
                baslik="Büyük Skandal!",
                aciklama=sonuclar["mesaj"],
                itibar_kaybi=sonuclar["itibar_kaybi"],
                para_cezasi=sonuclar["para_cezasi"],
                mac_cezasi=sonuclar["mac_cezasi"]
            )
            await db.scandals.insert_one(scandal.model_dump())
        else:
            # Kaçtı ama itibar kaybı
            updates["itibar"] = max(0, player["itibar"] - sonuclar["itibar_kaybi"])
    else:
        # Red etti - itibar artışı
        updates["itibar"] = min(100, player["itibar"] + sonuclar.get("itibar_artis", 5))
    
    if updates:
        await db.players.update_one({"id": oyuncu_id}, {"$set": updates})
    
    if career_updates:
        await db.career_progress.update_one({"oyuncu_id": oyuncu_id}, {"$set": career_updates})
    
    return sonuclar

# ============= F6: PARA HARCAMA =============

@api_router.get("/economy/shop")
async def get_shop_items():
    """Mağaza ürünlerini getir"""
    items_list = []
    for item_id, item_data in economy_service.LUXURY_ITEMS.items():
        items_list.append({
            "id": item_id,
            **item_data
        })
    return items_list

@api_router.post("/economy/purchase")
async def purchase_item(oyuncu_id: str, item_id: str):
    """Ürün satın al"""
    player = await db.players.find_one({"id": oyuncu_id})
    career = await db.career_progress.find_one({"oyuncu_id": oyuncu_id})
    
    if not economy_service.can_afford(career["para"], item_id):
        raise HTTPException(status_code=400, detail="Yeterli paran yok!")
    
    result = economy_service.purchase_item(item_id)
    if not result:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı")
    
    # Parayı düş
    new_para = career["para"] - result["fiyat"]
    await db.career_progress.update_one(
        {"oyuncu_id": oyuncu_id},
        {"$set": {"para": new_para}}
    )
    
    # İtibar artışı
    if result["itibar_artis"] > 0:
        new_itibar = min(100, player["itibar"] + result["itibar_artis"])
        await db.players.update_one(
            {"id": oyuncu_id},
            {"$set": {"itibar": new_itibar}}
        )
    
    # Satın alımı kaydet
    purchase_record = {
        "oyuncu_id": oyuncu_id,
        "item_id": item_id,
        "label": result["label"],
        "fiyat": result["fiyat"],
        "tarih": datetime.utcnow().isoformat()
    }
    await db.purchases.insert_one(purchase_record)
    
    return {
        "success": True,
        "kalan_para": new_para,
        "itibar_artis": result["itibar_artis"],
        "mesaj": f"{result['label']} satın aldın!"
    }

# ============= F9: YABANCI LIG TEKLIFLERİ =============

@api_router.get("/economy/foreign-offers")
async def get_foreign_offers(oyuncu_id: str):
    """Yabancı lig tekliflerini getir"""
    offers = await db.foreign_offers.find(
        {"oyuncu_id": oyuncu_id, "durum": "beklemede"},
        {"_id": 0}
    ).to_list(10)
    return offers

    
    # Oyuncu istatistiklerini güncelle
    await db.players.update_one(
        {"id": oyuncu_id},
        {"$inc": {
            "milli_mac_sayisi": 1,
            "milli_gol": goller
        },
         "$set": {"milli_takim_cagrisi": False}
        }
    )
    
    # İtibar artışı
    itibar_artis = 5 if kazandi_mi else 2
    await db.players.update_one(
        {"id": oyuncu_id},
        {"$inc": {"itibar": itibar_artis}}
    )
    
    return {
        "turkiye_skor": turkiye_skor,
        "rakip_skor": rakip_skor,
        "kazandi_mi": kazandi_mi,
        "oyuncu_gol": goller,
        "rating": rating,
        "itibar_artis": itibar_artis
    }

# ============= B8: DERBI & BÜYÜK MAÇLAR =============

@api_router.post("/match/check-derby")
async def check_derby_match(match_id: str):
    """Derbi maç kontrolü"""
    match = await db.matches.find_one({"id": match_id})
    if not match:
        raise HTTPException(status_code=404, detail="Maç bulunamadı")
    
    ev_takim = await db.teams.find_one({"id": match["ev_sahibi_id"]}, {"_id": 0})
    deplasman_takim = await db.teams.find_one({"id": match["deplasman_id"]}, {"_id": 0})
    
    # Derbi kontrolü (aynı şehir takımları gibi basit mantık)
    # Gerçek uygulamada daha karmaşık olabilir
    derbi_takimlar = [
        ["Kızıl Şimşekler", "Mavi Fırtına"],
        ["Altın Aslanlar", "Yeşil Ejderhalar"],
        ["Siyah Kartallar", "Beyaz Fırtına"]
    ]
    
    derbi_mi = any(
        (ev_takim["ad"] in pair and deplasman_takim["ad"] in pair)
        for pair in derbi_takimlar
    )
    
    if derbi_mi:
        await db.matches.update_one(
            {"id": match_id},
            {"$set": {
                "derbi_mi": True,
                "buyuk_mac_mi": True,
                "onem_seviyesi": 4
            }}
        )
    
    return {
        "derbi_mi": derbi_mi,
        "ev_takim": ev_takim["ad"],
        "deplasman_takim": deplasman_takim["ad"]
    }

# ============= SOSYAL MEDYA GÖNDERİLERİ =============

@api_router.get("/social-media/posts")
async def get_social_media_posts(oyuncu_id: str):
    """Sosyal medya gönderilerini getir (hem AI yorumları hem kullanıcı postları)"""
    # Kullanıcı postları
    user_posts = await db.social_media_posts.find(
        {"oyuncu_id": oyuncu_id},
        {"_id": 0}
    ).sort("created_at", -1).limit(20).to_list(20)
    
    # AI yorumları
    ai_comments = await db.ai_comments.find(
        {},
        {"_id": 0}
    ).sort("created_at", -1).limit(10).to_list(10)
    
    return {
        "user_posts": user_posts,
        "ai_comments": ai_comments
    }

@api_router.post("/social-media/post")
async def create_social_media_post(oyuncu_id: str, icerik: str, tip: str = "takim"):
    """Sosyal medya postu oluştur"""
    from models import SocialMediaPost
    import random
    
    # Oyuncu bilgilerini al
    player = await db.players.find_one({"id": oyuncu_id}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Oyuncu bulunamadı")
    
    # Post oluştur
    post = SocialMediaPost(
        oyuncu_id=oyuncu_id,
        icerik=icerik,
        tip=tip,
        begeni=random.randint(100, player.get("takipci_sayisi", 1000) // 10),
        yorum_sayisi=random.randint(10, 100)
    )
    
    await db.social_media_posts.insert_one(post.model_dump())
    
    # Takipçi artışı
    takipci_artis = random.randint(50, 500)
    sohret_artis = 1
    
    await db.players.update_one(
        {"id": oyuncu_id},
        {"$inc": {
            "takipci_sayisi": takipci_artis,
            "sohret": sohret_artis
        }}
    )
    
    return {
        "success": True,
        "post": post.model_dump(),
        "takipci_artis": takipci_artis,
        "sohret_artis": sohret_artis
    }

@api_router.get("/social-media/stats")
async def get_social_media_stats(oyuncu_id: str):
    """Sosyal medya istatistikleri"""
    player = await db.players.find_one({"id": oyuncu_id}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Oyuncu bulunamadı")
    
    posts_count = await db.social_media_posts.count_documents({"oyuncu_id": oyuncu_id})
    
    return {
        "takipci_sayisi": player.get("takipci_sayisi", 1000),
        "sohret": player.get("sohret", 10),
        "post_sayisi": posts_count
    }


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
