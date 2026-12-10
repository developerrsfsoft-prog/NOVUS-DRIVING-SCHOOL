import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { env, PROJECT_ROOT } from '../config/env.js';
import { getDb } from './connection.js';
import { runMigrations } from './migrate.js';
import { buildLocationPageContent } from './locationContent.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function runSeed({ force = false } = {}) {
  await runMigrations();
  const db = await getDb();

  if (!force) {
    const counts = await db.get(
      `SELECT
        (SELECT COUNT(*) FROM admins) as a,
        (SELECT COUNT(*) FROM locations) as l,
        (SELECT COUNT(*) FROM services) as s,
        (SELECT COUNT(*) FROM reviews) as r,
        (SELECT COUNT(*) FROM faqs) as f,
        (SELECT COUNT(*) FROM seo_metadata) as seo`
    );
    if (
      counts &&
      Number(counts.a) > 0 &&
      Number(counts.l) >= 76 &&
      Number(counts.s) >= 6 &&
      Number(counts.r) >= 6 &&
      Number(counts.f) >= 10 &&
      Number(counts.seo) >= 8
    ) {
      return;
    }
  }

  // 1. Seed Default Admin (only if no admins exist)
  const adminCount = Number((await db.get('SELECT COUNT(*) as c FROM admins'))?.c || 0);
  if (adminCount === 0) {
    const hash = bcrypt.hashSync(env.adminPassword, 12);
    await db.run(
      'INSERT INTO admins (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)',
      env.adminName,
      env.adminEmail.toLowerCase(),
      hash,
      'super_admin'
    );
    console.log(`Seeded default admin: ${env.adminEmail}`);
  }

  // 2. Seed Website Settings (verified business profile data only)
  const defaultSettings = [
    ['business_name', 'Novus Driving School', 'general'],
    ['tagline', 'Calm, Modern Manual & Automatic Driving Tuition in Harrogate & Knaresborough', 'general'],
    ['address_line', 'Leeds Rd, Harrogate HG2 8AY, United Kingdom', 'contact'],
    ['plus_code', 'XFJ7+RM Harrogate, United Kingdom', 'contact'],
    ['latitude', '53.9820173', 'contact'],
    ['longitude', '-1.5358488', 'contact'],
    ['phone_display', '07706 900297', 'contact'],
    ['phone_international', '+44 7706 900297', 'contact'],
    ['whatsapp_number', '447706900297', 'contact'],
    ['email', 'jek91272@gmail.com', 'contact'],
    ['google_maps_url', 'https://www.google.com/maps/place/Novus+Driving+School/@53.9820204,-1.5384237,724m/', 'social'],
    ['facebook_url', 'https://www.facebook.com/p/NOVUS-Driving-School-61573702862025/', 'social'],
    ['google_rating', '5.0', 'trust'],
    ['google_review_count', '7', 'trust'],
    ['facebook_followers', '198', 'trust'],
    ['instructor_name', 'Johnny', 'general'],
    ['test_centre_name', 'Knaresborough Driving Test Centre', 'general'],
    ['test_centre_address', 'Ground Floor Unit 9, Grimbald Crag Court, St James Business Park, Knaresborough, HG5 8QB', 'general'],
    ['hours_monday', '9:30 AM – 6:30 PM', 'hours'],
    ['hours_tuesday', '9:30 AM – 6:30 PM', 'hours'],
    ['hours_wednesday', '9:30 AM – 6:30 PM', 'hours'],
    ['hours_thursday', '9:30 AM – 7:00 PM', 'hours'],
    ['hours_friday', '9:30 AM – 5:00 PM', 'hours'],
    ['hours_saturday', '9:00 AM – 12:30 PM', 'hours'],
    ['hours_sunday', 'Closed', 'hours'],
    ['brand_primary_color', '#020A2E', 'branding'],
    ['brand_accent_color', '#BB0F0D', 'branding'],
    ['logo_url', '/images/novus-logo.png', 'branding'],
    ['site_url', env.siteUrl, 'seo'],
    ['default_seo_title', 'Novus Driving School | Manual & Automatic Driving Lessons in Harrogate & Knaresborough', 'seo'],
    ['default_meta_description', '5.0★ Google-rated driving school on Leeds Rd, Harrogate (HG2 8AY). Manual Renault Captur & automatic Vauxhall Corsa tuition for beginners and refresher drivers across Harrogate, Knaresborough & nearby Yorkshire communities.', 'seo'],
    ['sitemap_enabled', 'true', 'seo'],
    ['maintenance_mode', 'false', 'system'],
    ['pricing_note', 'Contact us or submit a quick booking enquiry for current 1 hr, 1.5 hr, 2 hr, and block-booking lesson rates.', 'general'],
  ];

  for (const [k, v, cat] of defaultSettings) {
    await db.run(
      'INSERT OR IGNORE INTO website_settings (key, value, category) VALUES (?, ?, ?)',
      k,
      v,
      cat
    );
  }

  // 3. Seed Core Pages (Home, About, Driving Lessons Hub, Legal Pages)
  const pagesSeed = [
    {
      slug: 'home',
      title: 'Learn to Drive with Confidence in Harrogate & Knaresborough',
      subtitle: 'Qualified, patient manual and automatic driving lessons based on Leeds Road, Harrogate (HG2 8AY). Tailored for complete beginners, nervous learners, and refresher drivers.',
      hero_badge: '5.0★ Google Rated · Harrogate & Knaresborough',
      hero_image: '/images/hero-harrogate-driving.jpg',
      content_json: JSON.stringify({
        primaryCtaText: 'Book Driving Lessons',
        primaryCtaLink: '/book-lessons',
        secondaryCtaText: 'Call or WhatsApp 07706 900297',
        fleetHeading: 'Two Modern Dual-Control Tuition Vehicles',
        fleetSubheading: 'Choose manual gear control in our distinctive metallic orange Renault Captur or effortless automatic driving in our white Vauxhall Corsa.',
        testCentreHeading: 'Focused Preparation for Knaresborough Driving Test Centre',
        testCentreBody: 'Located minutes east along the A59 and Hookstone Chase, St James Business Park (HG5 8QB) tests everything from tight Halfpenny Lane mini-roundabouts to 60 mph A658 bypass junctions. We build calm, genuine competence on every type of local road.',
      }),
      body_html: '',
      seo_title: 'Novus Driving School | Driving Lessons Harrogate & Knaresborough (5.0★)',
      meta_description: 'Qualified manual & automatic driving lessons in Harrogate (HG2 8AY) and Knaresborough. Rated 5.0★ on Google. Learn in our Renault Captur manual or Vauxhall Corsa automatic.',
    },
    {
      slug: 'about',
      title: 'Patient, Modern Driving Instruction Rooted in Harrogate',
      subtitle: 'Based on Leeds Road, Harrogate (HG2 8AY), Novus Driving School helps learners build genuine, lifelong driving confidence — never rushed, never pressured.',
      hero_badge: 'About Novus Driving School',
      hero_image: '/images/about-harrogate-town.jpg',
      content_json: JSON.stringify({
        storyTitle: 'Why Learners Across Harrogate & Knaresborough Recommend Novus',
        storyParagraphs: [
          'Novus Driving School was built around a simple belief: learning to drive should feel calm, clear, and genuinely empowering. Operating from Leeds Road, Harrogate (HG2 8AY), we deliver structured tuition across Harrogate, Knaresborough, and surrounding North & West Yorkshire communities.',
          'Students consistently highlight Johnny’s patient, encouraging approach and clear post-lesson feedback — helping first-time learners, drivers returning after years away, and learners who previously struggled with driving anxiety pass safely and enjoy real independence on the road.',
          'Whether you want full manual licence flexibility in our metallic orange Renault Captur or smooth, clutch-free focus in our white Vauxhall Corsa automatic, every lesson is adapted to your pace and progress.',
        ],
        instructorBio: 'Praised across verified 5-star Google reviews for calm coaching, adaptive lesson planning, and clear debriefs after every session. Official DVSA ADI credentials and full instructor biography can be updated anytime in the Admin Dashboard.',
        pillars: [
          { title: 'Adaptive, Calm Coaching', desc: 'Lessons match how you learn best — steady progress with clear explanations and zero pressure.' },
          { title: 'Clear Feedback Every Lesson', desc: 'Honest, practical recaps at the end of every drive so you always know what you mastered and what comes next.' },
          { title: 'Modern Dual-Control Fleet', desc: 'Clean, well-maintained manual Renault Captur and automatic Vauxhall Corsa vehicles with dual controls.' },
          { title: 'Safe Driving for Life', desc: 'We prepare you not just to pass at Knaresborough Driving Test Centre, but to drive safely and independently every day.' },
        ],
      }),
      body_html: '',
      seo_title: 'About Novus Driving School | Harrogate HG2 8AY Manual & Automatic Tuition',
      meta_description: 'Meet Novus Driving School on Leeds Road, Harrogate (HG2 8AY). Rated 5.0★ on Google with modern manual Renault Captur & automatic Vauxhall Corsa tuition vehicles.',
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      subtitle: 'How Novus Driving School collects, stores, and protects your personal information under UK GDPR.',
      hero_badge: 'Legal & Data Protection',
      hero_image: '',
      content_json: '{}',
      body_html: `<h2>1. Who We Are</h2>
<p>Novus Driving School operates from Leeds Road, Harrogate HG2 8AY, United Kingdom. You can contact us regarding any privacy or data-protection enquiry by calling <strong>+44 7706 900297</strong> or via our Contact page.</p>
<h2>2. Information We Collect</h2>
<p>When you submit our Contact Enquiry or Driving Lesson Booking Request form, we collect only the details you voluntarily provide: your full name, telephone number, email address, pickup location or postcode, preferred lesson type/schedule, and message notes.</p>
<h2>3. How We Use Your Data</h2>
<ul>
  <li>To respond to your driving lesson enquiry or booking request and confirm instructor availability.</li>
  <li>To schedule and deliver requested driving instruction safely.</li>
  <li>To protect our website forms against automated spam and abuse (using minimal security logs and rate limiting).</li>
</ul>
<p>We never sell, rent, or trade your personal details to third-party marketers.</p>
<h2>4. Data Storage &amp; Retention</h2>
<p>Enquiry and booking records are stored securely in our protected database and retained only as long as reasonably required to manage enquiries, active tuition, or statutory record-keeping obligations.</p>
<h2>5. Your UK GDPR Rights</h2>
<p>Under UK data protection law you have the right to request access to, correction of, or deletion of personal information we hold about you. Contact us directly to exercise any of these rights.</p>`,
      seo_title: 'Privacy Policy | Novus Driving School Harrogate',
      meta_description: 'Read how Novus Driving School (Harrogate HG2 8AY) collects, uses, and protects learner enquiry data under UK GDPR.',
    },
    {
      slug: 'terms-and-conditions',
      title: 'Terms and Conditions',
      subtitle: 'Website usage terms and driving lesson booking enquiry guidelines for Novus Driving School.',
      hero_badge: 'Legal & Terms',
      hero_image: '',
      content_json: '{}',
      body_html: `<h2>1. Booking Enquiries vs. Confirmed Lessons</h2>
<p>Submitting a booking request through this website records your preferred lesson type, date, time, and pickup area. <strong>A lesson slot is not confirmed until your instructor confirms availability directly</strong> via telephone, SMS, WhatsApp, or email.</p>
<h2>2. Provisional Driving Licence &amp; Eyesight Requirements</h2>
<p>All learner drivers must hold a valid UK provisional (or full, for refresher tuition) driving licence and meet the statutory DVSA eyesight requirement (reading a standard UK number plate from 20 metres, with glasses or contact lenses if required) before driving on public roads.</p>
<h2>3. Lesson Pricing, Cancellations &amp; Rescheduling</h2>
<p>Current lesson rates, block-booking terms, and cancellation notice periods are confirmed directly with your instructor prior to starting tuition. Please give reasonable advance notice whenever you need to reschedule a confirmed lesson.</p>
<h2>4. Fitness to Drive</h2>
<p>For the safety of learners, instructors, and all road users, lessons cannot proceed if a pupil appears unfit to drive due to alcohol, medication, fatigue, or illness.</p>
<h2>5. Website Content &amp; Accuracy</h2>
<p>We strive to keep all local area guides, Knaresborough test centre guidance, and operating hours accurate and up to date. Contact Novus Driving School directly on <strong>+44 7706 900297</strong> to verify current availability.</p>`,
      seo_title: 'Terms and Conditions | Novus Driving School Harrogate',
      meta_description: 'Website and lesson enquiry terms and conditions for Novus Driving School in Harrogate and Knaresborough.',
    },
    {
      slug: 'cookie-policy',
      title: 'Cookie Policy',
      subtitle: 'How essential cookies keep Novus Driving School secure and fast.',
      hero_badge: 'Legal & Cookies',
      hero_image: '',
      content_json: '{}',
      body_html: `<h2>1. What Are Cookies?</h2>
<p>Cookies are small text files stored by your browser to enable core website functionality and security.</p>
<h2>2. Cookies Used on This Website</h2>
<ul>
  <li><strong>Strictly Necessary Session Cookies:</strong> Used exclusively for authenticated administrators accessing the protected Admin Dashboard (HTTP-only, SameSite-protected session token). Public visitors browsing lessons, locations, or submitting enquiry forms do not require tracking cookies.</li>
  <li><strong>Preference Storage:</strong> Local browser preferences (such as dismissing a cookie notice banner) may be saved locally so you are not prompted repeatedly.</li>
</ul>
<h2>3. Managing Cookies</h2>
<p>You can clear or block cookies at any time through your browser settings. Blocking strictly necessary cookies only affects administrator sign-in.</p>`,
      seo_title: 'Cookie Policy | Novus Driving School Harrogate',
      meta_description: 'Information about how Novus Driving School uses strictly necessary cookies and respects learner privacy.',
    },
  ];

  for (const p of pagesSeed) {
    await db.run(
      `INSERT OR IGNORE INTO pages (slug, title, subtitle, hero_badge, hero_image, content_json, body_html, seo_title, meta_description, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      p.slug, p.title, p.subtitle, p.hero_badge, p.hero_image, p.content_json, p.body_html, p.seo_title, p.meta_description
    );
  }

  // 4. Seed Driving Lesson Services (4 Confirmed Published + 2 Evidence-Backed Ready for Admin Control)
  const servicesSeed = [
    {
      slug: 'manual-driving-lessons',
      name: 'Manual Driving Lessons',
      short_title: 'Manual Lessons',
      category: 'Transmission',
      badge: 'Renault Captur · Manual',
      summary: 'Master clutch control, smooth gear changes, and full UK manual licence freedom in our modern metallic orange Renault Captur.',
      description: 'Passing your practical driving test in a manual car entitles you to drive both manual and automatic vehicles across the UK and abroad. At Novus Driving School, our manual lessons take place in a modern, dual-control metallic orange Renault Captur — offering an elevated seating position, crisp visibility around Harrogate’s busy junctions, and light, forgiving controls.',
      vehicle_info: 'Metallic Orange 5-door Renault Captur (Manual) with white roof, clear all-round visibility, and dual controls.',
      highlights: [
        'Full UK Category B manual licence eligibility (drive both manual & automatic cars)',
        'Calm, step-by-step clutch bite-point & hill-start mastery for Harrogate slopes',
        'Structured progress tracking with clear post-lesson verbal feedback',
        'Progressive routes from quiet residential loops to A59, A61 & Knaresborough roundabouts',
      ],
      curriculum: [
        { stage: 'Stage 1 — Cockpit & Clutch Control', detail: 'Controls, mirrors, moving off smoothly, stopping accurately, and mastering gear changes 1–3 on quiet HG1/HG2 streets.' },
        { stage: 'Stage 2 — Junctions & Roundabouts', detail: 'T-junctions, crossroads, Harrogate town-centre traffic lights, Empress Roundabout lane discipline, and meeting parked traffic.' },
        { stage: 'Stage 3 — Speed & Manoeuvres', detail: 'National speed limit country roads, dual carriageways (A658/A59), bay parking, parallel parking, and emergency stops.' },
        { stage: 'Stage 4 — Test Readiness', detail: 'Independent sat-nav driving, Knaresborough Driving Test Centre mock tests, and Show Me / Tell Me safety checks.' },
      ],
      faqs: [
        { question: 'What manual car will I learn to drive in?', answer: 'Manual lessons are delivered in our modern, dual-control metallic orange Renault Captur with white contrast roof.' },
        { question: 'Are manual lessons suitable if I have never driven before?', answer: 'Yes! We begin on quiet residential streets near Harrogate so you can learn clutch control calmly without heavy traffic pressure.' },
      ],
      price_note: 'Enquire for current 1 hr, 1.5 hr, 2 hr & block-booking manual rates',
      image_url: '/images/service-manual-yorkshire.jpg',
      image_alt: 'Metallic orange manual tuition crossover driving along a North Yorkshire country road',
      seo_title: 'Manual Driving Lessons Harrogate & Knaresborough | Novus Driving School',
      meta_description: 'Book patient manual driving lessons in Harrogate & Knaresborough with Novus Driving School. Learn in our modern dual-control Renault Captur. Rated 5.0★ on Google.',
      display_order: 1,
      is_featured: 1,
      is_published: 1,
    },
    {
      slug: 'automatic-driving-lessons',
      name: 'Automatic Driving Lessons',
      short_title: 'Automatic Lessons',
      category: 'Transmission',
      badge: 'Vauxhall Corsa · Automatic',
      summary: 'Focus 100% on road awareness, roundabouts, and confident decision-making in our smooth white Vauxhall Corsa automatic.',
      description: 'Automatic driving lessons remove gear-changing and clutch-control stress, letting you concentrate immediately on steering, road positioning, and anticipating hazards. With electric (EV) and hybrid vehicles rapidly becoming the UK standard, an automatic licence is a smart, future-ready choice — especially for busy town traffic, steep Harrogate hills, and learners looking to build confidence sooner.',
      vehicle_info: 'White 5-door Vauxhall Corsa (Automatic) with black roof & mirrors, responsive modern cabin, and dual controls.',
      highlights: [
        'Zero stalling and effortless hill starts on steep Harrogate & Knaresborough junctions',
        'Ideal for nervous learners, busy commuters, and future EV / hybrid drivers',
        'Proven student test passes at Knaresborough Driving Test Centre in our Corsa Automatic',
        'Calm, patient instruction focused on road planning and safe independent driving',
      ],
      curriculum: [
        { stage: 'Stage 1 — Smooth Control', detail: 'Understanding automatic drive modes, smooth braking/acceleration modulation, steering accuracy, and early road positioning.' },
        { stage: 'Stage 2 — Urban & Roundabout Flow', detail: 'Harrogate town traffic, pedestrian crossings, multi-lane roundabouts, and Knaresborough mini-roundabouts.' },
        { stage: 'Stage 3 — Rural & Higher Speeds', detail: '60 mph North Yorkshire country roads, safe overtaking awareness, A658 bypass junctions, and precision parking manoeuvres.' },
        { stage: 'Stage 4 — Knaresborough Test Mastery', detail: 'Full mock driving tests from St James Business Park approaches with honest, encouraging feedback.' },
      ],
      faqs: [
        { question: 'Can I drive electric cars on an automatic UK driving licence?', answer: 'Yes. Nearly all electric (EV) and hybrid vehicles sold in the UK are automatic and can be driven on a Category B automatic licence.' },
        { question: 'Do learners progress faster in automatic lessons?', answer: 'Many learners gain road confidence sooner because they can devote full attention to observation, road signs, and junctions from their very first lessons.' },
      ],
      price_note: 'Enquire for current automatic hourly & block-booking lesson rates',
      image_url: '/images/service-automatic-roundabout.jpg',
      image_alt: 'White Vauxhall Corsa style automatic hatchback navigating a sunny North Yorkshire roundabout',
      seo_title: 'Automatic Driving Lessons Harrogate & Knaresborough | Novus Driving School',
      meta_description: 'Stress-free automatic driving lessons in Harrogate & Knaresborough in our white Vauxhall Corsa automatic. 5.0★ Google-rated instruction. Enquire today.',
      display_order: 2,
      is_featured: 1,
      is_published: 1,
    },
    {
      slug: 'beginner-driving-lessons',
      name: 'Beginner Driving Lessons',
      short_title: 'Beginner Lessons',
      category: 'Learner Level',
      badge: 'New Learner Friendly',
      summary: 'Your friendly, structured introduction to driving — starting calmly on quiet Harrogate residential streets with zero pressure.',
      description: 'Everyone starts from day one, and your very first driving lessons set the tone for your entire journey. At Novus Driving School, complete beginners start in quiet, low-traffic residential neighbourhoods around Harrogate and Knaresborough so you can get comfortable with the controls, mirrors, and steering at a relaxed pace — available in both manual and automatic vehicles.',
      vehicle_info: 'Choose between Manual (Renault Captur) or Automatic (Vauxhall Corsa) dual-control vehicles.',
      highlights: [
        'Tailored specifically for brand-new provisional licence holders',
        'Calm nursery routes before introducing main roads or roundabouts',
        'Clear explanations and structured lesson goals without jargon',
        'Guidance on DVSA theory preparation alongside practical skill building',
      ],
      curriculum: [
        { stage: 'Lesson 1 — Getting Comfortable', detail: 'Seat & mirror setup, pedal feel, moving off smoothly, and gentle roadside stops in a quiet residential street.' },
        { stage: 'Building Core Habits', detail: 'MSPSL routine (Mirrors, Signal, Position, Speed, Look), left/right junctions, and reading road signs early.' },
        { stage: 'Growing Independence', detail: 'Gradually stepping onto town routes, roundabouts, and parking manoeuvres as your confidence develops.' },
        { stage: 'Practical Test Ready', detail: 'Combining all skills into smooth, safe, test-standard driving across Harrogate and Knaresborough.' },
      ],
      faqs: [
        { question: 'What do I need to bring to my very first driving lesson?', answer: 'Bring your valid UK provisional driving licence, comfortable flat-soled footwear, and glasses or contact lenses if you need them to read a number plate from 20 metres.' },
        { question: 'Will I have to drive on busy roads during my first lesson?', answer: 'Never before you are ready. We always begin on calm residential streets and progress only when you feel comfortable and in control.' },
      ],
      price_note: 'Enquire for beginner starter availability & lesson rates',
      image_url: '/images/service-beginner-lesson.jpg',
      image_alt: 'Friendly UK driving instructor guiding a beginner learner inside a right-hand-drive tuition car',
      seo_title: 'Beginner Driving Lessons Harrogate & Knaresborough | Novus Driving School',
      meta_description: 'Friendly, patient beginner driving lessons in Harrogate & Knaresborough. Manual or automatic cars, calm starter streets, and 5.0★ Google-rated instruction.',
      display_order: 3,
      is_featured: 1,
      is_published: 1,
    },
    {
      slug: 'refresher-driving-lessons',
      name: 'Refresher Driving Lessons',
      short_title: 'Refresher Lessons',
      category: 'Experienced Drivers',
      badge: 'Full Licence Holders',
      summary: 'Rebuild confidence behind the wheel after a break from driving, relocating to Yorkshire, or tackling roundabouts and faster roads.',
      description: 'Even experienced full-licence holders can lose confidence after years without regular driving, a stressful incident, moving to a new area, or switching between manual and automatic cars. Our tailored refresher lessons focus 100% on the specific situations you want to conquer — from busy Harrogate roundabouts and tight bay parking to country roads and dual carriageways.',
      vehicle_info: 'Available in our dual-control Manual Renault Captur or Automatic Vauxhall Corsa.',
      highlights: [
        '100% bespoke sessions built around your personal driving goals',
        'Ideal after a driving gap, relocating to North Yorkshire, or switching transmissions',
        'Calm practice on multi-lane roundabouts, A1(M)/A59 junctions, and tight car parks',
        'Zero judgement — supportive, practical coaching for full-licence holders',
      ],
      curriculum: [
        { stage: 'Confidence Assessment', detail: 'Short calm warm-up drive to understand your goals and identify the exact driving scenarios causing hesitation.' },
        { stage: 'Targeted Skill Practice', detail: 'Focused practice on your priority areas — e.g. multi-lane roundabouts, parallel/bay parking, hill starts, or rural night/winter visibility.' },
        { stage: 'Real-World Routes', detail: 'Practising your actual everyday journeys (commutes, school runs, Harrogate town centre, or A1(M)/A658 links).' },
        { stage: 'Independent Readiness', detail: 'Actionable feedback so you step back into your own car feeling relaxed and assured.' },
      ],
      faqs: [
        { question: 'How many refresher driving lessons will I need?', answer: 'Every returning driver is different — some feel confident after 2–3 focused sessions, while others prefer a short weekly block until everyday routes feel effortless.' },
        { question: 'Can I book automatic refresher lessons even if I hold a manual licence?', answer: 'Yes! Many drivers switching to a modern automatic or electric vehicle book automatic refresher sessions in our Vauxhall Corsa.' },
      ],
      price_note: 'Flexible single or multi-session refresher packages — enquire for rates',
      image_url: '/images/service-refresher-motorway.jpg',
      image_alt: 'Confident adult driver cruising smoothly on a sunny Yorkshire dual carriageway during a refresher lesson',
      seo_title: 'Refresher Driving Lessons Harrogate & Knaresborough | Novus Driving School',
      meta_description: 'Tailored refresher driving lessons in Harrogate & Knaresborough for full licence holders. Rebuild roundabout, parking & A-road confidence calmly with Novus.',
      display_order: 4,
      is_featured: 1,
      is_published: 1,
    },
    {
      slug: 'nervous-driver-lessons',
      name: 'Nervous Driver Lessons',
      short_title: 'Nervous Drivers',
      category: 'Specialist Support',
      badge: 'Calm & Patient Tuition',
      summary: 'Understanding, anxiety-free coaching tailored for nervous learners — backed by genuine 5-star Google reviews from anxious students who passed.',
      description: 'Feeling nervous about getting behind the wheel is completely normal — whether it is your first lesson or you have had years of doubt and stressful past experiences. As our verified Google reviews show, Johnny’s calm, patient, and adaptive teaching approach helps anxious learners move at a comfortable pace until driving feels natural, safe, and enjoyable.',
      vehicle_info: 'Choose either Manual (Renault Captur) or Automatic (Vauxhall Corsa — popular for reducing early overload).',
      highlights: [
        'Proven track record helping learners overcome years of driving anxiety',
        'Patient, calm communication — never rushed, never shouted at',
        'Option to learn in our smooth automatic Vauxhall Corsa to remove gear stress',
        'Clear bite-sized milestones so confidence grows naturally every lesson',
      ],
      curriculum: [
        { stage: 'Pressure-Free First Step', detail: 'Unrushed conversation before moving off, clear expectations, and calm practice on quiet residential roads.' },
        { stage: 'Confidence Building Blocks', detail: 'Breaking daunting situations (like roundabouts or hills) into simple, repeatable routines.' },
        { stage: 'Positive Debriefs', detail: 'Highlighting progress after every session so anxiety is replaced by clear competence.' },
        { stage: 'Calm Test Preparation', detail: 'Gradual mock-test familiarisation so test day at Knaresborough feels manageable and predictable.' },
      ],
      faqs: [
        { question: 'Should a nervous learner choose manual or automatic lessons?', answer: 'Both are great options! Many anxious learners find automatic lessons help them focus purely on the road without worrying about stalling, while others enjoy mastering manual with patient coaching.' },
        { question: 'What if I had a bad experience with a previous instructor?', answer: 'You are very welcome at Novus. We listen to what did not work before and rebuild your confidence steadily from your current comfort level.' },
      ],
      price_note: 'Enquire to discuss your comfort goals and availability',
      image_url: '/images/service-nervous-driver.jpg',
      image_alt: 'Calm, reassuring driving instructor explaining a junction to a relaxed learner driver in Harrogate',
      seo_title: 'Nervous Driver Lessons Harrogate & Knaresborough | Patient Instructor',
      meta_description: 'Overcome driving anxiety with patient, 5.0★ Google-rated nervous driver lessons in Harrogate & Knaresborough. Manual & automatic options at Novus Driving School.',
      display_order: 5,
      is_featured: 0,
      is_published: 1,
    },
    {
      slug: 'driving-test-preparation',
      name: 'Knaresborough Driving Test Preparation',
      short_title: 'Test Preparation',
      category: 'Test Readiness',
      badge: 'HG5 8QB Test Focus',
      summary: 'Focused mock driving tests, independent sat-nav driving, and local road mastery tailored for Knaresborough Driving Test Centre.',
      description: 'When your practical driving test is approaching, targeted preparation makes all the difference between test-day nerves and a composed first-time pass. Our test preparation sessions focus on real-world driving standards around Knaresborough Driving Test Centre (St James Business Park, HG5 8QB) — sharpening observation, independent driving, manoeuvres, and decision-making under realistic mock-test conditions.',
      vehicle_info: 'Conducted in our test-ready Manual Renault Captur or Automatic Vauxhall Corsa.',
      highlights: [
        'Familiarisation with St James Business Park exits and surrounding Knaresborough roads',
        'Practice on Halfpenny Lane mini-roundabouts, A658 bypass & A59 junctions',
        'Full DVSA-style mock tests with honest, constructive fault breakdowns',
        'Complete Show Me / Tell Me safety question & sat-nav independent driving practice',
      ],
      curriculum: [
        { stage: 'Readiness Assessment', detail: 'Structured evaluation against DVSA marking criteria to pinpoint any lingering serious or habitual faults.' },
        { stage: 'Local Hotspot Mastery', detail: 'Targeted runs covering multi-lane roundabouts, tricky Knaresborough junctions, and rural 60 mph-to-30 mph speed changes.' },
        { stage: 'Precision Manoeuvres', detail: 'Polishing reverse bay, forward bay, parallel park, and pull-up-on-right manoeuvres with consistent observation.' },
        { stage: 'Full Mock Tests', detail: 'Realistic 40-minute mock driving tests with debriefs so test day feels familiar and calm.' },
      ],
      faqs: [
        { question: 'Where is Knaresborough Driving Test Centre located?', answer: 'Knaresborough Driving Test Centre is at Ground Floor Unit 9, Grimbald Crag Court, St James Business Park, Knaresborough, HG5 8QB.' },
        { question: 'Do you publish fixed DVSA test routes?', answer: 'No — the DVSA does not publish official fixed routes, and examiners adapt routes dynamically. Instead, we train you to drive safely and independently across every type of road surrounding Knaresborough and Harrogate.' },
      ],
      price_note: 'Enquire for mock-test & test-preparation availability',
      image_url: '/images/service-test-prep-pass.jpg',
      image_alt: 'Happy UK learner driver celebrating a driving test pass beside a white automatic tuition car',
      seo_title: 'Knaresborough Driving Test Preparation & Mock Tests | Novus Driving School',
      meta_description: 'Prepare for Knaresborough Driving Test Centre (HG5 8QB) with realistic mock tests and local road coaching from 5.0★ rated Novus Driving School Harrogate.',
      display_order: 6,
      is_featured: 0,
      is_published: 1,
    },
  ];

  for (const s of servicesSeed) {
    await db.run(
      `INSERT OR IGNORE INTO services
        (slug, name, short_title, category, badge, summary, description, vehicle_info, highlights_json, curriculum_json, faqs_json, price_note, image_url, image_alt, seo_title, meta_description, display_order, is_featured, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      s.slug, s.name, s.short_title, s.category, s.badge, s.summary, s.description, s.vehicle_info,
      JSON.stringify(s.highlights), JSON.stringify(s.curriculum), JSON.stringify(s.faqs),
      s.price_note, s.image_url, s.image_alt, s.seo_title, s.meta_description,
      s.display_order, s.is_featured, s.is_published
    );
  }

  // 5. Seed Verified 20 km Locations & Unique Location Pages from verified JSON inventory
  const inventoryPath = path.join(PROJECT_ROOT, 'seo', '20km-location-inventory.json');
  if (fs.existsSync(inventoryPath)) {
    const inv = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
    const eligible = inv.locations.filter((l) => l.eligible);

    for (const loc of eligible) {
      const slug = loc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const isPublished = 1;

      await db.run(
        `INSERT OR IGNORE INTO locations
          (location_code, slug, name, location_type, county, postcode, latitude, longitude, distance_km, direction, tier, is_within_20km, main_keyword, supporting_keywords, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        loc.locationId, slug, loc.name, loc.type, loc.county, loc.postcode,
        loc.lat, loc.lng, loc.distKm, loc.direction, loc.tier,
        loc.mainKeyword, loc.supportingKeywords, isPublished
      );

      const savedLoc = await db.get('SELECT * FROM locations WHERE slug = ?', slug);
      if (savedLoc) {
        const hasPage = await db.get('SELECT id FROM location_pages WHERE location_id = ?', savedLoc.id);
        if (!hasPage) {
          const content = buildLocationPageContent(savedLoc);
          await db.run(
            `INSERT OR IGNORE INTO location_pages
              (location_id, h1_heading, seo_title, meta_description, intro_paragraph, local_driving_info, local_area_guide, landmarks_json, test_centre_notes, faqs_json, image_url, image_alt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            savedLoc.id, content.h1_heading, content.seo_title, content.meta_description,
            content.intro_paragraph, content.local_driving_info, content.local_area_guide,
            content.landmarks_json, content.test_centre_notes, content.faqs_json,
            content.image_url, content.image_alt
          );
        }
      }
    }
  }

  // 6. Seed ONLY Verified Real Customer Reviews (from Google Maps & Facebook — ZERO fabricated testimonials!)
  const reviewCount = Number((await db.get('SELECT COUNT(*) as c FROM reviews'))?.c || 0);
  if (reviewCount === 0 || force) {
    const verifiedReviews = [
      {
        author_name: 'Harry Young',
        source: 'Google Maps',
        rating: 5,
        review_text: 'Really patient and a great teacher. Johnny gave me clear feedback after each lesson and helped me feel more confident driving. I’d highly recommend him to anyone learning to drive!',
        owner_reply: 'Many thanks Harry, it’s been a pleasure getting to know you and teach you. Enjoy your independence on the roads.',
        review_date_label: 'Verified Google Review',
        service_tag: 'Learner Tuition',
        location_tag: 'Harrogate',
        display_order: 1,
      },
      {
        author_name: 'Neve Reah',
        source: 'Google Maps',
        rating: 5,
        review_text: 'The best driving instructor!! Passed first time theory & practical, very patient and a great teacher, highly recommend!',
        owner_reply: 'Many thanks Neve, it’s been a pleasure teaching you. Enjoy your independence and new car!',
        review_date_label: 'Verified Google Review',
        service_tag: 'First-Time Pass',
        location_tag: 'Harrogate & Knaresborough',
        display_order: 2,
      },
      {
        author_name: 'Richard Kirk',
        source: 'Google Maps',
        rating: 5,
        review_text: 'Can’t recommend enough, Johnny is an amazing teacher who is clearly passionate about teaching people to drive confidently and safely. From my first lesson to my last I felt at ease in the car.',
        owner_reply: 'Amazing! Thank you very much for your kind words Richard, it’s been a pleasure teaching you and enjoy the car buying experience.',
        review_date_label: 'Verified Google Review',
        service_tag: 'Learner Tuition',
        location_tag: 'Harrogate',
        display_order: 3,
      },
      {
        author_name: 'Jak Katterfield',
        source: 'Google Maps',
        rating: 5,
        review_text: 'After over 10 years of doubt, stress and anxiety, I had convinced myself I would never be able to drive. Johnny changed all of that. He is patient, encouraging and adapts lessons to your progress to make you a safe and good driver.',
        owner_reply: 'Many thanks Jak for your kind words. It’s been a pleasure teaching you and helping you achieve your test pass.',
        review_date_label: 'Verified Google Review',
        service_tag: 'Nervous Driver Support',
        location_tag: 'Harrogate',
        display_order: 4,
      },
      {
        author_name: 'Anika Patel',
        source: 'Google Maps',
        rating: 5,
        review_text: 'Absolutely brilliant and the reason I passed my test with such confidence!! Johnny has taught me the skills to be a safe, confident and efficient driver in a manual car — a couple of years ago I could barely get behind the wheel!',
        owner_reply: 'Many thanks Anika, it’s been a pleasure teaching you. Enjoy your independence!',
        review_date_label: 'Verified Google Review',
        service_tag: 'Manual Driving Lessons',
        location_tag: 'Harrogate',
        display_order: 5,
      },
      {
        author_name: 'Rashmi Divyanjalee',
        source: 'Facebook',
        rating: 5,
        review_text: 'Both my husband and I passed our driving tests with this driving school! We are so grateful for the excellent guidance, support, and encouragement throughout our lessons.',
        owner_reply: 'Many thanks Rashmi, it’s been a pleasure teaching you. You both can now enjoy driving together and go for days out and holidays.',
        review_date_label: 'Verified Facebook Recommendation',
        service_tag: 'Test Pass',
        location_tag: 'Harrogate & Knaresborough',
        display_order: 6,
      },
    ];

    for (const r of verifiedReviews) {
      await db.run(
        `INSERT INTO reviews (author_name, source, rating, review_text, owner_reply, review_date_label, service_tag, location_tag, is_verified, is_published, display_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)`,
        r.author_name, r.source, r.rating, r.review_text, r.owner_reply,
        r.review_date_label, r.service_tag, r.location_tag, r.display_order
      );
    }
  }

  // 7. Seed FAQs
  const faqCount = Number((await db.get('SELECT COUNT(*) as c FROM faqs'))?.c || 0);
  if (faqCount === 0) {
    const faqsSeed = [
      ['Getting Started', 'How do I book my first driving lesson with Novus Driving School?', 'Complete our quick online Booking Request form or call/WhatsApp +44 7706 900297. Let us know your pickup postcode, whether you prefer manual or automatic tuition, and your preferred days — your instructor will confirm availability directly.', 1, 1],
      ['Getting Started', 'What do I need before starting driving lessons?', 'You must hold a valid UK provisional driving licence, be able to read a standard UK number plate from 20 metres (wearing glasses/lenses if needed), and wear comfortable flat shoes for good pedal control.', 2, 1],
      ['Manual vs. Automatic', 'Do you offer both manual and automatic driving lessons?', 'Yes! Novus Driving School operates a modern metallic orange Renault Captur for manual driving lessons and a white Vauxhall Corsa for automatic driving lessons.', 3, 1],
      ['Manual vs. Automatic', 'Should I choose manual or automatic lessons?', 'Choose manual if you want the flexibility to drive both manual and automatic cars on a full UK licence. Choose automatic if you prefer smoother, stall-free progress on Harrogate’s hills and plan to drive automatic, hybrid, or electric vehicles.', 4, 1],
      ['Areas & Pickup', 'Which areas around Harrogate do you cover?', 'We are based on Leeds Road, Harrogate (HG2 8AY) and focus on Harrogate, Knaresborough, Starbeck, Bilton, Pannal, Killinghall, and surrounding communities within our 20 km radius including Wetherby, Ripon, Otley, Boston Spa, and Boroughbridge. Enter your postcode on our Areas We Cover page or enquire to confirm pickup.', 5, 1],
      ['Areas & Pickup', 'Do you offer door-to-door pickup?', 'Yes, within our active pickup zones around Harrogate and Knaresborough we aim to collect you from home, school, college, or work — exact pickup details are agreed directly with your instructor when booking.', 6, 0],
      ['Knaresborough Test', 'Which driving test centre will I take my practical test at?', 'Most Novus Driving School learners take their practical exam at Knaresborough Driving Test Centre (Ground Floor Unit 9, Grimbald Crag Court, St James Business Park, Knaresborough, HG5 8QB).', 7, 1],
      ['Knaresborough Test', 'Can you help if I am a nervous learner or returning driver?', 'Yes — our verified 5-star Google reviews highlight our calm, patient, and adaptive teaching style for nervous learners, as well as tailored refresher lessons for full-licence holders.', 8, 0],
      ['Pricing & Hours', 'What are your lesson operating hours?', 'Our published operating hours are Monday–Wednesday 9:30 AM – 6:30 PM, Thursday 9:30 AM – 7:00 PM, Friday 9:30 AM – 5:00 PM, and Saturday 9:00 AM – 12:30 PM (Sunday Closed).', 9, 0],
      ['Pricing & Hours', 'How do I check current lesson prices and block booking options?', 'Because lesson packages vary by duration (1 hr, 1.5 hr, or 2 hr) and transmission type, submit a quick quote request on our Booking page or WhatsApp 07706 900297 for our latest rates.', 10, 0],
    ];
    for (const [cat, q, a, ord, feat] of faqsSeed) {
      await db.run(
        'INSERT INTO faqs (category, question, answer, display_order, is_featured, is_published) VALUES (?, ?, ?, ?, ?, 1)',
        cat, q, a, ord, feat
      );
    }
  }

  // 8. Seed Uploaded Starter Media Library
  const mediaFiles = [
    ['novus-logo.png', 'Novus Driving School Official Logo.png', '/images/novus-logo.png', 'image/png', 'Novus Driving School Official Logo', 'branding'],
    ['hero-harrogate-driving.jpg', 'Harrogate Learner & Instructor Hero', '/images/hero-harrogate-driving.jpg', 'image/jpeg', 'Smiling UK learner driver and calm driving instructor on a sunny Harrogate street', 'hero'],
    ['about-harrogate-town.jpg', 'Harrogate Victorian Stone Street & Stray', '/images/about-harrogate-town.jpg', 'image/jpeg', 'Sunny morning street in Harrogate bordering Yorkshire sandstone townhouses and The Stray parkland', 'locations'],
    ['service-manual-yorkshire.jpg', 'Manual Tuition Crossover Yorkshire Road', '/images/service-manual-yorkshire.jpg', 'image/jpeg', 'Metallic orange manual crossover driving smoothly along a Yorkshire stone-walled country road', 'fleet'],
    ['service-automatic-roundabout.jpg', 'Automatic Hatchback Roundabout North Yorkshire', '/images/service-automatic-roundabout.jpg', 'image/jpeg', 'White and black-roof automatic hatchback navigating a sunny North Yorkshire town roundabout', 'fleet'],
    ['service-beginner-lesson.jpg', 'Beginner UK Right-Hand-Drive Cabin Lesson', '/images/service-beginner-lesson.jpg', 'image/jpeg', 'Friendly UK driving instructor guiding a beginner learner inside a right-hand-drive tuition car', 'services'],
    ['service-refresher-motorway.jpg', 'Refresher Driving Lesson Yorkshire Dual Carriageway', '/images/service-refresher-motorway.jpg', 'image/jpeg', 'Confident adult driver cruising smoothly on a sunny Yorkshire dual carriageway', 'services'],
    ['service-nervous-driver.jpg', 'Calm Nervous Driver Coaching Session', '/images/service-nervous-driver.jpg', 'image/jpeg', 'Patient driving instructor reassuring a relaxed adult learner inside a bright UK car', 'services'],
    ['service-test-prep-pass.jpg', 'Driving Test Pass Celebration Knaresborough', '/images/service-test-prep-pass.jpg', 'image/jpeg', 'Happy young British student celebrating passing their driving test beside a white hatchback', 'services'],
    ['location-knaresborough-viaduct.jpg', 'Knaresborough Viaduct & River Nidd', '/images/location-knaresborough-viaduct.jpg', 'image/jpeg', 'Scenic morning view of Knaresborough railway viaduct spanning the River Nidd in North Yorkshire', 'locations'],
    ['location-yorkshire-market-town.jpg', 'Historic Yorkshire Market Town & Stone Bridge', '/images/location-yorkshire-market-town.jpg', 'image/jpeg', 'Sunny North Yorkshire market town high street and stone river bridge', 'locations'],
  ];
  for (const [fname, orig, url, mime, alt, cat] of mediaFiles) {
    const full = path.join(env.uploadDir, fname);
    const size = fs.existsSync(full) ? fs.statSync(full).size : 0;
    await db.run(
      'INSERT OR IGNORE INTO media (filename, original_name, url, mime_type, size_bytes, alt_text, category) VALUES (?, ?, ?, ?, ?, ?, ?)',
      fname, orig, url, mime, size, alt, cat
    );
  }

  // 9. Seed Global SEO Metadata for static pages
  const seoSeed = [
    ['/', 'Novus Driving School | Driving Lessons Harrogate & Knaresborough (5.0★)', '5.0★ Google-rated driving school on Leeds Rd, Harrogate HG2 8AY. Manual Renault Captur & automatic Vauxhall Corsa driving lessons across Harrogate, Knaresborough & nearby Yorkshire towns.'],
    ['/about', 'About Novus Driving School | Leeds Rd, Harrogate HG2 8AY', 'Meet Novus Driving School in Harrogate. Patient manual & automatic tuition, modern dual-control vehicles, and verified 5.0★ Google reviews.'],
    ['/driving-lessons', 'Driving Lessons Harrogate & Knaresborough | Manual, Auto & Refresher', 'Explore manual, automatic, beginner, refresher, nervous driver, and Knaresborough test preparation lessons with Novus Driving School.'],
    ['/areas-we-cover', 'Areas We Cover (20 km Radius of Harrogate HG2) | Novus Driving School', 'Check if Novus Driving School covers your postcode across Harrogate, Knaresborough, Starbeck, Bilton, Wetherby, Ripon, Otley, and nearby Yorkshire villages.'],
    ['/reviews', 'Verified 5.0★ Driving School Reviews | Novus Driving School Harrogate', 'Read genuine 5-star Google Maps and Facebook reviews from Novus Driving School students who passed their driving tests in Harrogate and Knaresborough.'],
    ['/faqs', 'Driving Lesson FAQs Harrogate & Knaresborough | Novus Driving School', 'Answers to common questions about manual vs automatic lessons, provisional licences, Knaresborough Driving Test Centre, and booking with Novus.'],
    ['/contact', 'Contact Novus Driving School | Leeds Rd, Harrogate HG2 8AY | 07706 900297', 'Contact Novus Driving School on Leeds Rd, Harrogate HG2 8AY. Call or WhatsApp 07706 900297 or send an online enquiry Mon–Sat.'],
    ['/book-lessons', 'Book Driving Lessons or Get a Quote | Novus Driving School Harrogate', 'Request manual or automatic driving lessons in Harrogate & Knaresborough online. Fast instructor response and flexible Mon–Sat availability.'],
  ];
  for (const [routePath, title, desc] of seoSeed) {
    await db.run(
      'INSERT OR IGNORE INTO seo_metadata (route_path, seo_title, meta_description, canonical_url, og_title, og_description, og_image) VALUES (?, ?, ?, ?, ?, ?, ?)',
      routePath, title, desc, `${env.siteUrl}${routePath === '/' ? '' : routePath}`, title, desc, '/images/hero-harrogate-driving.jpg'
    );
  }

  console.log('SQLite seed complete — verified business settings, services, 20 km locations, reviews, FAQs & SEO metadata ready.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  await runSeed();
}
