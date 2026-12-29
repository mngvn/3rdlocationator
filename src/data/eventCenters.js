// Curated list of major event venues. Each entry links to that venue's
// official schedule/calendar page. Coordinates are approximate.
//
// `SPORT_ARENAS` (derived below) flattens these into venue-shaped objects
// so the existing filter system can treat them as just another category.
export const EVENT_CENTERS = [
  // ── New York / NJ ───────────────────────────────────
  { id: "msg",          name: "Madison Square Garden",     city: "New York, NY",        type: "Arena",        lat: 40.7505, lon: -73.9934, scheduleUrl: "https://www.msg.com/madison-square-garden/calendar" },
  { id: "barclays",     name: "Barclays Center",           city: "Brooklyn, NY",        type: "Arena",        lat: 40.6826, lon: -73.9754, scheduleUrl: "https://www.barclayscenter.com/events" },
  { id: "ubs",          name: "UBS Arena",                 city: "Elmont, NY",          type: "Arena",        lat: 40.7572, lon: -73.7368, scheduleUrl: "https://www.ubsarena.com/events" },
  { id: "prudential",   name: "Prudential Center",         city: "Newark, NJ",          type: "Arena",        lat: 40.7336, lon: -74.1711, scheduleUrl: "https://www.prucenter.com/events" },
  { id: "yankee",       name: "Yankee Stadium",            city: "Bronx, NY",           type: "Ballpark",     lat: 40.8296, lon: -73.9262, scheduleUrl: "https://www.mlb.com/yankees/schedule" },
  { id: "citifield",    name: "Citi Field",                city: "Queens, NY",          type: "Ballpark",     lat: 40.7571, lon: -73.8458, scheduleUrl: "https://www.mlb.com/mets/schedule" },
  { id: "metlife",      name: "MetLife Stadium",           city: "East Rutherford, NJ", type: "Stadium",      lat: 40.8128, lon: -74.0742, scheduleUrl: "https://www.metlifestadium.com/events" },
  { id: "radiocity",    name: "Radio City Music Hall",     city: "New York, NY",        type: "Concert Hall", lat: 40.7600, lon: -73.9799, scheduleUrl: "https://www.msg.com/radio-city-music-hall/calendar" },
  { id: "beacon",       name: "Beacon Theatre",            city: "New York, NY",        type: "Theatre",      lat: 40.7800, lon: -73.9818, scheduleUrl: "https://www.msg.com/beacon-theatre/calendar" },
  { id: "apollo",       name: "Apollo Theater",            city: "Harlem, NY",          type: "Theatre",      lat: 40.8101, lon: -73.9505, scheduleUrl: "https://www.apollotheater.org/events/" },
  { id: "foresthills",  name: "Forest Hills Stadium",      city: "Queens, NY",          type: "Stadium",      lat: 40.7177, lon: -73.8458, scheduleUrl: "https://foresthillsstadium.com/events/" },
  { id: "terminal5",    name: "Terminal 5",                city: "New York, NY",        type: "Concert Hall", lat: 40.7707, lon: -73.9926, scheduleUrl: "https://www.terminal5nyc.com/calendar/" },
  { id: "webster",      name: "Webster Hall",              city: "New York, NY",        type: "Concert Hall", lat: 40.7314, lon: -73.9893, scheduleUrl: "https://www.websterhall.com/events" },
  { id: "brooklynsteel",name: "Brooklyn Steel",            city: "Brooklyn, NY",        type: "Concert Hall", lat: 40.7186, lon: -73.9416, scheduleUrl: "https://www.bowerypresents.com/venue/brooklyn-steel" },
  { id: "kingstheatre", name: "Kings Theatre",             city: "Brooklyn, NY",        type: "Theatre",      lat: 40.6444, lon: -73.9572, scheduleUrl: "https://www.kingstheatre.com/events/" },
  { id: "pier17",       name: "The Rooftop at Pier 17",    city: "New York, NY",        type: "Concert Hall", lat: 40.7058, lon: -74.0024, scheduleUrl: "https://www.pier17ny.com/concerts" },
  { id: "jonesbeach",   name: "Northwell at Jones Beach Theater", city: "Wantagh, NY",  type: "Amphitheater", lat: 40.6043, lon: -73.5145, scheduleUrl: "https://www.jonesbeachtheater.com/events" },
  { id: "spac",         name: "Saratoga Performing Arts Center",  city: "Saratoga Springs, NY", type: "Amphitheater", lat: 43.0635, lon: -73.7967, scheduleUrl: "https://spac.org/calendar/" },

  // ── Los Angeles / SoCal ─────────────────────────────
  { id: "crypto",       name: "Crypto.com Arena",          city: "Los Angeles, CA",     type: "Arena",        lat: 34.0430, lon: -118.2673, scheduleUrl: "https://www.cryptoarena.com/events" },
  { id: "kiaforum",     name: "Kia Forum",                 city: "Inglewood, CA",       type: "Arena",        lat: 33.9582, lon: -118.3417, scheduleUrl: "https://www.thekiaforum.com/events" },
  { id: "intuit",       name: "Intuit Dome",               city: "Inglewood, CA",       type: "Arena",        lat: 33.9446, lon: -118.3418, scheduleUrl: "https://www.intuitdome.com/events" },
  { id: "sofi",         name: "SoFi Stadium",              city: "Inglewood, CA",       type: "Stadium",      lat: 33.9534, lon: -118.3387, scheduleUrl: "https://www.sofistadium.com/events" },
  { id: "dodger",       name: "Dodger Stadium",            city: "Los Angeles, CA",     type: "Ballpark",     lat: 34.0739, lon: -118.2400, scheduleUrl: "https://www.mlb.com/dodgers/schedule" },
  { id: "angelstadium", name: "Angel Stadium",             city: "Anaheim, CA",         type: "Ballpark",     lat: 33.8003, lon: -117.8827, scheduleUrl: "https://www.mlb.com/angels/schedule" },
  { id: "honda",        name: "Honda Center",              city: "Anaheim, CA",         type: "Arena",        lat: 33.8078, lon: -117.8765, scheduleUrl: "https://www.hondacenter.com/events" },
  { id: "bmostadium",   name: "BMO Stadium",               city: "Los Angeles, CA",     type: "Stadium",      lat: 34.0128, lon: -118.2853, scheduleUrl: "https://www.bmostadium.com/events" },
  { id: "hollywoodbowl",name: "Hollywood Bowl",            city: "Los Angeles, CA",     type: "Amphitheater", lat: 34.1122, lon: -118.3399, scheduleUrl: "https://www.hollywoodbowl.com/events" },
  { id: "greekla",      name: "The Greek Theatre",         city: "Los Angeles, CA",     type: "Amphitheater", lat: 34.1192, lon: -118.2954, scheduleUrl: "https://www.lagreektheatre.com/events" },
  { id: "wiltern",      name: "The Wiltern",               city: "Los Angeles, CA",     type: "Theatre",      lat: 34.0617, lon: -118.3088, scheduleUrl: "https://www.livenation.com/venue/KovZpZA7AAEA/the-wiltern-events" },
  { id: "wdch",         name: "Walt Disney Concert Hall",  city: "Los Angeles, CA",     type: "Concert Hall", lat: 34.0553, lon: -118.2495, scheduleUrl: "https://www.laphil.com/calendar" },
  { id: "microsoftth",  name: "Peacock Theater",           city: "Los Angeles, CA",     type: "Theatre",      lat: 34.0461, lon: -118.2671, scheduleUrl: "https://www.peacocktheater.com/events" },
  { id: "novodtla",     name: "The Novo",                  city: "Los Angeles, CA",     type: "Concert Hall", lat: 34.0455, lon: -118.2660, scheduleUrl: "https://www.thenovodtla.com/events" },
  { id: "youtubeth",    name: "YouTube Theater",           city: "Inglewood, CA",       type: "Theatre",      lat: 33.9550, lon: -118.3409, scheduleUrl: "https://www.youtubetheater.com/events" },
  { id: "coachella",    name: "Empire Polo Club (Coachella / Stagecoach)", city: "Indio, CA", type: "Festival Grounds", lat: 33.6803, lon: -116.2378, scheduleUrl: "https://www.coachella.com/" },

  // ── Bay Area ────────────────────────────────────────
  { id: "chase",        name: "Chase Center",              city: "San Francisco, CA",   type: "Arena",        lat: 37.7679, lon: -122.3873, scheduleUrl: "https://www.chasecenter.com/events" },
  { id: "sap",          name: "SAP Center",                city: "San Jose, CA",        type: "Arena",        lat: 37.3328, lon: -121.9011, scheduleUrl: "https://www.sapcenter.com/events" },
  { id: "oracle",       name: "Oracle Park",               city: "San Francisco, CA",   type: "Ballpark",     lat: 37.7786, lon: -122.3893, scheduleUrl: "https://www.mlb.com/giants/schedule" },
  { id: "levis",        name: "Levi's Stadium",            city: "Santa Clara, CA",     type: "Stadium",      lat: 37.4030, lon: -121.9700, scheduleUrl: "https://www.levisstadium.com/events" },
  { id: "shoreline",    name: "Shoreline Amphitheatre",    city: "Mountain View, CA",   type: "Amphitheater", lat: 37.4264, lon: -122.0811, scheduleUrl: "https://www.livenation.com/venue/KovZpZAEklJA/shoreline-amphitheatre-events" },
  { id: "greekberk",    name: "Greek Theatre Berkeley",    city: "Berkeley, CA",        type: "Amphitheater", lat: 37.8732, lon: -122.2543, scheduleUrl: "https://thegreekberkeley.com/events/" },
  { id: "fillmoresf",   name: "The Fillmore",              city: "San Francisco, CA",   type: "Concert Hall", lat: 37.7842, lon: -122.4332, scheduleUrl: "https://www.livenation.com/venue/KovZpZAEAItA/the-fillmore-events" },
  { id: "warfield",     name: "The Warfield",              city: "San Francisco, CA",   type: "Theatre",      lat: 37.7826, lon: -122.4101, scheduleUrl: "https://www.thewarfieldtheatre.com/events" },

  // ── San Diego ───────────────────────────────────────
  { id: "petco",        name: "Petco Park",                city: "San Diego, CA",       type: "Ballpark",     lat: 32.7073, lon: -117.1566, scheduleUrl: "https://www.mlb.com/padres/schedule" },

  // ── Pacific NW ──────────────────────────────────────
  { id: "climate",      name: "Climate Pledge Arena",      city: "Seattle, WA",         type: "Arena",        lat: 47.6221, lon: -122.3540, scheduleUrl: "https://climatepledgearena.com/events/" },
  { id: "tmobilepark",  name: "T-Mobile Park",             city: "Seattle, WA",         type: "Ballpark",     lat: 47.5914, lon: -122.3326, scheduleUrl: "https://www.mlb.com/mariners/schedule" },
  { id: "lumen",        name: "Lumen Field",               city: "Seattle, WA",         type: "Stadium",      lat: 47.5952, lon: -122.3316, scheduleUrl: "https://www.lumenfield.com/events" },
  { id: "wamu",         name: "WaMu Theater",              city: "Seattle, WA",         type: "Concert Hall", lat: 47.5963, lon: -122.3315, scheduleUrl: "https://www.wamutheater.com/events" },
  { id: "moda",         name: "Moda Center",               city: "Portland, OR",        type: "Arena",        lat: 45.5316, lon: -122.6668, scheduleUrl: "https://www.rosequarter.com/events" },

  // ── Chicago ─────────────────────────────────────────
  { id: "united",       name: "United Center",             city: "Chicago, IL",         type: "Arena",        lat: 41.8807, lon: -87.6742, scheduleUrl: "https://www.unitedcenter.com/events" },
  { id: "wrigley",      name: "Wrigley Field",             city: "Chicago, IL",         type: "Ballpark",     lat: 41.9484, lon: -87.6553, scheduleUrl: "https://www.mlb.com/cubs/schedule" },
  { id: "ratefield",    name: "Rate Field",                city: "Chicago, IL",         type: "Ballpark",     lat: 41.8300, lon: -87.6338, scheduleUrl: "https://www.mlb.com/whitesox/schedule" },
  { id: "soldier",      name: "Soldier Field",             city: "Chicago, IL",         type: "Stadium",      lat: 41.8623, lon: -87.6167, scheduleUrl: "https://www.soldierfield.com/events" },
  { id: "allstate",     name: "Allstate Arena",            city: "Rosemont, IL",        type: "Arena",        lat: 42.0064, lon: -87.8857, scheduleUrl: "https://www.allstatearena.com/events" },
  { id: "chicagoth",    name: "The Chicago Theatre",       city: "Chicago, IL",         type: "Theatre",      lat: 41.8855, lon: -87.6275, scheduleUrl: "https://www.msg.com/chicago-theatre/calendar" },
  { id: "aragon",       name: "Aragon Ballroom",           city: "Chicago, IL",         type: "Concert Hall", lat: 41.9692, lon: -87.6585, scheduleUrl: "https://www.livenation.com/venue/KovZpZAEAd1A/the-aragon-ballroom-events" },
  { id: "riviera",      name: "Riviera Theatre",           city: "Chicago, IL",         type: "Theatre",      lat: 41.9647, lon: -87.6593, scheduleUrl: "https://www.rivieratheatre.com/events" },

  // ── Boston / New England ────────────────────────────
  { id: "tdgarden",     name: "TD Garden",                 city: "Boston, MA",          type: "Arena",        lat: 42.3662, lon: -71.0621, scheduleUrl: "https://www.tdgarden.com/events" },
  { id: "fenway",       name: "Fenway Park",               city: "Boston, MA",          type: "Ballpark",     lat: 42.3467, lon: -71.0972, scheduleUrl: "https://www.mlb.com/redsox/schedule" },
  { id: "gillette",     name: "Gillette Stadium",          city: "Foxborough, MA",      type: "Stadium",      lat: 42.0909, lon: -71.2643, scheduleUrl: "https://www.gillettestadium.com/events" },
  { id: "mgmfenway",    name: "MGM Music Hall at Fenway",  city: "Boston, MA",          type: "Concert Hall", lat: 42.3464, lon: -71.0976, scheduleUrl: "https://www.mgmmusichallfenway.com/events" },
  { id: "boch",         name: "Boch Center",               city: "Boston, MA",          type: "Theatre",      lat: 42.3505, lon: -71.0640, scheduleUrl: "https://www.bochcenter.org/events" },
  { id: "orpheum",      name: "Orpheum Theatre Boston",    city: "Boston, MA",          type: "Theatre",      lat: 42.3551, lon: -71.0623, scheduleUrl: "https://www.crossroadspresents.com/orpheum-theatre" },
  { id: "tanglewood",   name: "Tanglewood",                city: "Lenox, MA",           type: "Amphitheater", lat: 42.3454, lon: -73.3074, scheduleUrl: "https://www.bso.org/tanglewood" },

  // ── DC / Mid-Atlantic ───────────────────────────────
  { id: "capone",       name: "Capital One Arena",         city: "Washington, DC",      type: "Arena",        lat: 38.8980, lon: -77.0209, scheduleUrl: "https://www.capitalonearena.com/events" },
  { id: "natspark",     name: "Nationals Park",            city: "Washington, DC",      type: "Ballpark",     lat: 38.8730, lon: -77.0074, scheduleUrl: "https://www.mlb.com/nationals/schedule" },
  { id: "kennedy",      name: "The Kennedy Center",        city: "Washington, DC",      type: "Concert Hall", lat: 38.8957, lon: -77.0556, scheduleUrl: "https://www.kennedy-center.org/whats-on/" },
  { id: "anthem",       name: "The Anthem",                city: "Washington, DC",      type: "Concert Hall", lat: 38.8765, lon: -77.0210, scheduleUrl: "https://www.theanthemdc.com/events" },
  { id: "ninethirty",   name: "9:30 Club",                 city: "Washington, DC",      type: "Concert Hall", lat: 38.9181, lon: -77.0244, scheduleUrl: "https://www.930.com/events" },
  { id: "wellsfargo",   name: "Wells Fargo Center",        city: "Philadelphia, PA",    type: "Arena",        lat: 39.9012, lon: -75.1720, scheduleUrl: "https://www.wellsfargocenterphilly.com/events" },
  { id: "linc",         name: "Lincoln Financial Field",   city: "Philadelphia, PA",    type: "Stadium",      lat: 39.9008, lon: -75.1675, scheduleUrl: "https://www.lincolnfinancialfield.com/events" },
  { id: "citizens",     name: "Citizens Bank Park",        city: "Philadelphia, PA",    type: "Ballpark",     lat: 39.9061, lon: -75.1665, scheduleUrl: "https://www.mlb.com/phillies/schedule" },
  { id: "metphilly",    name: "The Met Philadelphia",      city: "Philadelphia, PA",    type: "Theatre",      lat: 39.9712, lon: -75.1592, scheduleUrl: "https://www.themetphilly.com/events" },
  { id: "ppg",          name: "PPG Paints Arena",          city: "Pittsburgh, PA",      type: "Arena",        lat: 40.4395, lon: -79.9892, scheduleUrl: "https://ppgpaintsarena.com/events" },
  { id: "pncpark",      name: "PNC Park",                  city: "Pittsburgh, PA",      type: "Ballpark",     lat: 40.4469, lon: -80.0057, scheduleUrl: "https://www.mlb.com/pirates/schedule" },
  { id: "acrisure",     name: "Acrisure Stadium",          city: "Pittsburgh, PA",      type: "Stadium",      lat: 40.4468, lon: -80.0158, scheduleUrl: "https://www.acrisurestadium.com/events" },
  { id: "cfgbank",      name: "CFG Bank Arena",            city: "Baltimore, MD",       type: "Arena",        lat: 39.2870, lon: -76.6195, scheduleUrl: "https://www.cfgbankarena.com/events" },
  { id: "camden",       name: "Oriole Park at Camden Yards", city: "Baltimore, MD",     type: "Ballpark",     lat: 39.2839, lon: -76.6217, scheduleUrl: "https://www.mlb.com/orioles/schedule" },
  { id: "mtbank",       name: "M&T Bank Stadium",          city: "Baltimore, MD",       type: "Stadium",      lat: 39.2780, lon: -76.6227, scheduleUrl: "https://www.baltimoreravens.com/m-and-t-bank-stadium/events" },

  // ── Buffalo ─────────────────────────────────────────
  { id: "keybank",      name: "KeyBank Center",            city: "Buffalo, NY",         type: "Arena",        lat: 42.8754, lon: -78.8765, scheduleUrl: "https://www.keybankcenter.com/events" },
  { id: "highmark",     name: "Highmark Stadium",          city: "Orchard Park, NY",    type: "Stadium",      lat: 42.7738, lon: -78.7869, scheduleUrl: "https://www.buffalobills.com/stadium/" },

  // ── Southeast ───────────────────────────────────────
  { id: "statefarm",    name: "State Farm Arena",          city: "Atlanta, GA",         type: "Arena",        lat: 33.7573, lon: -84.3963, scheduleUrl: "https://www.statefarmarena.com/events" },
  { id: "mbstadium",    name: "Mercedes-Benz Stadium",     city: "Atlanta, GA",         type: "Stadium",      lat: 33.7553, lon: -84.4006, scheduleUrl: "https://mercedesbenzstadium.com/events" },
  { id: "truist",       name: "Truist Park",               city: "Atlanta, GA",         type: "Ballpark",     lat: 33.8908, lon: -84.4677, scheduleUrl: "https://www.mlb.com/braves/schedule" },
  { id: "fox",          name: "Fox Theatre",               city: "Atlanta, GA",         type: "Theatre",      lat: 33.7724, lon: -84.3856, scheduleUrl: "https://www.foxtheatre.org/events" },
  { id: "tabernacle",   name: "The Tabernacle",            city: "Atlanta, GA",         type: "Concert Hall", lat: 33.7585, lon: -84.3935, scheduleUrl: "https://www.tabernacleatl.com/events" },
  { id: "kaseya",       name: "Kaseya Center",             city: "Miami, FL",           type: "Arena",        lat: 25.7814, lon: -80.1870, scheduleUrl: "https://www.kaseyacenter.com/events" },
  { id: "hardrock",     name: "Hard Rock Stadium",         city: "Miami Gardens, FL",   type: "Stadium",      lat: 25.9580, lon: -80.2389, scheduleUrl: "https://hardrockstadium.com/events" },
  { id: "loandepot",    name: "loanDepot park",            city: "Miami, FL",           type: "Ballpark",     lat: 25.7781, lon: -80.2196, scheduleUrl: "https://www.mlb.com/marlins/schedule" },
  { id: "amerant",      name: "Amerant Bank Arena",        city: "Sunrise, FL",         type: "Arena",        lat: 26.1585, lon: -80.3257, scheduleUrl: "https://www.amerantbankarena.com/events" },
  { id: "hardrocklive", name: "Hard Rock Live (Hollywood)",city: "Hollywood, FL",       type: "Concert Hall", lat: 26.0214, lon: -80.2098, scheduleUrl: "https://www.seminolehardrockhollywood.com/entertainment/" },
  { id: "amway",        name: "Kia Center",                city: "Orlando, FL",         type: "Arena",        lat: 28.5392, lon: -81.3839, scheduleUrl: "https://www.kiacenter.com/events" },
  { id: "everbank",     name: "EverBank Stadium",          city: "Jacksonville, FL",    type: "Stadium",      lat: 30.3239, lon: -81.6373, scheduleUrl: "https://www.everbankstadium.com/events" },
  { id: "raymondjames", name: "Raymond James Stadium",     city: "Tampa, FL",           type: "Stadium",      lat: 27.9759, lon: -82.5034, scheduleUrl: "https://www.raymondjamesstadium.com/events" },
  { id: "tropicana",    name: "Tropicana Field",           city: "St. Petersburg, FL",  type: "Ballpark",     lat: 27.7682, lon: -82.6534, scheduleUrl: "https://www.mlb.com/rays/schedule" },
  { id: "spectrum",     name: "Spectrum Center",           city: "Charlotte, NC",       type: "Arena",        lat: 35.2251, lon: -80.8392, scheduleUrl: "https://www.spectrumcentercharlotte.com/events" },
  { id: "boacharlotte", name: "Bank of America Stadium",   city: "Charlotte, NC",       type: "Stadium",      lat: 35.2258, lon: -80.8528, scheduleUrl: "https://www.bankofamericastadium.com/events" },
  { id: "pncarena",     name: "Lenovo Center",             city: "Raleigh, NC",         type: "Arena",        lat: 35.8033, lon: -78.7217, scheduleUrl: "https://www.lenovocenter.com/events" },
  { id: "bridgestone",  name: "Bridgestone Arena",         city: "Nashville, TN",       type: "Arena",        lat: 36.1591, lon: -86.7782, scheduleUrl: "https://www.bridgestonearena.com/events" },
  { id: "ryman",        name: "Ryman Auditorium",          city: "Nashville, TN",       type: "Concert Hall", lat: 36.1612, lon: -86.7785, scheduleUrl: "https://ryman.com/calendar/" },
  { id: "ascendamp",    name: "Ascend Amphitheater",       city: "Nashville, TN",       type: "Amphitheater", lat: 36.1576, lon: -86.7741, scheduleUrl: "https://www.ascendamphitheater.com/events" },
  { id: "nissan",       name: "Nissan Stadium",            city: "Nashville, TN",       type: "Stadium",      lat: 36.1665, lon: -86.7713, scheduleUrl: "https://www.nissanstadium.com/events" },
  { id: "fedex",        name: "FedExForum",                city: "Memphis, TN",         type: "Arena",        lat: 35.1382, lon: -90.0506, scheduleUrl: "https://www.fedexforum.com/events" },
  { id: "smoothie",     name: "Smoothie King Center",      city: "New Orleans, LA",     type: "Arena",        lat: 29.9489, lon: -90.0820, scheduleUrl: "https://www.smoothiekingcenter.com/events" },
  { id: "superdome",    name: "Caesars Superdome",         city: "New Orleans, LA",     type: "Stadium",      lat: 29.9509, lon: -90.0815, scheduleUrl: "https://www.caesarssuperdome.com/events" },

  // ── Texas / SW ──────────────────────────────────────
  { id: "aac",          name: "American Airlines Center",  city: "Dallas, TX",          type: "Arena",        lat: 32.7905, lon: -96.8103, scheduleUrl: "https://www.americanairlinescenter.com/events" },
  { id: "attstadium",   name: "AT&T Stadium",              city: "Arlington, TX",       type: "Stadium",      lat: 32.7473, lon: -97.0945, scheduleUrl: "https://attstadium.com/events" },
  { id: "globelife",    name: "Globe Life Field",          city: "Arlington, TX",       type: "Ballpark",     lat: 32.7474, lon: -97.0834, scheduleUrl: "https://www.mlb.com/rangers/schedule" },
  { id: "toyota",       name: "Toyota Center",             city: "Houston, TX",         type: "Arena",        lat: 29.7508, lon: -95.3621, scheduleUrl: "https://www.toyotacenter.com/events" },
  { id: "daikinpark",   name: "Daikin Park",               city: "Houston, TX",         type: "Ballpark",     lat: 29.7570, lon: -95.3554, scheduleUrl: "https://www.mlb.com/astros/schedule" },
  { id: "nrg",          name: "NRG Stadium",               city: "Houston, TX",         type: "Stadium",      lat: 29.6847, lon: -95.4107, scheduleUrl: "https://www.nrgpark.com/events" },
  { id: "frostbank",    name: "Frost Bank Center",         city: "San Antonio, TX",     type: "Arena",        lat: 29.4271, lon: -98.4375, scheduleUrl: "https://www.frostbankcenter.com/events" },
  { id: "moodycenter",  name: "Moody Center",              city: "Austin, TX",          type: "Arena",        lat: 30.2856, lon: -97.7325, scheduleUrl: "https://www.moodycenteratx.com/events" },

  // ── Mountain West / Vegas ───────────────────────────
  { id: "tmobile",      name: "T-Mobile Arena",            city: "Las Vegas, NV",       type: "Arena",        lat: 36.1029, lon: -115.1783, scheduleUrl: "https://www.t-mobilearena.com/events" },
  { id: "sphere",       name: "Sphere",                    city: "Las Vegas, NV",       type: "Concert Hall", lat: 36.1216, lon: -115.1675, scheduleUrl: "https://www.thespherevegas.com/events" },
  { id: "allegiant",    name: "Allegiant Stadium",         city: "Las Vegas, NV",       type: "Stadium",      lat: 36.0908, lon: -115.1830, scheduleUrl: "https://www.allegiantstadium.com/events" },
  { id: "mgmgrand",     name: "MGM Grand Garden Arena",    city: "Las Vegas, NV",       type: "Arena",        lat: 36.1024, lon: -115.1697, scheduleUrl: "https://mgmgrand.mgmresorts.com/en/entertainment/garden-arena.html" },
  { id: "dolbylive",    name: "Dolby Live at Park MGM",    city: "Las Vegas, NV",       type: "Concert Hall", lat: 36.1012, lon: -115.1726, scheduleUrl: "https://parkmgm.mgmresorts.com/en/entertainment/dolby-live.html" },
  { id: "ball",         name: "Ball Arena",                city: "Denver, CO",          type: "Arena",        lat: 39.7487, lon: -105.0077, scheduleUrl: "https://www.ballarena.com/events" },
  { id: "coorsfield",   name: "Coors Field",               city: "Denver, CO",          type: "Ballpark",     lat: 39.7559, lon: -104.9942, scheduleUrl: "https://www.mlb.com/rockies/schedule" },
  { id: "milehigh",     name: "Empower Field at Mile High",city: "Denver, CO",          type: "Stadium",      lat: 39.7439, lon: -105.0201, scheduleUrl: "https://www.empowerfieldatmilehigh.com/events" },
  { id: "redrocks",     name: "Red Rocks Amphitheatre",    city: "Morrison, CO",        type: "Amphitheater", lat: 39.6655, lon: -105.2057, scheduleUrl: "https://www.redrocksonline.com/events/" },
  { id: "missionball",  name: "Mission Ballroom",          city: "Denver, CO",          type: "Concert Hall", lat: 39.7637, lon: -104.9774, scheduleUrl: "https://www.missionballroom.com/events" },
  { id: "footprint",    name: "Footprint Center",          city: "Phoenix, AZ",         type: "Arena",        lat: 33.4458, lon: -112.0712, scheduleUrl: "https://www.footprintcenter.com/events" },
  { id: "chasefield",   name: "Chase Field",               city: "Phoenix, AZ",         type: "Ballpark",     lat: 33.4453, lon: -112.0667, scheduleUrl: "https://www.mlb.com/dbacks/schedule" },
  { id: "statefarmstad",name: "State Farm Stadium",        city: "Glendale, AZ",        type: "Stadium",      lat: 33.5276, lon: -112.2626, scheduleUrl: "https://www.statefarmstadium.com/events" },
  { id: "deltacenter",  name: "Delta Center",              city: "Salt Lake City, UT",  type: "Arena",        lat: 40.7683, lon: -111.9011, scheduleUrl: "https://www.deltacenter.com/events" },
  { id: "paycom",       name: "Paycom Center",             city: "Oklahoma City, OK",   type: "Arena",        lat: 35.4634, lon: -97.5151, scheduleUrl: "https://www.paycomcenter.com/events" },

  // ── Midwest ─────────────────────────────────────────
  { id: "fiserv",       name: "Fiserv Forum",              city: "Milwaukee, WI",       type: "Arena",        lat: 43.0451, lon: -87.9173, scheduleUrl: "https://www.fiservforum.com/events" },
  { id: "amfamfield",   name: "American Family Field",     city: "Milwaukee, WI",       type: "Ballpark",     lat: 43.0280, lon: -87.9712, scheduleUrl: "https://www.mlb.com/brewers/schedule" },
  { id: "lambeau",      name: "Lambeau Field",             city: "Green Bay, WI",       type: "Stadium",      lat: 44.5013, lon: -88.0622, scheduleUrl: "https://www.packers.com/lambeau-field/events/" },
  { id: "target",       name: "Target Center",             city: "Minneapolis, MN",     type: "Arena",        lat: 44.9795, lon: -93.2761, scheduleUrl: "https://www.targetcenter.com/events" },
  { id: "targetfield",  name: "Target Field",              city: "Minneapolis, MN",     type: "Ballpark",     lat: 44.9818, lon: -93.2776, scheduleUrl: "https://www.mlb.com/twins/schedule" },
  { id: "usbankstad",   name: "U.S. Bank Stadium",         city: "Minneapolis, MN",     type: "Stadium",      lat: 44.9737, lon: -93.2581, scheduleUrl: "https://www.usbankstadium.com/events" },
  // Xcel Energy Center until September 2025. The id stays so saved favorites still match.
  { id: "xcel",         name: "Grand Casino Arena",        city: "Saint Paul, MN",      type: "Arena",        lat: 44.9447, lon: -93.1011, scheduleUrl: "https://www.nhl.com/wild/schedule" },
  { id: "allianzmn",    name: "Allianz Field",             city: "Saint Paul, MN",      type: "Stadium",      lat: 44.9529, lon: -93.1651, scheduleUrl: "https://www.mnufc.com/schedule/matches" },
  { id: "chsfield",     name: "CHS Field",                 city: "Saint Paul, MN",      type: "Ballpark",     lat: 44.9509, lon: -93.0846, scheduleUrl: "https://www.milb.com/st-paul/schedule" },
  { id: "huntingtonmn", name: "Huntington Bank Stadium",   city: "Minneapolis, MN",     type: "Stadium",      lat: 44.9765, lon: -93.2246, scheduleUrl: "https://gophersports.com/sports/football/schedule" },
  { id: "lca",          name: "Little Caesars Arena",      city: "Detroit, MI",         type: "Arena",        lat: 42.3411, lon: -83.0553, scheduleUrl: "https://www.olympiaentertainment.com/events" },
  { id: "comerica",     name: "Comerica Park",             city: "Detroit, MI",         type: "Ballpark",     lat: 42.3390, lon: -83.0485, scheduleUrl: "https://www.mlb.com/tigers/schedule" },
  { id: "fordfield",    name: "Ford Field",                city: "Detroit, MI",         type: "Stadium",      lat: 42.3400, lon: -83.0456, scheduleUrl: "https://www.fordfield.com/events" },
  { id: "pineknob",     name: "Pine Knob Music Theatre",   city: "Clarkston, MI",       type: "Amphitheater", lat: 42.6789, lon: -83.2696, scheduleUrl: "https://www.livenation.com/venue/KovZpZA1JJ7A/pine-knob-music-theatre-events" },
  { id: "rocket",       name: "Rocket Mortgage FieldHouse",city: "Cleveland, OH",       type: "Arena",        lat: 41.4965, lon: -81.6883, scheduleUrl: "https://www.rocketmortgagefieldhouse.com/events" },
  { id: "progressive",  name: "Progressive Field",         city: "Cleveland, OH",       type: "Ballpark",     lat: 41.4962, lon: -81.6852, scheduleUrl: "https://www.mlb.com/guardians/schedule" },
  { id: "huntingtonbnk",name: "Huntington Bank Field",     city: "Cleveland, OH",       type: "Stadium",      lat: 41.5061, lon: -81.6995, scheduleUrl: "https://www.clevelandbrowns.com/stadium/" },
  { id: "nationwide",   name: "Nationwide Arena",          city: "Columbus, OH",        type: "Arena",        lat: 39.9695, lon: -83.0061, scheduleUrl: "https://www.nationwidearena.com/events" },
  { id: "gabp",         name: "Great American Ball Park",  city: "Cincinnati, OH",      type: "Ballpark",     lat: 39.0975, lon: -84.5076, scheduleUrl: "https://www.mlb.com/reds/schedule" },
  { id: "paycor",       name: "Paycor Stadium",            city: "Cincinnati, OH",      type: "Stadium",      lat: 39.0954, lon: -84.5160, scheduleUrl: "https://www.bengals.com/stadium/" },
  { id: "lucasoil",     name: "Lucas Oil Stadium",         city: "Indianapolis, IN",    type: "Stadium",      lat: 39.7601, lon: -86.1639, scheduleUrl: "https://www.lucasoilstadium.com/events" },
  { id: "kfcyum",       name: "KFC Yum! Center",           city: "Louisville, KY",      type: "Arena",        lat: 38.2530, lon: -85.7521, scheduleUrl: "https://www.kfcyumcenter.com/events" },
  { id: "buschstadium", name: "Busch Stadium",             city: "St. Louis, MO",       type: "Ballpark",     lat: 38.6226, lon: -90.1928, scheduleUrl: "https://www.mlb.com/cardinals/schedule" },
  { id: "enterprise",   name: "Enterprise Center",         city: "St. Louis, MO",       type: "Arena",        lat: 38.6266, lon: -90.2027, scheduleUrl: "https://www.enterprisecenter.com/events" },
  { id: "kauffman",     name: "Kauffman Stadium",          city: "Kansas City, MO",     type: "Ballpark",     lat: 39.0517, lon: -94.4803, scheduleUrl: "https://www.mlb.com/royals/schedule" },
  { id: "arrowhead",    name: "GEHA Field at Arrowhead",   city: "Kansas City, MO",     type: "Stadium",      lat: 39.0489, lon: -94.4839, scheduleUrl: "https://www.chiefs.com/stadium/" },

  // ── Canada ──────────────────────────────────────────
  { id: "scotiabank",   name: "Scotiabank Arena",          city: "Toronto, ON",         type: "Arena",        lat: 43.6435, lon: -79.3791, scheduleUrl: "https://www.scotiabankarena.com/events" },
  { id: "rogerscentre", name: "Rogers Centre",             city: "Toronto, ON",         type: "Stadium",      lat: 43.6414, lon: -79.3894, scheduleUrl: "https://www.mlb.com/bluejays/schedule" },
  { id: "bell",         name: "Bell Centre",               city: "Montreal, QC",        type: "Arena",        lat: 45.4965, lon: -73.5693, scheduleUrl: "https://www.centrebell.ca/en/events" },
  { id: "rogersarena",  name: "Rogers Arena",              city: "Vancouver, BC",       type: "Arena",        lat: 49.2778, lon: -123.1089, scheduleUrl: "https://rogersarena.com/event/" },
  { id: "rogersplace",  name: "Rogers Place",              city: "Edmonton, AB",        type: "Arena",        lat: 53.5469, lon: -113.4980, scheduleUrl: "https://www.rogersplace.com/events" },
  { id: "saddledome",   name: "Scotiabank Saddledome",     city: "Calgary, AB",         type: "Arena",        lat: 51.0376, lon: -114.0519, scheduleUrl: "https://www.scotiabanksaddledome.com/events" },
  { id: "ctc",          name: "Canadian Tire Centre",      city: "Ottawa, ON",          type: "Arena",        lat: 45.2969, lon: -75.9270, scheduleUrl: "https://canadiantirecentre.com/events/" },

  // ── UK / Europe ─────────────────────────────────────
  { id: "o2london",     name: "The O2",                    city: "London, UK",          type: "Arena",        lat: 51.5030, lon:   0.0032, scheduleUrl: "https://www.theo2.co.uk/events" },
  { id: "royalalbert",  name: "Royal Albert Hall",         city: "London, UK",          type: "Concert Hall", lat: 51.5009, lon:  -0.1773, scheduleUrl: "https://www.royalalberthall.com/tickets/" },
  { id: "wembley",      name: "Wembley Stadium",           city: "London, UK",          type: "Stadium",      lat: 51.5560, lon:  -0.2796, scheduleUrl: "https://www.wembleystadium.com/events" },
  { id: "accor",        name: "Accor Arena",               city: "Paris, France",       type: "Arena",        lat: 48.8385, lon:   2.3781, scheduleUrl: "https://www.accorarena.com/en/events" },
  { id: "uberberlin",   name: "Uber Arena",                city: "Berlin, Germany",     type: "Arena",        lat: 52.5063, lon:  13.4434, scheduleUrl: "https://www.uber-arena.de/en/events" },
  { id: "lanxess",      name: "Lanxess Arena",             city: "Cologne, Germany",    type: "Arena",        lat: 50.9384, lon:   6.9831, scheduleUrl: "https://www.lanxess-arena.de/en/" },
  { id: "wizink",       name: "WiZink Center",             city: "Madrid, Spain",       type: "Arena",        lat: 40.4232, lon:  -3.6712, scheduleUrl: "https://www.wizinkcenter.es/en" },
  { id: "palausant",    name: "Palau Sant Jordi",          city: "Barcelona, Spain",    type: "Arena",        lat: 41.3641, lon:   2.1532, scheduleUrl: "https://www.palausantjordi.cat/en/" },
  { id: "3arena",       name: "3Arena",                    city: "Dublin, Ireland",     type: "Arena",        lat: 53.3471, lon:  -6.2289, scheduleUrl: "https://3arena.ie/event-listing/" },

  // ── Asia / Pacific ──────────────────────────────────
  { id: "tokyodome",    name: "Tokyo Dome",                city: "Tokyo, Japan",        type: "Stadium",      lat: 35.7056, lon: 139.7521, scheduleUrl: "https://www.tokyo-dome.co.jp/en/dome/" },
  { id: "qudosbank",    name: "Qudos Bank Arena",          city: "Sydney, Australia",   type: "Arena",        lat: -33.8430, lon: 151.0625, scheduleUrl: "https://www.qudosbankarena.com.au/events" },
];

// Flatten the sports-y subset (Arenas, Stadiums, Ballparks) into venue-shaped
// objects so they can plug into the regular type-filter system. The website
// field carries the schedule URL so the existing 🌐 Site link opens it.
export const SPORT_ARENAS = EVENT_CENTERS
  .filter((ec) => ["Arena", "Stadium", "Ballpark"].includes(ec.type))
  .map((ec) => ({
    id: `arena_${ec.id}`,
    name: ec.name,
    type: "sporting_arena",
    lat: ec.lat,
    lon: ec.lon,
    address: ec.city,
    website: ec.scheduleUrl,
  }));

