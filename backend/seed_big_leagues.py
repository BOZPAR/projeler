import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
from uuid import uuid4

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

MONGO_URL = os.getenv('MONGO_URL')

# 5 BÜYÜK LİG
BIG_LEAGUES = {
    "Premier League": {
        "country": "İngiltere",
        "flag": "🇬🇧",
        "teams": [
            {"name": "Manchester United", "power": 85},
            {"name": "Liverpool", "power": 87},
            {"name": "Manchester City", "power": 89},
            {"name": "Chelsea", "power": 84},
            {"name": "Arsenal", "power": 86},
            {"name": "Tottenham", "power": 82},
            {"name": "Newcastle", "power": 80},
            {"name": "Aston Villa", "power": 78},
            {"name": "West Ham", "power": 76},
            {"name": "Brighton", "power": 75},
            {"name": "Everton", "power": 72},
            {"name": "Leicester", "power": 71},
            {"name": "Wolves", "power": 70},
            {"name": "Crystal Palace", "power": 69},
            {"name": "Fulham", "power": 68},
            {"name": "Brentford", "power": 67},
            {"name": "Nottingham Forest", "power": 66},
            {"name": "Bournemouth", "power": 65},
            {"name": "Luton Town", "power": 63},
            {"name": "Sheffield United", "power": 62}
        ]
    },
    "La Liga": {
        "country": "İspanya",
        "flag": "🇪🇸",
        "teams": [
            {"name": "Real Madrid", "power": 90},
            {"name": "Barcelona", "power": 88},
            {"name": "Atletico Madrid", "power": 85},
            {"name": "Sevilla", "power": 81},
            {"name": "Real Sociedad", "power": 79},
            {"name": "Real Betis", "power": 78},
            {"name": "Villarreal", "power": 77},
            {"name": "Valencia", "power": 76},
            {"name": "Athletic Bilbao", "power": 75},
            {"name": "Osasuna", "power": 72},
            {"name": "Getafe", "power": 70},
            {"name": "Girona", "power": 69},
            {"name": "Rayo Vallecano", "power": 68},
            {"name": "Celta Vigo", "power": 67},
            {"name": "Mallorca", "power": 66},
            {"name": "Las Palmas", "power": 65},
            {"name": "Alaves", "power": 64},
            {"name": "Cadiz", "power": 63},
            {"name": "Granada", "power": 62},
            {"name": "Almeria", "power": 61}
        ]
    },
    "Bundesliga": {
        "country": "Almanya",
        "flag": "🇩🇪",
        "teams": [
            {"name": "Bayern Munich", "power": 91},
            {"name": "Borussia Dortmund", "power": 86},
            {"name": "RB Leipzig", "power": 83},
            {"name": "Bayer Leverkusen", "power": 82},
            {"name": "Union Berlin", "power": 78},
            {"name": "Eintracht Frankfurt", "power": 77},
            {"name": "Freiburg", "power": 76},
            {"name": "Wolfsburg", "power": 75},
            {"name": "Borussia M'gladbach", "power": 74},
            {"name": "Hoffenheim", "power": 72},
            {"name": "Mainz", "power": 70},
            {"name": "Koln", "power": 69},
            {"name": "Augsburg", "power": 68},
            {"name": "Stuttgart", "power": 67},
            {"name": "Werder Bremen", "power": 66},
            {"name": "Bochum", "power": 64},
            {"name": "Heidenheim", "power": 63},
            {"name": "Darmstadt", "power": 62}
        ]
    },
    "Serie A": {
        "country": "İtalya",
        "flag": "🇮🇹",
        "teams": [
            {"name": "Inter Milan", "power": 88},
            {"name": "AC Milan", "power": 85},
            {"name": "Juventus", "power": 86},
            {"name": "Napoli", "power": 87},
            {"name": "AS Roma", "power": 83},
            {"name": "Lazio", "power": 82},
            {"name": "Atalanta", "power": 84},
            {"name": "Fiorentina", "power": 79},
            {"name": "Bologna", "power": 76},
            {"name": "Torino", "power": 74},
            {"name": "Monza", "power": 72},
            {"name": "Genoa", "power": 70},
            {"name": "Lecce", "power": 68},
            {"name": "Udinese", "power": 67},
            {"name": "Frosinone", "power": 65},
            {"name": "Empoli", "power": 64},
            {"name": "Verona", "power": 63},
            {"name": "Cagliari", "power": 62},
            {"name": "Salernitana", "power": 61},
            {"name": "Sassuolo", "power": 60}
        ]
    },
    "Ligue 1": {
        "country": "Fransa",
        "flag": "🇫🇷",
        "teams": [
            {"name": "Paris SG", "power": 89},
            {"name": "Monaco", "power": 81},
            {"name": "Marseille", "power": 80},
            {"name": "Lille", "power": 79},
            {"name": "Lyon", "power": 78},
            {"name": "Nice", "power": 77},
            {"name": "Lens", "power": 76},
            {"name": "Rennes", "power": 75},
            {"name": "Reims", "power": 72},
            {"name": "Toulouse", "power": 70},
            {"name": "Montpellier", "power": 69},
            {"name": "Nantes", "power": 68},
            {"name": "Strasbourg", "power": 67},
            {"name": "Brest", "power": 66},
            {"name": "Le Havre", "power": 64},
            {"name": "Lorient", "power": 63},
            {"name": "Metz", "power": 62},
            {"name": "Clermont", "power": 61}
        ]
    }
}

async def seed_big_leagues():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client.striker_career
    
    print("🌍 5 BÜYÜK LİG OLUŞTURULUYOR...")
    
    # Ligleri temizle (opsiyonel)
    # await db.leagues.delete_many({})
    # await db.big_league_teams.delete_many({})
    
    for league_name, league_data in BIG_LEAGUES.items():
        print(f"\n📊 {league_data['flag']} {league_name} oluşturuluyor...")
        
        # Lig oluştur
        league_id = str(uuid4())
        league_doc = {
            "id": league_id,
            "name": league_name,
            "country": league_data["country"],
            "flag": league_data["flag"],
            "tier": 1,
            "total_teams": len(league_data["teams"])
        }
        await db.leagues.insert_one(league_doc)
        
        # Takımları oluştur
        for team_data in league_data["teams"]:
            team_id = str(uuid4())
            team_doc = {
                "id": team_id,
                "ad": team_data["name"],
                "guc": team_data["power"],
                "league_id": league_id,
                "league_name": league_name,
                "country": league_data["country"]
            }
            await db.big_league_teams.insert_one(team_doc)
            
        print(f"✅ {league_name}: {len(league_data['teams'])} takım eklendi")
    
    print("\n✅ TÜM BÜYÜK LİGLER OLUŞTURULDU!")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_big_leagues())
