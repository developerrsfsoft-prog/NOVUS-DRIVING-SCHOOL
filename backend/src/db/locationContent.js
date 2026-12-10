// Genuine, geographically verified local road & landmark profiles for Novus Driving School's 20 km catchment
// Anchor HQ: Leeds Rd, Harrogate HG2 8AY (53.9820173, -1.5358488)
// Local Test Centre: Knaresborough Driving Test Centre, Unit 9 Grimbald Crag Court, St James Business Park, HG5 8QB

export const CURATED_LOCATION_PROFILES = {
  harrogate: {
    landmarks: ['The Stray (200 acres of parkland)', 'Leeds Road (A61)', 'Empress Roundabout', 'Harrogate Station & Parliament Street', 'Valley Gardens & Cold Bath Road'],
    roads: 'Leeds Road (A61), Skipton Road (A59), Otley Road, Ripon Road, and busy multi-lane town approaches around Empress Roundabout and Prince of Wales Roundabout',
    nursery: 'quiet residential loops around Oatlands, Wheatlands, and side streets off Hookstone Drive before stepping onto A61 traffic',
    localCharacter: 'Harrogate is our home base — with Novus Driving School operating directly from Leeds Road (HG2 8AY). Learners here experience an ideal mix of wide tree-lined avenues bordering The Stray, busy shopping-street pedestrian crossings, steep hill starts near Cold Bath Road, and multi-lane roundabouts that prepare you thoroughly for independent driving.',
    testRelevance: 'Most Harrogate learners take their practical exam at Knaresborough Driving Test Centre (around 10–15 minutes east via the A59 or Hookstone Chase), meaning we incorporate genuine Knaresborough test approaches naturally during your regular lessons.',
    image: '/images/about-harrogate-town.jpg',
  },
  knaresborough: {
    landmarks: ['Knaresborough Driving Test Centre (St James Business Park, HG5 8QB)', 'Knaresborough Viaduct & River Nidd', 'Halfpenny Lane Mini-Roundabouts', 'Market Place & High Street', 'A658 Southern Bypass'],
    roads: 'Grimbald Crag Way, Halfpenny Lane, York Road (A59), Aspin Lane, Scriven Road, and the A658 dual-carriageway bypass',
    nursery: 'quiet cul-de-sacs off Aspin Lane and residential roads around Eastfield before tackling St James Business Park exits and Halfpenny Lane',
    localCharacter: 'Knaresborough is both one of our core teaching towns and the home of the local DVSA Driving Test Centre. Its historic hilltop town centre, tight stone-walled lanes, sequence of mini-roundabouts along Halfpenny Lane, and fast 60 mph bypass transitions make structured local coaching especially valuable.',
    testRelevance: 'Because Knaresborough Driving Test Centre sits right inside St James Business Park (HG5 8QB), Novus students practise exiting the estate, reading business-park lane markings, and handling the surrounding A59/A658 junctions until they feel second nature — reflected in our students’ first-time and zero-fault passes.',
    image: '/images/location-knaresborough-viaduct.jpg',
  },
  oatlands: {
    landmarks: ['Oatlands Stray & Cricket Ground', 'Leeds Road (A61) Corridor', 'St Mark’s Church', 'Hookstone Road Junction', 'Hornbeam Park Station'],
    roads: 'Leeds Road (A61), Hookstone Road, Oatlands Drive, and Wetherby Road junctions',
    nursery: 'calm tree-lined residential crescents off Oatlands Drive and Wheatlands Road right beside our Leeds Road base',
    localCharacter: 'Immediately adjacent to our Leeds Road HG2 8AY base, Oatlands gives beginners one of the smoothest learning environments in Harrogate. Wide residential streets make early steering, clutch control, and bay parking relaxed, while Hornbeam Park and A61 traffic lights sit minutes away for progression.',
    testRelevance: 'From Oatlands, Hookstone Chase leads directly towards Knaresborough Driving Test Centre, letting learners transition seamlessly from starter manoeuvres into real Knaresborough mock-test routes.',
    image: '/images/about-harrogate-town.jpg',
  },
  hookstone: {
    landmarks: ['Hookstone Chase', 'Hookstone Wood & Woodlands Corner', 'Wetherby Road (A661)', 'Empress Roundabout', 'Hornbeam Park Business Park'],
    roads: 'Hookstone Chase, Hookstone Drive, Wetherby Road (A661), and Forest Lane Head',
    nursery: 'residential avenues around Hookstone Park and Woodland Grove, ideal for early pull-up-on-the-right and parallel parking practice',
    localCharacter: 'Hookstone sits directly along the eastern corridor linking Harrogate and Knaresborough. Learners benefit from immediate access to Woodlands traffic lights, Wetherby Road dual-lane approaches, and Hookstone Chase itself — a road frequently encountered on local driving test routes.',
    testRelevance: 'Positioned just minutes west of Knaresborough Test Centre via Forest Lane Head and the A658, Hookstone learners maximise productive test-route practice in every 1.5- or 2-hour session.',
    image: '/images/location-knaresborough-viaduct.jpg',
  },
  rossett: {
    landmarks: ['Rossett Green & Rossett School', 'Pannal Ash Road', 'Leeds Road (A61) South', 'Ashville College Corridor', 'The Stray South Edge'],
    roads: 'Green Lane, Pannal Ash Road, Otley Road (B6162), and Leeds Road (A61)',
    nursery: 'structured residential streets around Rossett Drive and Leadhall Lane for calm first-lesson vehicle control',
    localCharacter: 'Popular with sixth-form students, college learners, and families in south-west Harrogate, Rossett combines gentle residential hills — brilliant for building manual hill-start confidence — with busy school-zone hazard awareness along Pannal Ash Road and Green Lane.',
    testRelevance: 'Lessons from Rossett link quickly onto Leeds Road and Hookstone Road to reach Knaresborough test approaches, while also practising rural national-speed-limit lanes towards Beckwithshaw and Pannal.',
    image: '/images/about-harrogate-town.jpg',
  },
  'harlow-hill': {
    landmarks: ['RHS Garden Harlow Carr', 'Harlow Moor Drive & Pinewoods', 'Otley Road (B6162)', 'Cold Bath Road Approach', 'Harlow Hill Tower'],
    roads: 'Otley Road, Crag Lane, Harlow Moor Drive, and Whinney Lane',
    nursery: 'quieter residential pockets near Harlow Terrace and Beckwith Road before progressing onto steeper slopes',
    localCharacter: 'Harlow Hill is famous across Harrogate for its gradients — making it an outstanding neighbourhood for mastering manual bite-point hill starts, controlled downhill braking, and smooth automatic creep control without rolling back.',
    testRelevance: 'From Harlow Hill we route across Harrogate town junctions and eastwards to Knaresborough Driving Test Centre, ensuring learners handle both hilly urban streets and busy multi-lane roundabouts confidently.',
    image: '/images/location-yorkshire-market-town.jpg',
  },
  pannal: {
    landmarks: ['Pannal Railway Station', 'A61 Leeds Road & Spacey Houses', 'Crimple Valley Viaduct', 'Burn Bridge Road', 'Pannal Golf Club'],
    roads: 'A61 Leeds Road, Burn Bridge Lane, Station Road, and the A658 Harrogate Southern Bypass at Buttersyke Bar Roundabout',
    nursery: 'quiet village lanes around Pannal Green and Crimple Meadows for relaxed initial moving-off and stopping',
    localCharacter: 'Just 2.7 km south of our Leeds Road base, Pannal blends peaceful village driving with instant access to major arterial roundabouts — including Buttersyke Bar Roundabout where the A61 meets the A658 bypass.',
    testRelevance: 'Taking lessons from Pannal gives immediate practice on the A658 corridor straight to Knaresborough Driving Test Centre, building confidence with 60 mph dual-lane roundabouts and clear mirror-signal routines.',
    image: '/images/location-yorkshire-market-town.jpg',
  },
  starbeck: {
    landmarks: ['Starbeck Railway Station & Level Crossing', 'High Street (A59)', 'Knaresborough Road', 'Forest Lane & Bilton Hall', 'Belmont Park'],
    roads: 'A59 Knaresborough Road, Starbeck High Street, Forest Lane, and Stonefall Avenue',
    nursery: 'residential avenues off Albert Road and Forest Avenue before tackling the Starbeck railway level crossing',
    localCharacter: 'Sitting directly between Harrogate and Knaresborough, Starbeck offers some of the most realistic everyday driving scenarios in North Yorkshire — including timed railway level-crossing discipline, parked-car meeting situations, and steady A59 commuter flows.',
    testRelevance: 'Starbeck is less than 10 minutes from Knaresborough Driving Test Centre, and A59 / Forest Lane corridors appear regularly on test routes — making local Starbeck tuition hugely efficient.',
    image: '/images/location-knaresborough-viaduct.jpg',
  },
  jennyfield: {
    landmarks: ['Jennyfield Drive', 'Killinghall Moor Country Park', 'Skipton Road (A59)', 'Ripon Road (A61)', 'Harrogate District Hospital Link'],
    roads: 'Jennyfield Drive, Grantley Drive, Skipton Road (A59), and Saltergate Drive',
    nursery: 'spacious residential loops throughout the Jennyfield estate with generous visibility for first-time learners',
    localCharacter: 'One of north-west Harrogate’s largest residential communities, Jennyfield is ideal for early lessons thanks to its clearly marked junctions, T-turns, and quiet side roads, progressing smoothly onto busy Skipton Road traffic and Ripon Road roundabouts.',
    testRelevance: 'From Jennyfield we guide learners via Bilton and Starbeck straight into Knaresborough’s test-route network, balancing quiet estate manoeuvres with urban and rural A-road speed management.',
    image: '/images/about-harrogate-town.jpg',
  },
  bilton: {
    landmarks: ['Nidderdale Greenway & Bilton Viaduct', 'Bilton Lane & Crab Lane', 'Woodfield Road', 'Old Bilton Village', 'Skipton Road (A59) Boundary'],
    roads: 'Bilton Lane, Knox Lane, Crab Lane, Woodfield Road, and Skipton Road (A59)',
    nursery: 'calm residential pockets near Hall Lane and Bachelor Gardens for stress-free beginner control',
    localCharacter: 'Covering both bustling residential Bilton and historic Old Bilton, learners here gain thorough experience handling parked vehicles along narrower terraced streets, tight residential bends, and busy peak-hour exits onto Skipton Road.',
    testRelevance: 'Bilton connects naturally across to Knaresborough via Bilton Lane and Starbeck, letting us practise test-standard forward/reverse bay parking, pedestrian awareness, and Knaresborough roundabouts.',
    image: '/images/location-knaresborough-viaduct.jpg',
  },
  killinghall: {
    landmarks: ['A61 Ripon Road', 'Killinghall Bridge (River Nidd)', 'Otley Road (B6161) Junction', 'Grainbeck Lane', 'Lund Lane'],
    roads: 'A61 Ripon Road, B6161 Otley Road, Crofters Green, and Moor Close',
    nursery: 'modern residential estates off Crofters Green and Manor Road before merging onto the A61',
    localCharacter: 'Just north of Harrogate where urban streets open into Nidderdale countryside, Killinghall teaches vital transitional driving skills: reading 30 mph-to-60 mph speed limit changes, safe overtaking clearances, and sharp bridge approaches over the River Nidd.',
    testRelevance: 'Lessons from Killinghall combine rural North Yorkshire bends with urban Harrogate and Knaresborough test routes, building well-rounded independent driving judgment.',
    image: '/images/location-yorkshire-market-town.jpg',
  },
  wetherby: {
    landmarks: ['Wetherby Market Place & Town Hall', 'River Wharfe Bridge', 'A1(M) Junction 45/46 Links', 'A661 Harrogate Road', 'Wetherby Racecourse'],
    roads: 'A661 Spofforth Hill, Deighton Road, Boston Road, York Road (B1224), and A1(M) slip-road approaches',
    nursery: 'calm residential estates around Hallfield Lane and Aire Road before navigating Wetherby’s one-way town centre',
    localCharacter: 'At 11.47 km south-east of our Harrogate base, Wetherby is a thriving market town with distinct driving challenges — including one-way town centre signage, tight stone bridge priorities over the River Wharfe, and fast dual-carriageway links along the A1(M) corridor.',
    testRelevance: 'Wetherby learners typically prepare for Knaresborough Driving Test Centre via the A661/A658 or Spofforth routes, building confident high-speed merging and rural hazard anticipation.',
    image: '/images/location-yorkshire-market-town.jpg',
  },
  otley: {
    landmarks: ['Otley Chevin Forest Park', 'Otley Market Place & Bridge Street', 'River Wharfe Stone Bridge', 'A660 Leeds Road', 'A658 Pool Road'],
    roads: 'A658 Bradford/Harrogate corridor, A660 Leeds Road, Farnley Lane, and hilly streets climbing towards Otley Chevin',
    nursery: 'quieter residential streets off Weston Lane and Newall before attempting town-centre junctions and Chevin inclines',
    localCharacter: 'Situated 13.40 km south-west in scenic Wharfedale, Otley offers fantastic real-world hill driving, busy market-town pedestrian zones, and A-road rural links across Pool-in-Wharfedale towards Harrogate.',
    testRelevance: 'Operating from our Harrogate base, we coach Otley learners on clutch and downhill control, tight stone-terrace meeting situations, and national-speed-limit planning ready for practical test standard.',
    image: '/images/location-yorkshire-market-town.jpg',
  },
  'boston-spa': {
    landmarks: ['Boston Spa High Street (A659)', 'River Wharfe Riverside', 'Clifford Moor Road', 'Thorp Arch Bridge', 'Wetherby Road'],
    roads: 'High Street (A659), Westwood Way, Church Street, and links north into Wetherby and the A1(M)',
    nursery: 'peaceful residential crescents off Grove Road and Primrose Lane for early beginner manoeuvres',
    localCharacter: 'Boston Spa’s bustling High Street features frequent parked cars, delivery vans, and pedestrian crossings, balanced by leafy residential roads and quick access to open country lanes across Wharfedale.',
    testRelevance: 'From Boston Spa we structure progressive 2-hour lessons that cover local High Street meeting-traffic judgment alongside Knaresborough roundabout and A658 bypass readiness.',
    image: '/images/location-knaresborough-viaduct.jpg',
  },
  boroughbridge: {
    landmarks: ['Boroughbridge High Street & Hall Square', 'Devil’s Arrows Standing Stones', 'River Ure Bridge', 'A1(M) Junction 48', 'Aldborough Roman Village'],
    roads: 'A168, B6265 York Road / Ripon Road, Horsefair, and A1(M) roundabout junctions',
    nursery: 'quiet residential streets around Springfield Drive and St Helena before stepping onto the B6265 and A168',
    localCharacter: 'Located 15.49 km north-east of Harrogate, Boroughbridge pairs historic narrow town streets with major trunk-road roundabouts near A1(M) Junction 48 — great training for both learners and refresher drivers seeking faster-road confidence.',
    testRelevance: 'Boroughbridge connects smoothly down the B6265/A59 into Knaresborough Driving Test Centre, giving ample open-road speed control and roundabout lane-selection practice.',
    image: '/images/location-yorkshire-market-town.jpg',
  },
  ripon: {
    landmarks: ['Ripon Cathedral & Market Square', 'Ripon Bypass (A61)', 'Studley Royal & Fountains Abbey Road', 'Clocktower Roundabout', 'Ripon Canal Basin'],
    roads: 'A61 Ripon Bypass, Harrogate Road, North Street, Kirkby Road, and Studley Road',
    nursery: 'calm residential estates off Lead Lane and Clotherholme Road before progressing to Ripon Market Square',
    localCharacter: 'North Yorkshire’s historic cathedral city sits 17.11 km north of our Harrogate HQ along the A61. Learners in Ripon experience everything from cobbled cathedral-quarter streets and busy market days to modern bypass roundabouts.',
    testRelevance: 'For Ripon learners within our 20 km catchment, structured lessons build confident A61 rural driving alongside full Knaresborough test-route and urban roundabout preparation (pickup confirmed upon enquiry).',
    image: '/images/location-knaresborough-viaduct.jpg',
  },
};

