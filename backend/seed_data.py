import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import random
from models import Team, LeagueStanding

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

TURKISH_TEAMS = [
    ("Kızıl Şimşekler", "#DC2626", "#FFFFFF"),
    ("Mavi Fırtına", "#2563EB", "#FCD34D"),
    ("Altın Aslanlar", "#F59E0B", "#1F2937"),
    ("Yeşil Ejderhalar", "#10B981", "#FFFFFF"),
    ("Siyah Kartallar", "#1F2937", "#DC2626"),
    ("Mor Yıldızlar", "#7C3AED", "#FFFFFF"),
    ("Turuncu Tigrler", "#F97316", "#1F2937"),
    ("Beyaz Fırtına", "#F3F4F6", "#1E40AF"),
    ("Kırmızı Şahinler", "#EF4444", "#FCD34D"),
    ("Sarı Kanaryalar", "#EAB308", "#1F2937"),
    ("Lacivert Dalgalar", "#1E40AF", "#FFFFFF"),
    ("Turkuaz Fırtınalar", "#06B6D4", "#FFFFFF"),
    ("Gri Kurtlar", "#6B7280", "#DC2626"),
    ("Pembe Pantherler", "#EC4899", "#FFFFFF"),
    ("Yeşil Kobralar", "#84CC16", "#1F2937"),
    ("Bordo Büyüler", "#991B1B", "#FCD34D")
]

async def seed_teams():
    """Takımları veritabanına ekle"""
    print("🏟️ Takımlar oluşturuluyor...")
    
    await db.teams.delete_many({})
    await db.league_standings.delete_many({})
    
    teams_to_insert = []
    standings_to_insert = []
    
    for i, (ad, renk_1, renk_2) in enumerate(TURKISH_TEAMS):
        team = Team(
            ad=ad,
            renk_1=renk_1,
            renk_2=renk_2,
            lig_seviyesi=1,
            guc=random.randint(60, 85)
        )
        teams_to_insert.append(team.model_dump())
        
        standing = LeagueStanding(
            takim_id=team.id,
            takim_adi=team.ad
        )
        standings_to_insert.append(standing.model_dump())
    
    await db.teams.insert_many(teams_to_insert)
    await db.league_standings.insert_many(standings_to_insert)
    
    print(f"✅ {len(teams_to_insert)} takım oluşturuldu!")

async def seed_matches():
    """Sezon fikstürünü oluştur"""
    print("⚽ Fikstür oluşturuluyor...")
    
    await db.matches.delete_many({})
    
    teams = await db.teams.find({}, {"_id": 0}).to_list(100)
    team_ids = [t['id'] for t in teams]
    
    matches_to_insert = []
    
    # 30 haftalık sezon
    for hafta in range(1, 31):
        # Her haftada random maçlar
        random.shuffle(team_ids)
        for i in range(0, len(team_ids) - 1, 2):
            from models import Match
            match = Match(
                ev_sahibi_id=team_ids[i],
                deplasman_id=team_ids[i + 1],
                hafta=hafta
            )
            matches_to_insert.append(match.model_dump())
    
    await db.matches.insert_many(matches_to_insert)
    print(f"✅ {len(matches_to_insert)} maç oluşturuldu!")

async def main():
    print("🚀 Seed data başlatılıyor...")
    await seed_teams()
    await seed_matches()
    print("🎉 Seed data tamamlandı!")
    client.close()

if __name__ == "__main__":
    asyncio.run(main())
