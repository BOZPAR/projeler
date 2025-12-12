import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainMenu from '@/pages/MainMenu';
import CareerHub from '@/pages/CareerHub';
import PreMatch from '@/pages/PreMatch';
import MatchPlay from '@/pages/MatchPlay';
import MatchResult from '@/pages/MatchResult';
import PlayerProfile from '@/pages/PlayerProfile';
import LeagueTable from '@/pages/LeagueTable';
import DailyRoutine from '@/pages/DailyRoutine';
import SocialLife from '@/pages/SocialLife';
import SocialMedia from '@/pages/SocialMedia';
import Transfers from '@/pages/Transfers';
import Achievements from '@/pages/Achievements';
import SeasonSummary from '@/pages/SeasonSummary';
import ClubStatus from '@/pages/ClubStatus';
import NationalTeam from '@/pages/NationalTeam';
import DarkWorld from '@/pages/DarkWorld';
import Shop from '@/pages/Shop';
import Fixtures from '@/pages/Fixtures';
import Teams from '@/pages/Teams';
import Debt from '@/pages/Debt';
import ForeignOffers from '@/pages/ForeignOffers';
import BigLeagues from '@/pages/BigLeagues';
import { Toaster } from '@/components/ui/sonner';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainMenu />} />
          <Route path="/career-hub" element={<CareerHub />} />
          <Route path="/match/pre/:matchId" element={<PreMatch />} />
          <Route path="/match/play/:matchId" element={<MatchPlay />} />
          <Route path="/match/result/:matchId" element={<MatchResult />} />
          <Route path="/player/:playerId" element={<PlayerProfile />} />
          <Route path="/league" element={<LeagueTable />} />
          <Route path="/daily-routine" element={<DailyRoutine />} />
          <Route path="/social-life" element={<SocialLife />} />
          <Route path="/social-media" element={<SocialMedia />} />
          <Route path="/transfers" element={<Transfers />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/season-summary" element={<SeasonSummary />} />
          <Route path="/club-status" element={<ClubStatus />} />
          <Route path="/national-team" element={<NationalTeam />} />
          <Route path="/dark-world" element={<DarkWorld />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/fixtures" element={<Fixtures />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/debt" element={<Debt />} />
          <Route path="/foreign-offers" element={<ForeignOffers />} />
          <Route path="/big-leagues" element={<BigLeagues />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;