function getRegionContext(loc) {
  const { name, county, postcode, distance_km: dist, direction } = loc;
  const isHG = postcode.startsWith('HG');
  const isYO = postcode.startsWith('YO');
  const isLS22_23 = postcode === 'LS22' || postcode === 'LS23';
  const isWharfedale = ['LS21', 'LS29', 'LS19', 'LS20'].includes(postcode);
  const isNidderdale = ['Hampsthwaite', 'Birstwith', 'Darley', 'Summerbridge', 'Pateley Bridge', 'Dacre Banks', 'Glasshouses', 'Burnt Yates'].includes(name);

  if (isNidderdale) {
    return {
      corridor: 'B6165 Nidderdale corridor and A59/A61 approaches into Harrogate',
      character: `${name} sits in the scenic Nidd Valley (${dist.toFixed(1)} km ${direction} of our Leeds Road, Harrogate base), where winding dry-stone-walled country lanes, blind crests, and seasonal rural hazards make defensive positioning and smooth speed control essential skills from day one.`,
      landmarks: [`${name} Village Centre`, 'Nidd Valley Country Lanes (B6165)', 'Killinghall & Ripley A61 Link', 'Harrogate Town Approaches'],
      testNote: `From ${name}, lessons progress cleanly from calm rural stretches into Harrogate urban junctions and eastwards to Knaresborough Driving Test Centre (HG5 8QB).`,
      image: '/images/location-yorkshire-market-town.jpg',
    };
  }
  if (isYO) {
    return {
      corridor: 'A59 Harrogate–York corridor, A1(M) Junction 47, and connecting North Yorkshire rural lanes',
      character: `Positioned ${dist.toFixed(1)} km ${direction} of our Harrogate base (${postcode}), ${name} combines quiet North Yorkshire village streets with direct access to fast A59 commuter traffic and A1(M) slip-road junctions — ideal for developing crisp observation and safe gap selection.`,
      landmarks: [`${name} Village Streets`, 'A59 Knaresborough–York Link', 'A1(M) Junction 47 Corridor', 'Knaresborough Test Centre Approach'],
      testNote: `Learners in ${name} sit conveniently east of Knaresborough Driving Test Centre (HG5 8QB), allowing practical test-route training along York Road, Flaxby, and St James Business Park.`,
      image: '/images/location-yorkshire-market-town.jpg',
    };
  }
  if (isLS22_23) {
    return {
      corridor: 'A661 Wetherby–Harrogate route, A58, and Wharfe Valley village links',
      character: `Located ${dist.toFixed(1)} km ${direction} of Leeds Road, Harrogate in ${postcode}, ${name} provides a varied mix of peaceful residential lanes, busy commuter junctions around Wetherby, and 60 mph country transitions.`,
      landmarks: [`${name} Residential Area`, 'Wetherby & A661 Corridor', 'River Wharfe Crossing Approaches', 'A1(M) Roundabout Links'],
      testNote: `From ${name}, progressive driving lessons combine local village hazard perception with dual-carriageway roundabouts and Knaresborough Driving Test Centre preparation.`,
      image: '/images/location-knaresborough-viaduct.jpg',
    };
  }
  if (isWharfedale) {
    return {
      corridor: 'A658 Harrogate–Pool–Otley corridor and Wharfedale valley roads',
      character: `Set ${dist.toFixed(1)} km ${direction} of our Harrogate headquarters (${postcode}, ${county}), ${name} gives learner drivers valuable practice on undulating Wharfedale hills, village pinch-points, and faster A658/A660 commuter junctions.`,
      landmarks: [`${name} Local Streets`, 'A658 Harrogate–Wharfedale Route', 'Otley & Pool Roundabout Links', 'Local Rural Speed Transitions'],
      testNote: `All tuition operates transparently from our Leeds Road, Harrogate base, with ${name} pickup scheduling confirmed directly upon enquiry.`,
      image: '/images/location-yorkshire-market-town.jpg',
    };
  }
  if (isHG) {
    return {
      corridor: 'Harrogate & Knaresborough HG-postcode road network (A61, A59, A658 & A661)',
      character: `Located just ${dist.toFixed(1)} km ${direction} of our Leeds Road, Harrogate base (${postcode}), ${name} offers immediate access to calm residential starter streets as well as busy Harrogate and Knaresborough junctions.`,
      landmarks: [`${name} (${postcode})`, 'Harrogate–Knaresborough Road Links', 'A59 / A61 Junctions', 'Knaresborough Driving Test Centre (HG5 8QB)'],
      testNote: `Being right inside the core HG-postcode catchment means learners in ${name} enjoy frequent exposure to real Knaresborough Driving Test Centre roads and roundabouts.`,
      image: '/images/about-harrogate-town.jpg',
    };
  }
  return {
    corridor: `A61 Leeds–Harrogate corridor and connecting ${county} commuter routes`,
    character: `Situated ${dist.toFixed(1)} km ${direction} of our Leeds Road, Harrogate base (${postcode}), ${name} blends busy urban-fringe junctions and multi-lane roundabouts with open North Yorkshire routes towards Harewood and Harrogate.`,
    landmarks: [`${name} (${postcode})`, 'A61 Harrogate Road Corridor', 'Harewood & Wharfedale Links', 'Multi-Lane Commuter Junctions'],
    testNote: `Novus Driving School operates from Leeds Road, Harrogate (HG2 8AY); pickup availability in ${name} is confirmed directly when you submit a booking enquiry.`,
    image: '/images/location-knaresborough-viaduct.jpg',
  };
}

