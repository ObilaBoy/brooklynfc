// ===== BROOKLYN FC - AUTO FIXTURES v2 - API + FALLBACK =====
const TEAM_ID = "133738"; // Real Madrid

// Fallback - your old manual list, if API fail
const FALLBACK_FIXTURES = [
  {home:"Real Sociedad", away:"Real Madrid", date:"2026-12-02T18:00:00Z", display:"Wed, 2 Dec 2026 - 7:00 PM WAT", stadium:"Reale Arena", comp:"La Liga"},
  {home:"Athletic Bilbao", away:"Real Madrid", date:"2026-12-06T15:15:00Z", display:"Sun, 6 Dec 2026 - 4:15 PM WAT", stadium:"San Mames", comp:"La Liga"},
  {home:"Arsenal", away:"Real Madrid", date:"2026-12-09T20:00:00Z", display:"Wed, 9 Dec 2026 - 9:00 PM WAT", stadium:"Emirates", comp:"Champions League"},
  {home:"Real Madrid", away:"Osasuna", date:"2026-12-13T19:00:00Z", display:"Sun, 13 Dec 2026 - 8:00 PM WAT", stadium:"Bernabeu", comp:"La Liga"},
  {home:"Deportivo", away:"Real Madrid", date:"2026-12-20T19:00:00Z", display:"Sun, 20 Dec 2026 - 8:00 PM WAT", stadium:"Riazor", comp:"La Liga"},
  {home:"Real Madrid", away:"Getafe", date:"2027-01-03T19:00:00Z", display:"Sat, 3 Jan 2027 - TBD", stadium:"Bernabeu", comp:"La Liga"},
  {home:"Real Madrid", away:"Atletico Madrid", date:"2027-04-04T19:00:00Z", display:"Sat, 4 Apr 2027 - TBD", stadium:"Bernabeu", comp:"La Liga"},
  {home:"Real Madrid", away:"Barcelona", date:"2027-05-09T19:00:00Z", display:"Sat, 9 May 2027 - TBD", stadium:"Bernabeu", comp:"La Liga - EL CLASICO!"}
];

let ALL_FIXTURES = [...FALLBACK_FIXTURES];
let ALL_RESULTS = [];

// Fetch real fixtures from API
async function loadAutoFixtures(){
  try{
    const res = await fetch(`https://www.thesportsdb.com/api/v1/json/3/eventsnext.php?id=${TEAM_ID}`);
    const data = await res.json();
    if(data.events && data.events.length > 0){
      ALL_FIXTURES = data.events.map(e => ({
        home: e.strHomeTeam,
        away: e.strAwayTeam,
        date: e.dateEvent + 'T' + (e.strTime || '20:00:00') + 'Z',
        display: new Date(e.dateEvent + 'T' + (e.strTime || '20:00:00') + 'Z').toLocaleString('en-NG',{timeZone:'Africa/Lagos', weekday:'short', day:'numeric', month:'short', hour:'numeric', minute:'2-digit'}) + ' WAT',
        stadium: e.strVenue || 'Bernabeu',
        comp: e.strLeague || 'La Liga',
        homeBadge: e.strHomeTeamBadge,
        awayBadge: e.strAwayTeamBadge
      }));
      console.log('Auto fixtures loaded:', ALL_FIXTURES.length);
      if(typeof renderMatches === 'function') renderMatches();
    }
    // Results too
    const res2 = await fetch(`https://www.thesportsdb.com/api/v1/json/3/eventslast.php?id=${TEAM_ID}`);
    const data2 = await res2.json();
    if(data2.results){
      ALL_RESULTS = data2.results.map(e => ({
        home: e.strHomeTeam, away: e.strAwayTeam,
        homeScore: e.intHomeScore, awayScore: e.intAwayScore,
        date: e.dateEvent, comp: e.strLeague, video: e.strVideo
      }));
      if(typeof renderMatches === 'function') renderMatches();
      if(typeof renderHighlights === 'function') renderHighlights();
    }
  }catch(err){ console.log('API fail, using fallback', err); }
}

// Your old functions - still work, but now with auto data
function getNextMatch(){
  let now = new Date().getTime();
  for(let g of ALL_FIXTURES){
    if(new Date(g.date).getTime() > now) return g;
  }
  return ALL_FIXTURES[ALL_FIXTURES.length-1];
}
function getUpcoming(){
  let now = new Date().getTime();
  return ALL_FIXTURES.filter(g => new Date(g.date).getTime() > now);
}
function getResults(){ return ALL_RESULTS; }

// Auto-load when page opens
if(typeof document !== 'undefined'){
  document.addEventListener('DOMContentLoaded', loadAutoFixtures);
} else {
  loadAutoFixtures();
}
