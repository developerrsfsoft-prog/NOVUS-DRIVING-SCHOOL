import fs from 'node:fs';
import path from 'node:path';

// Verified business centre: Novus Driving School, Leeds Rd, Harrogate HG2 8AY
const CENTRE = {
  name: 'Novus Driving School',
  address: 'Leeds Rd, Harrogate HG2 8AY, United Kingdom',
  lat: 53.9820173,
  lng: -1.5358488,
  radiusKm: 20.0,
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371.0088; // Mean Earth radius in km (IUGG)
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function compassDirection(lat1, lon1, lat2, lon2) {
  const dist = haversineKm(lat1, lon1, lat2, lon2);
  if (dist < 0.8) return 'Centre';
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
  const brng = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(brng / 45) % 8];
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Comprehensive researched locations (verified WGS84 coordinates)
// tier: 'primary' (Core Harrogate/Knaresborough & major towns), 'secondary' (established suburbs/larger villages), 'review' (smaller rural villages or outer-ring West Yorkshire areas requiring client confirmation), 'audit_york' (examples from brief checked against 20 km radius)
const RAW_LOCATIONS = [
  // === HARROGATE URBAN AREA & NEIGHBOURHOODS (0 - 5 km) ===
  { name: 'Harrogate', type: 'Town', county: 'North Yorkshire', postcode: 'HG1 / HG2', lat: 53.9921, lng: -1.5418, tier: 'primary', notes: 'Business headquarters on Leeds Rd (HG2 8AY). Core service hub.' },
  { name: 'Oatlands', type: 'Suburb', county: 'North Yorkshire', postcode: 'HG2', lat: 53.9766, lng: -1.5265, tier: 'primary', notes: 'Immediate southern Harrogate neighbourhood adjacent to Leeds Rd & The Stray.' },
  { name: 'Hookstone', type: 'Suburb', county: 'North Yorkshire', postcode: 'HG2', lat: 53.9866, lng: -1.5150, tier: 'primary', notes: 'Eastern Harrogate residential area bordering Hookstone Chase (frequent test route).' },
  { name: 'Rossett', type: 'Suburb', county: 'North Yorkshire', postcode: 'HG2', lat: 53.9728, lng: -1.5540, tier: 'primary', notes: 'Residential suburb near Rossett School and Leeds Rd corridor.' },
  { name: 'Harlow Hill', type: 'Suburb', county: 'North Yorkshire', postcode: 'HG2', lat: 53.9804, lng: -1.5625, tier: 'primary', notes: 'Western Harrogate suburb near RHS Harlow Carr & Otley Rd.' },
  { name: 'Beckwithshaw', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 53.9817, lng: -1.5724, tier: 'secondary', notes: 'Village on the western fringe of Harrogate along Otley Rd.' },
  { name: 'Pannal', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 53.9582, lng: -1.5393, tier: 'primary', notes: 'Well-connected southern village on A61 Leeds Rd with railway station.' },
  { name: 'Jennyfield', type: 'Suburb', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0032, lng: -1.5666, tier: 'primary', notes: 'Large north-west Harrogate residential estate.' },
  { name: 'New Park', type: 'Suburb', county: 'North Yorkshire', postcode: 'HG1', lat: 54.0056, lng: -1.5476, tier: 'secondary', notes: 'Northern Harrogate neighbourhood on Ripon Rd (A61).' },
  { name: 'Starbeck', type: 'Suburb', county: 'North Yorkshire', postcode: 'HG1 / HG2', lat: 54.0040, lng: -1.5090, tier: 'primary', notes: 'Key suburb between Harrogate and Knaresborough along A59.' },
  { name: 'Bilton', type: 'Suburb', county: 'North Yorkshire', postcode: 'HG1', lat: 54.0103, lng: -1.5344, tier: 'primary', notes: 'Major northern Harrogate residential suburb near Nidderdale Greenway.' },
  { name: 'Follifoot', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 53.9644, lng: -1.5023, tier: 'secondary', notes: 'Village south-east of Harrogate near Rudding Park & A658.' },
  { name: 'Killinghall', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0228, lng: -1.5639, tier: 'primary', notes: 'Growing village north of Harrogate on the A61 Ripon Rd.' },

  // === KNARESBOROUGH & IMMEDIATE RING (5 - 10 km) ===
  { name: 'Knaresborough', type: 'Market Town', county: 'North Yorkshire', postcode: 'HG5', lat: 54.0091, lng: -1.4685, tier: 'primary', notes: 'Primary advertised area & home of Knaresborough Driving Test Centre (HG5 8QB).' },
  { name: 'Scotton', type: 'Village', county: 'North Yorkshire', postcode: 'HG5', lat: 54.0277, lng: -1.5041, tier: 'secondary', notes: 'Residential village between Bilton and Knaresborough.' },
  { name: 'Scriven', type: 'Village', county: 'North Yorkshire', postcode: 'HG5', lat: 54.0176, lng: -1.4647, tier: 'secondary', notes: 'Historic village immediately north of Knaresborough (common test route area).' },
  { name: 'Kirkby Overblow', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 53.9384, lng: -1.5066, tier: 'secondary', notes: 'Hilltop village south of Harrogate overlooking Wharfedale.' },
  { name: 'North Rigton', type: 'Village', county: 'North Yorkshire', postcode: 'LS17', lat: 53.9417, lng: -1.5725, tier: 'review', notes: 'Small rural village south-west of Pannal; review standalone page value.' },
  { name: 'Ripley', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0403, lng: -1.5672, tier: 'secondary', notes: 'Historic estate village at A61/A59 junction north of Harrogate.' },
  { name: 'Spofforth', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 53.9537, lng: -1.4477, tier: 'secondary', notes: 'Village on A661 between Harrogate and Wetherby.' },
  { name: 'Farnham', type: 'Village', county: 'North Yorkshire', postcode: 'HG5', lat: 54.0369, lng: -1.4675, tier: 'review', notes: 'Small village north of Knaresborough; consider grouping or reviewing.' },
  { name: 'Hampsthwaite', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0330, lng: -1.6110, tier: 'secondary', notes: 'Popular Nidderdale village west of Killinghall.' },
  { name: 'Weeton', type: 'Village', county: 'North Yorkshire', postcode: 'LS17', lat: 53.9178, lng: -1.5644, tier: 'secondary', notes: 'Village with railway station (Weeton/Huby) south of Harrogate.' },
  { name: 'Huby', type: 'Village', county: 'North Yorkshire', postcode: 'LS17', lat: 53.9231, lng: -1.5739, tier: 'secondary', notes: 'Residential village adjacent to Weeton station on Harrogate-Leeds line.' },
  { name: 'Sicklinghall', type: 'Village', county: 'North Yorkshire', postcode: 'LS22', lat: 53.9308, lng: -1.4503, tier: 'review', notes: 'Small village between Spofforth and Wetherby.' },
  { name: 'Goldsborough', type: 'Village', county: 'North Yorkshire', postcode: 'HG5', lat: 54.0004, lng: -1.4144, tier: 'secondary', notes: 'Village east of Knaresborough near A59.' },
  { name: 'Birstwith', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0320, lng: -1.6450, tier: 'secondary', notes: 'Nidderdale village west of Hampsthwaite.' },
  { name: 'Harewood', type: 'Village', county: 'West Yorkshire', postcode: 'LS17', lat: 53.9000, lng: -1.5115, tier: 'secondary', notes: 'Key A61/A659 village south of Harrogate.' },
  { name: 'Arthington', type: 'Village', county: 'West Yorkshire', postcode: 'LS21', lat: 53.9022, lng: -1.5847, tier: 'review', notes: 'Wharfedale village between Pool and Harewood.' },
  { name: 'Flaxby', type: 'Village', county: 'North Yorkshire', postcode: 'HG5', lat: 54.0067, lng: -1.3917, tier: 'review', notes: 'Small settlement near A1(M) Junction 47.' },
  { name: 'Markington', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0650, lng: -1.5710, tier: 'review', notes: 'Rural village between Ripley and Ripon.' },
  { name: 'Burnt Yates', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0564, lng: -1.6119, tier: 'review', notes: 'Rural village on B6165 north-west of Ripley.' },

  // === MID RING: WETHERBY, OTLEY, NIDDERDALE, WHARFEDALE (10 - 15 km) ===
  { name: 'Burton Leonard', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0692, lng: -1.5014, tier: 'secondary', notes: 'Well-established village between Knaresborough and Ripon.' },
  { name: 'Staveley', type: 'Village', county: 'North Yorkshire', postcode: 'HG5', lat: 54.0592, lng: -1.4431, tier: 'review', notes: 'Village north-east of Knaresborough towards Boroughbridge.' },
  { name: 'Arkendale', type: 'Village', county: 'North Yorkshire', postcode: 'HG5', lat: 54.0436, lng: -1.4092, tier: 'review', notes: 'Small village east of Knaresborough near A1(M).' },
  { name: 'Pool-in-Wharfedale', type: 'Village', county: 'West Yorkshire', postcode: 'LS21', lat: 53.9026, lng: -1.6305, tier: 'secondary', notes: 'Busy Wharfedale village on A658 Harrogate-Bradford route.' },
  { name: 'East Keswick', type: 'Village', county: 'West Yorkshire', postcode: 'LS17', lat: 53.8943, lng: -1.4522, tier: 'secondary', notes: 'Residential village south of Harewood & Collingham.' },
  { name: 'Linton', type: 'Village', county: 'West Yorkshire', postcode: 'LS22', lat: 53.9175, lng: -1.4036, tier: 'secondary', notes: 'Linton (near Wetherby) residential village on River Wharfe.' },
  { name: 'Collingham', type: 'Village', county: 'West Yorkshire', postcode: 'LS22', lat: 53.9081, lng: -1.4113, tier: 'secondary', notes: 'Large commuter village south-west of Wetherby on A58.' },
  { name: 'Wetherby', type: 'Market Town', county: 'West Yorkshire', postcode: 'LS22', lat: 53.9283, lng: -1.3861, tier: 'primary', notes: 'Major market town on A1(M) & A661 corridor; high learner search demand.' },
  { name: 'Bramhope', type: 'Village', county: 'West Yorkshire', postcode: 'LS16', lat: 53.8849, lng: -1.6164, tier: 'secondary', notes: 'Large village on A660 between Otley and north Leeds.' },
  { name: 'Darley', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0322, lng: -1.6936, tier: 'secondary', notes: 'Nidderdale village west of Birstwith.' },
  { name: 'Bardsey', type: 'Village', county: 'West Yorkshire', postcode: 'LS17', lat: 53.8849, lng: -1.4454, tier: 'secondary', notes: 'Village on A58 between Collingham and north Leeds.' },
  { name: 'Bishop Monkton', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0916, lng: -1.5003, tier: 'secondary', notes: 'Village between Harrogate and Ripon.' },
  { name: 'Dacre Banks', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0517, lng: -1.6817, tier: 'review', notes: 'Nidderdale village adjacent to Summerbridge.' },
  { name: 'Summerbridge', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0572, lng: -1.6931, tier: 'secondary', notes: 'Nidderdale village on B6165 towards Pateley Bridge.' },
  { name: 'Otley', type: 'Market Town', county: 'West Yorkshire', postcode: 'LS21', lat: 53.9056, lng: -1.6944, tier: 'primary', notes: 'Major Wharfedale market town; strong local driving lesson demand.' },
  { name: 'Cattal', type: 'Village', county: 'North Yorkshire', postcode: 'YO26', lat: 53.9869, lng: -1.3264, tier: 'review', notes: 'Village east of A1(M) on Harrogate-York railway line.' },
  { name: 'Scarcroft', type: 'Village', county: 'West Yorkshire', postcode: 'LS14', lat: 53.8633, lng: -1.4506, tier: 'review', notes: 'North Leeds border village; confirm coverage radius with client.' },
  { name: 'Boston Spa', type: 'Village / Town', county: 'West Yorkshire', postcode: 'LS23', lat: 53.9057, lng: -1.3563, tier: 'primary', notes: 'Large prosperous village/town south-east of Wetherby.' },
  { name: 'Whixley', type: 'Village', county: 'North Yorkshire', postcode: 'YO26', lat: 54.0150, lng: -1.3236, tier: 'secondary', notes: 'Historic village east of Knaresborough along A59 corridor.' },
  { name: 'Adel', type: 'Suburb', county: 'West Yorkshire', postcode: 'LS16', lat: 53.8559, lng: -1.5909, tier: 'review', notes: 'North Leeds suburb; confirm whether client covers LS16/LS17.' },
  { name: 'Alwoodley', type: 'Suburb', county: 'West Yorkshire', postcode: 'LS17', lat: 53.8517, lng: -1.5443, tier: 'review', notes: 'Large North Leeds suburb directly south along A61.' },
  { name: 'Shadwell', type: 'Village / Suburb', county: 'West Yorkshire', postcode: 'LS17', lat: 53.8544, lng: -1.4758, tier: 'review', notes: 'North-east Leeds village/suburb; confirm coverage with client.' },
  { name: 'Thorp Arch', type: 'Village', county: 'West Yorkshire', postcode: 'LS23', lat: 53.9083, lng: -1.3431, tier: 'review', notes: 'Village adjacent to Boston Spa & Thorp Arch Estate.' },
  { name: 'Clifford', type: 'Village', county: 'West Yorkshire', postcode: 'LS23', lat: 53.8936, lng: -1.3519, tier: 'review', notes: 'Village immediately south of Boston Spa.' },

  // === OUTER RING (15 - 20 km) ===
  { name: 'Cookridge', type: 'Suburb', county: 'West Yorkshire', postcode: 'LS16', lat: 53.8544, lng: -1.6187, tier: 'review', notes: 'North-west Leeds suburb; confirm coverage boundary.' },
  { name: 'Boroughbridge', type: 'Market Town', county: 'North Yorkshire', postcode: 'YO51', lat: 54.0942, lng: -1.3954, tier: 'primary', notes: 'Key North Yorkshire market town on A1(M) north-east of Knaresborough.' },
  { name: 'Walton', type: 'Village', county: 'West Yorkshire', postcode: 'LS23', lat: 53.9222, lng: -1.3186, tier: 'review', notes: 'Village east of Wetherby.' },
  { name: 'Green Hammerton', type: 'Village', county: 'North Yorkshire', postcode: 'YO26', lat: 54.0056, lng: -1.3008, tier: 'secondary', notes: 'Well-known village on A59 between Knaresborough and York.' },
  { name: 'Moortown', type: 'Suburb', county: 'West Yorkshire', postcode: 'LS17', lat: 53.8414, lng: -1.5397, tier: 'review', notes: 'North Leeds residential suburb; confirm coverage with client.' },
  { name: 'Yeadon', type: 'Town', county: 'West Yorkshire', postcode: 'LS19', lat: 53.8661, lng: -1.6850, tier: 'review', notes: 'West Yorkshire town near Leeds Bradford Airport; confirm client coverage.' },
  { name: 'Bramham', type: 'Village', county: 'West Yorkshire', postcode: 'LS23', lat: 53.8800, lng: -1.3516, tier: 'review', notes: 'Village south of Boston Spa near A1(M).' },
  { name: 'Kirk Hammerton', type: 'Village', county: 'North Yorkshire', postcode: 'YO26', lat: 53.9946, lng: -1.2903, tier: 'secondary', notes: 'Railway village on Harrogate-York line east of Green Hammerton.' },
  { name: 'Burley-in-Wharfedale', type: 'Village / Town', county: 'West Yorkshire', postcode: 'LS29', lat: 53.9102, lng: -1.7500, tier: 'review', notes: 'Large Wharfedale commuter village west of Otley.' },
  { name: 'Tockwith', type: 'Village', county: 'North Yorkshire', postcode: 'YO26', lat: 53.9722, lng: -1.2869, tier: 'secondary', notes: 'Village east of Wetherby/Cattal on edge of Vale of York.' },
  { name: 'Menston', type: 'Village', county: 'West Yorkshire', postcode: 'LS29', lat: 53.8897, lng: -1.7371, tier: 'review', notes: 'Wharfedale village between Otley and Guiseley.' },
  { name: 'Glasshouses', type: 'Village', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0753, lng: -1.7375, tier: 'review', notes: 'Nidderdale village just south-east of Pateley Bridge.' },
  { name: 'Guiseley', type: 'Town', county: 'West Yorkshire', postcode: 'LS20', lat: 53.8742, lng: -1.7129, tier: 'review', notes: 'Town in outer west Leeds; confirm coverage with client.' },
  { name: 'Roundhay', type: 'Suburb', county: 'West Yorkshire', postcode: 'LS8', lat: 53.8300, lng: -1.5160, tier: 'review', notes: 'North-east Leeds suburb at ~17 km; confirm coverage with client.' },
  { name: 'Ripon', type: 'City', county: 'North Yorkshire', postcode: 'HG4', lat: 54.1358, lng: -1.5283, tier: 'primary', notes: 'Cathedral city north of Harrogate on A61; strong North Yorkshire catchment.' },
  { name: 'Rawdon', type: 'Village', county: 'West Yorkshire', postcode: 'LS19', lat: 53.8508, lng: -1.6758, tier: 'review', notes: 'Outer Leeds village near Yeadon; confirm coverage with client.' },
  { name: 'Horsforth', type: 'Town / Suburb', county: 'West Yorkshire', postcode: 'LS18', lat: 53.8370, lng: -1.6430, tier: 'review', notes: 'Large north-west Leeds town; confirm coverage with client.' },
  { name: 'Pateley Bridge', type: 'Market Town', county: 'North Yorkshire', postcode: 'HG3', lat: 54.0862, lng: -1.7598, tier: 'secondary', notes: 'Principal Nidderdale market town in HG3 postcode district.' },
  { name: 'Dishforth', type: 'Village', county: 'North Yorkshire', postcode: 'YO7', lat: 54.1328, lng: -1.4067, tier: 'review', notes: 'Village north of Boroughbridge on A168.' },
  { name: 'Ilkley', type: 'Spa Town', county: 'West Yorkshire', postcode: 'LS29', lat: 53.9255, lng: -1.8228, tier: 'review', notes: 'Spa town at ~19.8 km straight-line; check boundary & client interest.' },

  // === AUDIT OF BRIEF EXAMPLES (YORK & TADCASTER - VERIFIED VIA HAVERSINE) ===
  { name: 'Tadcaster', type: 'Market Town', county: 'North Yorkshire', postcode: 'LS24', lat: 53.8832, lng: -1.2634, tier: 'audit_york', notes: 'Brief example: 20.93 km SE of Harrogate HG2 8AY (0.93 km outside strict 20 km radius).' },
  { name: 'Poppleton (Upper)', type: 'Village', county: 'North Yorkshire', postcode: 'YO26', lat: 53.9800, lng: -1.1530, tier: 'audit_york', notes: 'Brief example: ~25.1 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Acomb', type: 'Suburb', county: 'North Yorkshire', postcode: 'YO24', lat: 53.9539, lng: -1.1285, tier: 'audit_york', notes: 'Brief example: ~26.9 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Dringhouses', type: 'Suburb', county: 'North Yorkshire', postcode: 'YO24', lat: 53.9382, lng: -1.1115, tier: 'audit_york', notes: 'Brief example: ~28.2 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Clifton', type: 'Suburb', county: 'North Yorkshire', postcode: 'YO30', lat: 53.9721, lng: -1.0979, tier: 'audit_york', notes: 'Brief example: ~28.7 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Bishopthorpe', type: 'Village', county: 'North Yorkshire', postcode: 'YO23', lat: 53.9211, lng: -1.1003, tier: 'audit_york', notes: 'Brief example: ~29.3 km ESE of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'York', type: 'City', county: 'North Yorkshire', postcode: 'YO1', lat: 53.9600, lng: -1.0800, tier: 'audit_york', notes: 'Brief example: ~29.9 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Fulford', type: 'Suburb / Village', county: 'North Yorkshire', postcode: 'YO10', lat: 53.9397, lng: -1.0740, tier: 'audit_york', notes: 'Brief example: ~30.6 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Haxby', type: 'Town', county: 'North Yorkshire', postcode: 'YO32', lat: 54.0142, lng: -1.0712, tier: 'audit_york', notes: 'Brief example: ~30.6 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Heworth', type: 'Suburb', county: 'North Yorkshire', postcode: 'YO31', lat: 53.9699, lng: -1.0565, tier: 'audit_york', notes: 'Brief example: ~31.4 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Huntington', type: 'Suburb / Village', county: 'North Yorkshire', postcode: 'YO32', lat: 53.9988, lng: -1.0591, tier: 'audit_york', notes: 'Brief example: ~31.3 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Heslington', type: 'Village', county: 'North Yorkshire', postcode: 'YO10', lat: 53.9444, lng: -1.0466, tier: 'audit_york', notes: 'Brief example: ~32.3 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Osbaldwick', type: 'Village', county: 'North Yorkshire', postcode: 'YO10', lat: 53.9583, lng: -1.0333, tier: 'audit_york', notes: 'Brief example: ~33.0 km E of Harrogate HG2 8AY (outside 20 km radius).' },
  { name: 'Strensall', type: 'Village', county: 'North Yorkshire', postcode: 'YO32', lat: 54.0400, lng: -1.0350, tier: 'audit_york', notes: 'Brief example: ~33.4 km E of Harrogate HG2 8AY (outside 20 km radius).' },
];

const processed = RAW_LOCATIONS.map((loc) => {
  const distKm = Number(haversineKm(CENTRE.lat, CENTRE.lng, loc.lat, loc.lng).toFixed(2));
  const dir = compassDirection(CENTRE.lat, CENTRE.lng, loc.lat, loc.lng);
  const eligible = distKm <= CENTRE.radiusKm;
  const slug = slugify(loc.name);
  let pageStatus = 'Excluded (> 20 km)';
  if (eligible) {
    if (loc.tier === 'primary') pageStatus = 'Priority Launch Page (Tier 1)';
    else if (loc.tier === 'secondary') pageStatus = 'Phase 2 Approved Candidate (Tier 2)';
    else pageStatus = 'Client Review Required (Tier 3 - Outer/Rural)';
  }
  return {
    ...loc,
    distKm,
    direction: dir,
    eligible,
    mainKeyword: `Driving Lessons ${loc.name}`,
    supportingKeywords: [
      `Driving School in ${loc.name}`,
      `Driving Instructor ${loc.name}`,
      `Manual Driving Lessons ${loc.name}`,
      `Automatic Driving Lessons ${loc.name}`,
      `Learn to Drive in ${loc.name}`,
    ].join('; '),
    urlSlug: eligible ? `/areas-we-cover/${slug}/` : 'N/A (Outside 20 km)',
    pageStatus,
  };
}).sort((a, b) => a.distKm - b.distKm);

const withIds = processed.map((row, idx) => ({
  locationId: `LOC-${String(idx + 1).padStart(3, '0')}`,
  ...row,
}));

const eligibleRows = withIds.filter((r) => r.eligible);
const excludedRows = withIds.filter((r) => !r.eligible);

// Write CSV
function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const headers = [
  'Location ID',
  'Location Name',
  'Location Type',
  'County',
  'Postcode',
  'Latitude',
  'Longitude',
  'Straight-Line Distance (km)',
  'Direction',
  'Radius Eligibility (<=20km)',
  'Main SEO Keyword',
  'Supporting Keywords',
  'Recommended URL Slug',
  'Page Creation Status',
  'Verification Notes',
];

const csvLines = [
  headers.map(csvEscape).join(','),
  ...withIds.map((r) =>
    [
      r.locationId,
      r.name,
      r.type,
      r.county,
      r.postcode,
      r.lat,
      r.lng,
      r.distKm.toFixed(2),
      r.direction,
      r.eligible ? 'ELIGIBLE' : 'EXCLUDED',
      r.mainKeyword,
      r.supportingKeywords,
      r.urlSlug,
      r.pageStatus,
      r.notes,
    ]
      .map(csvEscape)
      .join(',')
  ),
];

const seoDir = path.resolve('E:/NOVUS DRIVING SCHOOL/seo');
fs.mkdirSync(seoDir, { recursive: true });
fs.writeFileSync(path.join(seoDir, '20km-location-inventory.csv'), csvLines.join('\n'), 'utf8');
fs.writeFileSync(
  path.join(seoDir, '20km-location-inventory.json'),
  JSON.stringify({ centre: CENTRE, summary: { totalAudited: withIds.length, eligibleCount: eligibleRows.length, excludedCount: excludedRows.length, tier1Count: eligibleRows.filter((r) => r.tier === 'primary').length, tier2Count: eligibleRows.filter((r) => r.tier === 'secondary').length, tier3Count: eligibleRows.filter((r) => r.tier === 'review').length }, locations: withIds }, null, 2),
  'utf8'
);

// Generate Keyword Research Matrix CSV
const kwHeaders = [
  'Page Group',
  'Target URL',
  'Primary Keyword',
  'Secondary Keywords',
  'Search Intent',
  'Local Angle / Content Differentiator',
  'Priority',
];

const kwRows = [
  ['Core', '/', 'Driving School Harrogate', 'Driving Lessons Harrogate; Driving Instructor Harrogate; Manual & Automatic Lessons Harrogate', 'Commercial / Local', 'Leeds Rd HG2 base, 5.0 Google rating, dual manual/auto fleet, Knaresborough test passes', 'Critical'],
  ['Core', '/driving-lessons/', 'Driving Lessons Harrogate & Knaresborough', 'Learn to Drive Harrogate; Beginner Driving Lessons Harrogate; DVSA Approved Lessons', 'Commercial', 'Structured syllabus comparing manual Renault Captur & automatic Vauxhall Corsa', 'Critical'],
  ['Service', '/driving-lessons/manual-driving-lessons/', 'Manual Driving Lessons Harrogate', 'Manual Driving Instructor Harrogate; Learn Manual Knaresborough; Renault Captur Tuition', 'Transactional', 'Metallic orange Renault Captur manual dual-control car, clutch control on Harrogate hills', 'High'],
  ['Service', '/driving-lessons/automatic-driving-lessons/', 'Automatic Driving Lessons Harrogate', 'Automatic Driving Instructor Harrogate; Auto Driving Lessons Knaresborough', 'Transactional', 'White/black Vauxhall Corsa automatic, stress-free town & roundabout tuition', 'High'],
  ['Service', '/driving-lessons/beginner-driving-lessons/', 'Beginner Driving Lessons Harrogate', 'First Driving Lessons Harrogate; New Learner Driver Knaresborough', 'Transactional', 'Quiet starter nursery routes around Oatlands, Hookstone & Starbeck before town traffic', 'High'],
  ['Service', '/driving-lessons/refresher-driving-lessons/', 'Refresher Driving Lessons Harrogate', 'Confidence Building Driving Lessons Harrogate; Returning Driver Tuition North Yorkshire', 'Transactional', 'Tailored sessions for licence holders returning to driving, A1(M)/A59 & parking confidence', 'High'],
  ['Service', '/driving-lessons/nervous-driver-lessons/', 'Nervous Driver Lessons Harrogate', 'Patient Driving Instructor Harrogate; Driving Anxiety Help North Yorkshire', 'Commercial / Trust', 'Anchored by real 5-star Google reviews praising Johnny\'s calm, adaptive teaching style (Client Confirm)', 'Medium-High'],
  ['Service', '/driving-lessons/driving-test-preparation/', 'Knaresborough Driving Test Preparation', 'Mock Driving Test Knaresborough; Driving Test Routes Knaresborough HG5 8QB', 'Transactional', 'Targeted prep for St James Business Park, Halfpenny Lane mini-roundabouts & A658 bypass (Client Confirm)', 'High'],
  ['Core', '/areas-we-cover/', 'Driving Lessons Near Me Harrogate', 'Driving School HG1 HG2 HG3 HG5; Areas Covered Novus Driving School', 'Local Navigation', 'Interactive 20 km coverage hub from Leeds Rd HG2 8AY with verified local community pages', 'High'],
  ...eligibleRows
    .filter((r) => r.tier === 'primary' || r.tier === 'secondary')
    .map((r) => [
      `Location (${r.tier === 'primary' ? 'Tier 1' : 'Tier 2'})`,
      r.urlSlug,
      r.mainKeyword,
      r.supportingKeywords,
      'Local Transactional',
      `${r.distKm.toFixed(1)} km ${r.direction} of Leeds Rd HG2 8AY (${r.postcode}); unique local roads & Knaresborough test centre route focus`,
      r.tier === 'primary' ? 'High' : 'Medium',
    ]),
];

const kwCsv = [kwHeaders.map(csvEscape).join(','), ...kwRows.map((row) => row.map(csvEscape).join(','))].join('\n');
fs.writeFileSync(path.join(seoDir, 'keyword-research-matrix.csv'), kwCsv, 'utf8');

console.log('=== 20 KM HAVERSINE AUDIT SUMMARY ===');
console.log(`Centre: ${CENTRE.lat}, ${CENTRE.lng} (${CENTRE.address})`);
console.log(`Total audited: ${withIds.length}`);
console.log(`ELIGIBLE (<= 20.0 km): ${eligibleRows.length}`);
console.log(`  - Tier 1 Priority Launch: ${eligibleRows.filter((r) => r.tier === 'primary').length}`);
console.log(`  - Tier 2 Approved Candidates: ${eligibleRows.filter((r) => r.tier === 'secondary').length}`);
console.log(`  - Tier 3 Client Review (Outer/Rural): ${eligibleRows.filter((r) => r.tier === 'review').length}`);
console.log(`EXCLUDED (> 20.0 km): ${excludedRows.length}`);
console.log('\n--- Eligible boundary check (16 - 20 km) ---');
eligibleRows.filter((r) => r.distKm >= 16).forEach((r) => console.log(`  ${r.name} (${r.postcode}): ${r.distKm} km ${r.direction}`));
console.log('\n--- Excluded brief examples (> 20 km) ---');
excludedRows.forEach((r) => console.log(`  ${r.name} (${r.postcode}): ${r.distKm} km ${r.direction} [EXCLUDED]`));