export function buildLocationPageContent(loc) {
  const curated = CURATED_LOCATION_PROFILES[loc.slug];
  const distStr = loc.distance_km.toFixed(2);

  if (curated) {
    return {
      h1_heading: `Driving Lessons in ${loc.name} (${loc.postcode})`,
      seo_title: `Driving Lessons ${loc.name} (${loc.postcode}) | Manual & Automatic | Novus Driving School`,
      meta_description: `Learn to drive in ${loc.name} (${loc.postcode}) with Novus Driving School. 5.0★ Google-rated manual & automatic driving lessons from our Leeds Rd, Harrogate base (${distStr} km). Book today.`,
      intro_paragraph: `Looking for calm, structured driving lessons in ${loc.name}? Operating from our established base on Leeds Road, Harrogate (HG2 8AY) — just ${distStr} km ${loc.direction === 'Centre' ? 'from central' : `from`} ${loc.name} — Novus Driving School provides patient manual and automatic tuition for complete beginners, test-ready learners, and refresher drivers.`,
      local_driving_info: `During lessons around ${loc.name}, we tailor every route to your confidence level — starting on ${curated.nursery}, then building smoothly onto ${curated.roads}. You can choose between our metallic orange Renault Captur (Manual) or sleek white Vauxhall Corsa (Automatic), both fitted with dual controls.`,
      local_area_guide: curated.localCharacter,
      landmarks_json: JSON.stringify(curated.landmarks),
      test_centre_notes: curated.testRelevance,
      faqs_json: JSON.stringify([
        {
          question: `Do you offer both manual and automatic driving lessons in ${loc.name}?`,
          answer: `Yes. Novus Driving School offers manual tuition in our Renault Captur and automatic tuition in our Vauxhall Corsa for learners across ${loc.name} (${loc.postcode}).`,
        },
        {
          question: `Where is Novus Driving School based relative to ${loc.name}?`,
          answer: `Our verified business base is Leeds Road, Harrogate HG2 8AY (${distStr} km straight-line from ${loc.name}). We do not operate fake local branch offices — exact door-to-door pickup arrangements in ${loc.name} are confirmed directly when booking.`,
        },
        {
          question: `Which driving test centre do ${loc.name} learners usually use?`,
          answer: `Most learners in the Harrogate and ${loc.name} area take their practical driving test at Knaresborough Driving Test Centre (St James Business Park, HG5 8QB), and we build local test-route familiarity throughout your training.`,
        },
        {
          question: `Are lessons in ${loc.name} suitable for nervous or returning drivers?`,
          answer: `Absolutely. Our 5.0-star Google reviews specifically highlight Johnny’s patient, adaptive coaching style — ideal for nervous first-time learners and full licence holders booking refresher lessons.`,
        },
      ]),
      image_url: `/images/locations/${loc.slug}.jpg`,
      image_alt: `${loc.name}, ${loc.county} (${loc.postcode}) — local driving lesson area served by Novus Driving School Harrogate`,
    };
  }

  const reg = getRegionContext(loc);
  return {
    h1_heading: `Driving Lessons in ${loc.name} (${loc.postcode})`,
    seo_title: `Driving Lessons in ${loc.name} | Local Driving School ${loc.postcode} | Novus Driving School`,
    meta_description: `Manual & automatic driving lessons for ${loc.name} (${loc.postcode}) within 20 km of Novus Driving School Harrogate (${distStr} km ${loc.direction}). Rated 5.0★ on Google. Enquire online.`,
    intro_paragraph: `Novus Driving School welcomes learners from ${loc.name} (${loc.postcode}, ${loc.county}) looking for patient, high-standard manual or automatic driving tuition. Located ${distStr} km ${loc.direction} of our Harrogate headquarters (Leeds Rd, HG2 8AY), ${loc.name} sits squarely inside our verified 20 km service radius.`,
    local_driving_info: `Lessons serving ${loc.name} focus on real-world ${loc.county} road mastery across the ${reg.corridor}. Whether you are stepping into the driver’s seat for the very first time or returning for refresher sessions, we adapt every lesson to your goals in either our manual Renault Captur or automatic Vauxhall Corsa.`,
    local_area_guide: reg.character,
    landmarks_json: JSON.stringify(reg.landmarks),
    test_centre_notes: reg.testNote,
    faqs_json: JSON.stringify([
      {
        question: `Does Novus Driving School cover ${loc.name} (${loc.postcode})?`,
        answer: `${loc.name} is verified at ${distStr} km (${loc.direction}) straight-line from our Leeds Road, Harrogate HG2 8AY base — within our 20 km catchment. Submit a quick booking request or message 07706 900297 to confirm exact pickup times for ${loc.name}.`,
      },
      {
        question: `Can I choose between manual and automatic lessons near ${loc.name}?`,
        answer: `Yes — Novus Driving School runs both a modern manual Renault Captur and an automatic Vauxhall Corsa, allowing ${loc.name} learners to pick the gearbox that suits them best.`,
      },
      {
        question: `How do I book my first lesson from ${loc.name}?`,
        answer: `Complete our online Booking Request form with your ${loc.postcode} postcode and preferred days, or call/WhatsApp +44 7706 900297 during operating hours (Monday–Saturday).`,
      },
    ]),
    image_url: `/images/locations/${loc.slug}.jpg`,
    image_alt: `${loc.name}, ${loc.county} (${loc.postcode}) — driving lessons area covered by Novus Driving School Harrogate`,
  };
}
