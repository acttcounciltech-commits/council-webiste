/* Seed content for the demo. Student names, phone numbers and emails are placeholders.
   Photos in assets/img/photos are from the college's public gallery (cec.ac.in).
   Edit this file to change the default content; the admin panel layers browser-saved edits on top. */
const P = "assets/img/photos/";
window.SEED = {
  site: {
    name: "Student Council",
    short: "CEC ACTT Council",
    institute: "Chaitanya Engineering College",
    tagline: "A student-led initiative fostering technological exploration, continuous learning, innovation and collaboration.",
    address: "Chaitanya Valley, Kommadi, Madhurawada, Visakhapatnam, Andhra Pradesh 530048",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Chaitanya+Engineering+College+Kommadi+Visakhapatnam",
    phone: "1800 889 9455",
    email: "studentcouncil@example.edu",
    collegeUrl: "https://cec.ac.in/",
    // Home page hero text. Leave heroSub empty to use the default line.
    heroTitle: "Explore Ideas. Embrace Technology. Advance Together",
    // Animation behind the Home headline: "wave" (lines with floating things) or "crowd" (students walking)
    heroStyle: "wave",
    // Loading screen on Home: "campus" (the college drawn in lines) or "stars" (specks build ACTT and fill with orange)
    loaderStyle: "campus",
    heroSub: "",
    // Site-wide announcement shown in a small banner on every page
    announcement: { on: false, text: "", link: "", label: "Read more" },
    noticeCategories: ["General", "Academic", "Technical", "Cultural", "Sports", "Hostel & Canteen", "NSS"],
    // Blog sections, in the order of the tabs on the Blog page
    blogCategories: ["Tech news", "AI & emerging tech", "Student articles", "Industry insights", "Event reports"],
    // Home page pop-up: on/off, how often a visitor sees it and the wait in seconds.
    // "load": every time the site is opened or refreshed; "session": once per visit; "day": once a day; "always": every time Home opens
    popup: { on: true, frequency: "load", delay: 0.3 },
    // Full-screen photos on the Home page, shown in this order
    heroSlides: [
      { src: P + "hero-1.jpg", caption: "Internal Hackathon for SIH 2026" },
      { src: P + "hero-5.jpg", caption: "Students at CEC" },
      { src: P + "hero-2.jpg", caption: "Engineer's Day 2026" },
      { src: P + "hero-3.jpg", caption: "SIH 2026 audience" },
      { src: P + "hero-4.jpg", caption: "Teacher's Day 2026" }
    ],
    socials: [
      { label: "College website", icon: "globe", url: "https://cec.ac.in/" },
      { label: "Instagram", icon: "instagram", url: "https://instagram.com/" },
      { label: "YouTube", icon: "youtube", url: "https://youtube.com/" },
      { label: "LinkedIn", icon: "linkedin", url: "https://linkedin.com/" }
    ]
  },

  about: [
    "The Student Council is the student body of Chaitanya Engineering College (CEC), Kommadi, Visakhapatnam. It brings students from every branch together for all-round growth: technical, cultural, social and sporting.",
    "CEC is approved by AICTE, accredited by NAAC and affiliated to JNTU-GV. Students across CSE, ECE, EEE, Mechanical, Civil, AI & ML, Data Science and MBA elect their representatives every year, and each council helps the secretaries run activities through the year.",
    "From Sports Day and Engineer's Day to Smart India Hackathon prep and NSS outreach, the Council organises events, shares stories and photos from campus, takes student feedback and works with the management to make campus life better."
  ],

  // About page: vision, mission and objectives
  mission: {
    vision: "A campus where every student, from any branch or year, has a say in how college life works and a fair chance to lead, build and perform.",
    mission: "We plan events students want to attend, carry student concerns to the management and follow them up, and open doors to internships, competitions and clubs.",
    objectives: [
      "Represent every branch and year through elected office bearers",
      "Run technical, cultural and sports events through the year",
      "Answer questions and complaints within three working days",
      "Share internships, hackathons and scholarships as they open",
      "Keep hostel, canteen and transport issues on the management's table",
      "Publish what we do, with photos and reports from every event"
    ]
  },

  councils: [
    { slug: "general", name: "General Council", head: "President", description: "The General Council is led by the President and includes the Vice President, General Secretary, Joint Secretary and department representatives. It coordinates the other councils, runs elections, handles student welfare and represents students to the management.",
      secretary: { name: "Sai Kiran", role: "President", phone: "+91 90000 00001", email: "president@example.edu" } },
    { slug: "scitech", name: "Technical Council", head: "Technical Secretary", description: "The Technical Council runs the coding, robotics, electronics, AI and design clubs. It organises hackathons (including the internal Smart India Hackathon round), workshops, project expos and Engineer's Day.",
      secretary: { name: "Harsha Vardhan", role: "Technical Secretary", phone: "+91 90000 00007", email: "technical@example.edu" } },
    { slug: "cultural", name: "Cultural Council", head: "Cultural Secretary", description: "The Cultural Council runs music, dance, drama, fine arts and literary activities. It organises Teacher's Day, festival celebrations and the annual college day.",
      secretary: { name: "Divya Sri", role: "Cultural Secretary", phone: "+91 90000 00017", email: "cultural@example.edu" } },
    { slug: "sports", name: "Sports Council", head: "Sports Secretary", description: "The Sports Council manages sports teams and facilities. It runs Sports Day and inter-department tournaments, and sends college teams to JNTU-GV inter-college meets.",
      secretary: { name: "Ravi Teja", role: "Sports Secretary", phone: "+91 90000 00008", email: "sports@example.edu" } },
    { slug: "media", name: "Media Council", head: "Media Secretary", description: "The Media Council covers every college event with photos, videos and posters, runs the student social media handles and publishes the newsletter.",
      secretary: { name: "Keerthana", role: "Media Secretary", phone: "+91 90000 00004", email: "media@example.edu" } },
    { slug: "mess", name: "Hostel & Canteen Council", head: "Hostel & Canteen Secretary", description: "The Hostel & Canteen Council works with the hostel wardens and the cafeteria on food quality, menus, hygiene and hostel facilities, and collects student feedback.",
      secretary: { name: "Manoj Kumar", role: "Hostel & Canteen Secretary", phone: "+91 90000 00014", email: "hostel@example.edu" } }
  ],

  bearers: {
    "2026-27": [
      { name: "Sai Kiran", role: "President", phone: "+91 90000 00001", email: "president@example.edu" },
      { name: "Lahari", role: "Vice President", phone: "+91 90000 00002", email: "vp@example.edu" },
      { name: "Pavan Kalyan", role: "General Secretary", phone: "+91 90000 00003", email: "gensec@example.edu" },
      { name: "Keerthana", role: "Media Secretary", phone: "+91 90000 00004", email: "media@example.edu" },
      { name: "Bhavya", role: "Joint Secretary", phone: "+91 90000 00005", email: "jointsec@example.edu" },
      { name: "Naveen", role: "Treasurer", phone: "+91 90000 00006", email: "treasurer@example.edu" },
      { name: "Harsha Vardhan", role: "Technical Secretary", phone: "+91 90000 00007", email: "technical@example.edu" },
      { name: "Ravi Teja", role: "Sports Secretary", phone: "+91 90000 00008", email: "sports@example.edu" },
      { name: "Sowmya", role: "CSE Representative", phone: "+91 90000 00009", email: "cse.rep@example.edu" },
      { name: "Vamsi Krishna", role: "ECE Representative", phone: "+91 90000 00010", email: "ece.rep@example.edu" },
      { name: "Anusha", role: "EEE Representative", phone: "+91 90000 00011", email: "eee.rep@example.edu" },
      { name: "Gopi Chand", role: "Mechanical Representative", phone: "+91 90000 00012", email: "mech.rep@example.edu" },
      { name: "Tejaswini", role: "Civil Representative", phone: "+91 90000 00013", email: "civil.rep@example.edu" },
      { name: "Manoj Kumar", role: "Hostel & Canteen Secretary", phone: "+91 90000 00014", email: "hostel@example.edu" },
      { name: "Yamini", role: "AI & ML Representative", phone: "+91 90000 00015", email: "aiml.rep@example.edu" },
      { name: "Rakesh", role: "MBA Representative", phone: "+91 90000 00016", email: "mba.rep@example.edu" },
      { name: "Divya Sri", role: "Cultural Secretary", phone: "+91 90000 00017", email: "cultural@example.edu" },
      { name: "Chaitanya", role: "NSS Coordinator", phone: "+91 90000 00018", email: "nss@example.edu" }
    ],
    "2025-26": [
      { name: "Venkatesh", role: "President" },
      { name: "Hema Latha", role: "Vice President" },
      { name: "Srikanth", role: "General Secretary" },
      { name: "Pooja", role: "Media Secretary" },
      { name: "Ajay", role: "Technical Secretary" },
      { name: "Swathi", role: "Cultural Secretary" },
      { name: "Dinesh", role: "Sports Secretary" },
      { name: "Mounika", role: "Hostel & Canteen Secretary" }
    ],
    "2024-25": [
      { name: "Prasad", role: "President" },
      { name: "Sravani", role: "General Secretary" },
      { name: "Kalyan", role: "Technical Secretary" },
      { name: "Bindu", role: "Cultural Secretary" },
      { name: "Suresh", role: "Sports Secretary" },
      { name: "Navya", role: "Media Secretary" }
    ]
  },

  faculty: [
    { name: "Dean, Student Affairs", role: "Faculty Advisor, Student Council", email: "dean.students@example.edu", phone: "+91 90000 10001" },
    { name: "Faculty Coordinator", role: "Technical Council", email: "fc.technical@example.edu" },
    { name: "Physical Director", role: "Sports Council", email: "pd@example.edu" },
    { name: "Faculty Coordinator", role: "Cultural Council", email: "fc.cultural@example.edu" }
  ],

  events: [
    // Past events (photos from the college gallery)
    { slug: "sports-day-2026", type: "Event", title: "Sports Day 2026", council: "sports", start: "2026-08-29", end: "2026-08-29", venue: "College Auditorium & Grounds", summary: "A day of track events, team games and prize distribution for the winners.", description: "Students from every branch competed in athletics, team games and indoor events. The day ended with prize distribution by faculty and guests.", image: P + "sports-day-1.jpg" },
    { slug: "teachers-day-2026", type: "Event", title: "Teacher's Day Celebrations", council: "cultural", start: "2026-09-05", end: "2026-09-05", venue: "College Auditorium", summary: "Students honoured their teachers with performances, speeches and felicitations.", description: "The Student Council and Cultural Council hosted the Teacher's Day celebrations with speeches, cultural performances and felicitation of faculty members.", image: P + "teachers-day-1.jpg" },
    { slug: "sih-2026-internal-hackathon", type: "Hackathon", title: "Internal Hackathon for SIH 2026", council: "scitech", start: "2026-09-09", end: "2026-09-11", venue: "College Auditorium", summary: "The internal selection round for Smart India Hackathon 2026: innovate, collaborate, impact.", description: "Student teams pitched solutions to Smart India Hackathon 2026 problem statements before a faculty jury. The top teams were nominated to represent CEC at SIH 2026.", image: P + "hackathon-3.jpg" },
    { slug: "engineers-day-2026", type: "Event", title: "Engineer's Day Celebration", council: "scitech", start: "2026-09-15", end: "2026-09-15", venue: "College Auditorium", summary: "Celebrating Sir M. Visvesvaraya's birth anniversary with a guest talk from industry.", description: "Engineer's Day was celebrated with a talk by the chief guest, a former Deputy General Manager of Rashtriya Ispat Nigam Limited (RINL), Visakhapatnam Steel Plant, along with student activities.", image: P + "engineers-day-3.jpg" },
    // Upcoming events (sample)
    { slug: "coding-marathon", type: "Hackathon", title: "24-Hour Coding Marathon", council: "scitech", start: "2026-12-05", end: "2026-12-06", venue: "CSE Block Labs", summary: "24 hours, teams of 3, real problems from local startups.", description: "Build something useful in 24 hours. Mentors from industry, food all night and prizes for the top three teams.", image: P + "computer-lab.jpg" },
    { slug: "git-github-workshop", type: "Workshop", title: "Git and GitHub, Hands-on", council: "scitech", start: "2026-12-09", end: "2026-12-09", venue: "CSE Block Lab 2", summary: "Two hours at the keyboard: commits, branches and your first pull request.", description: "Bring your laptop or use a lab system. We start from an empty folder and finish with a project on GitHub that you can show in interviews. No experience needed.", image: P + "computer-lab.jpg" },
    { slug: "nss-blood-donation", type: "Event", title: "NSS Blood Donation Camp", council: "general", start: "2026-12-12", end: "2026-12-12", venue: "Seminar Hall", summary: "Donate blood, save lives. Organised with a local blood bank.", description: "The NSS Unit is holding a blood donation camp with a local blood bank. Healthy students and staff aged 18+ can register at the venue.", image: P + "awareness-3.jpg" },
    { slug: "genai-masterclass", type: "Workshop", title: "Generative AI Masterclass", council: "scitech", start: "2027-01-08", end: "2027-01-08", venue: "Seminar Hall", summary: "How large language models work, and how to build a small app with one.", description: "A faculty member from the AI & ML department explains how today's AI models are trained and where they fail, then walks through building a small study helper. Open to every branch.", image: P + "guest-lecture.jpg" },
    { slug: "ideathon-2027", type: "Hackathon", title: "Campus Ideathon 2027", council: "general", start: "2027-02-04", end: "2027-02-04", venue: "College Auditorium", summary: "Pitch an idea that fixes something on campus. No code needed, just a clear plan.", description: "Teams of two to four pitch an idea for a real campus problem: transport, the canteen, the library, anything. The best ideas get a budget from the Student Council to try them out." },
    { slug: "sankranti-celebrations", type: "Event", title: "Sankranti Celebrations", council: "cultural", start: "2027-01-10", end: "2027-01-10", venue: "College Grounds", summary: "Rangoli, kite flying and traditional games before the Sankranti holidays.", description: "Celebrate Sankranti on campus with a rangoli competition, kite flying, traditional games and food stalls." },
    { slug: "inter-department-cricket", type: "Event", title: "Inter-Department Cricket League", council: "sports", start: "2027-01-20", end: "2027-01-27", venue: "College Ground", reg: "none", summary: "CSE vs ECE vs EEE vs MECH vs CIVIL vs MBA: who takes the trophy?", description: "A week-long T10 league between departments. Register your department team with the Sports Secretary." },
    { slug: "tech-expo", type: "Event", title: "Project Expo 2027", council: "scitech", start: "2027-02-18", end: "2027-02-19", venue: "College Auditorium", summary: "Final-year and mini projects from every branch on show.", description: "Students showcase their projects to faculty, industry guests and juniors. The best projects in each branch win awards." },
    { slug: "annual-day", type: "Event", title: "Annual Day 2027", council: "cultural", start: "2027-03-20", end: "2027-03-20", venue: "Open Grounds", summary: "Awards, performances and celebrations to close the year.", description: "The biggest evening of the year: academic and sports awards, cultural performances and a DJ night." }
  ],

  notices: [
    { id: "n1", title: "Student Council general body meeting on 3 December", category: "General", date: "2026-11-27", pinned: true, body: "All students are invited to the general body meeting at 3 PM in the Auditorium. Agenda: event calendar for the next semester and club budgets.", link: "" },
    { id: "n2", title: "Semester-end examination schedule", category: "Academic", date: "2026-11-25", pinned: true, body: "Check the college Exam Section page for the semester-end schedule. Report clashes to your department representative.", link: "https://cec.ac.in/exam-section" },
    { id: "n3", title: "Revised canteen menu from 1 December", category: "Hostel & Canteen", date: "2026-11-24", pinned: false, body: "The canteen menu has been revised based on the student survey. The new menu will be posted in the cafeteria.", link: "https://cec.ac.in/cafeteria" },
    { id: "n4", title: "Coding Marathon registrations close 2 December", category: "Technical", date: "2026-11-22", pinned: false, body: "Register your team of up to 3 members with the Coding Club. Open to all branches and years.", link: "" },
    { id: "n5", title: "NSS volunteers needed for blood donation camp", category: "NSS", date: "2026-11-20", pinned: false, body: "Volunteers can sign up with the NSS Coordinator by 8 December.", link: "" },
    { id: "n6", title: "Anti-ragging: helpline and committee details", category: "General", date: "2026-11-15", pinned: false, body: "Ragging is a punishable offence. The anti-ragging committee and helpline details are on the college website.", link: "https://cec.ac.in/anti-ragging" }
  ],

  guide: {
    links: [
      { title: "College Website", desc: "Official site of Chaitanya Engineering College", icon: "globe", url: "https://cec.ac.in/" },
      { title: "Academic Calendar", desc: "Semester dates and holidays", icon: "calendar", url: "https://cec.ac.in/academic-calender" },
      { title: "Exam Section", desc: "Exam schedules and results", icon: "file", url: "https://cec.ac.in/exam-section" },
      { title: "Central Library", desc: "Library timings and resources", icon: "book", url: "https://cec.ac.in/central-library" },
      { title: "Hostel", desc: "Hostel facilities and contacts", icon: "users", url: "https://cec.ac.in/hostel" },
      { title: "Cafeteria", desc: "Canteen information", icon: "utensils", url: "https://cec.ac.in/cafeteria" },
      { title: "Training & Placements", desc: "Placement cell and drives", icon: "users", url: "https://cec.ac.in/placements" },
      { title: "Grievance Cell", desc: "Raise a grievance with the college", icon: "shield", url: "https://cec.ac.in/grievance-cell" },
      { title: "Campus Map", desc: "Directions to CEC, Kommadi", icon: "map", url: "https://www.google.com/maps/search/?api=1&query=Chaitanya+Engineering+College+Kommadi+Visakhapatnam" }
    ],
    docs: [
      { title: "Fee Structure", desc: "Current fee structure (PDF)", url: "https://cec.ac.in/images/files/Fee-Structure.pdf" },
      { title: "Student Achievements", desc: "Recent student achievements (PDF)", url: "https://cec.ac.in/images/files/Student-Achievements-1.pdf" },
      { title: "Anti-Ragging", desc: "Committee, rules and helpline", url: "https://cec.ac.in/anti-ragging" },
      { title: "AICTE Scholarships", desc: "Scholarship and fellowship schemes", url: "https://cec.ac.in/aicte-scholarshipfellowship-schemes" }
    ]
  },

  // Pop-up announcements on the Home page. Shown between their start and end dates while active.
  popups: [
    { id: "a1", active: true, kicker: "Event", title: "24-Hour Coding Marathon: registrations close 2 December", message: "Teams of three, mentors from industry and food all night. Register your team with the Coding Club before Wednesday.", image: P + "computer-lab.jpg", button: "See the event", link: "event?slug=coding-marathon", start: "2026-11-25", end: "2026-12-04", duration: 6 },
    { id: "a2", active: true, kicker: "Important", title: "General body meeting on 3 December", message: "All students are invited to the Auditorium at 3 PM. We will plan next semester's events and budgets together.", image: "", button: "Read the notice", link: "notices", start: "2026-11-27", end: "2026-12-03", duration: 5 },
    { id: "a3", active: true, kicker: "Volunteer", title: "Give blood, save lives", message: "The NSS blood donation camp is on 12 December in the Seminar Hall. Volunteers can sign up with the NSS Coordinator.", image: P + "awareness-3.jpg", button: "Event details", link: "event?slug=nss-blood-donation", start: "2026-11-20", end: "2026-12-12", duration: 6 }
  ],

  // Blog: stories and photos from events. New posts are written in the admin panel.
  posts: [
    { slug: "start-with-ai-in-second-year", title: "Starting with AI in your second year", category: "AI & emerging tech", council: "scitech", date: "2026-11-21", author: "Technical Council",
      excerpt: "You do not need a fast laptop or a research paper to begin. A simple path that works alongside your regular semester.",
      body: "Most students wait for an AI elective before they start. You can begin much earlier, and you only need a browser.\n\nStart with Python and basic statistics, because almost everything in AI builds on them. Then pick one small problem you care about, such as sorting your notes or predicting bus delays, and solve it with a simple model before trying anything bigger.\n\nFree notebooks in the cloud are enough for your first projects. Keep a short log of what you tried and what failed. That log becomes your first portfolio, and it is what interviewers ask about.\n\nThe Generative AI Masterclass on 8 January is a good next step. Register on the Events page.",
      photos: [{ src: P + "computer-lab.jpg", caption: "Students in the computer lab" }] },
    { slug: "my-first-hackathon", title: "My first hackathon, from a team that did not win", category: "Student articles", council: "scitech", date: "2026-11-14", author: "Sowmya, CSE, 3rd year",
      excerpt: "We did not make the final list for SIH. Here is what three days in the auditorium still taught us.",
      body: "Our team picked a problem statement about water quality because it sounded simple. It was not. By the second evening we had a dashboard with no real data behind it.\n\nWhat helped most was the jury's questions. They did not care how the app looked. They wanted to know who would use it, and why they would trust the numbers.\n\nIf you are thinking about the Coding Marathon or next year's SIH round: choose a problem you can test on campus, split the work on day one, and practise your five-minute pitch out loud. We will be back.",
      photos: [{ src: P + "hackathon-5.jpg", caption: "Teams presenting to the jury" }, { src: P + "hackathon-3.jpg", caption: "Work in progress at the internal round" }] },
    { slug: "core-jobs-after-engineers-day", title: "Core jobs are not going anywhere", category: "Industry insights", council: "scitech", date: "2026-10-03", author: "Technical Council",
      excerpt: "What we took away from the Engineer's Day talk about careers in large plants and core industries.",
      body: "At Engineer's Day, our chief guest spoke about life inside a large steel plant. A few points stayed with the students who attended.\n\nFirst, core industries still hire, and they value people who understand the basics well: thermodynamics, materials, electrical machines, safety. Second, software skills now help in every branch, because plants run on data. Third, the first year at work is mostly listening and learning how things are really done.\n\nIf you are in Mechanical, EEE or Civil, ask the Training & Placements cell about plant visits and summer training. Links are in the Student's guide on the Community page.",
      photos: [{ src: P + "engineers-day-2.jpg", caption: "The Engineer's Day talk" }] },
    { slug: "free-tools-for-students", title: "Free tools every engineering student can use", category: "Tech news", council: "media", date: "2026-10-18", author: "Media Council",
      excerpt: "Code hosting, cloud notebooks and online courses that cost nothing with a student email.",
      body: "A lot of good software is free for students. A few we use in the council:\n\nGitHub's student offer gives you free tools for coding and hosting projects. Cloud notebooks let you run Python and small AI models in the browser. NPTEL runs free online courses from IIT and IISc faculty, with an optional paid certificate exam.\n\nWe keep the full list, with links, on the Opportunities page under External programmes. If you know a tool we missed, send it through the Community page.",
      photos: [{ src: P + "students.jpg", caption: "Students at CEC" }] },
    { slug: "sih-2026-internal-hackathon-in-photos", title: "Three days, one question: can we solve it?", category: "Event reports", council: "scitech", date: "2026-09-12", author: "Media Council", event: "sih-2026-internal-hackathon",
      excerpt: "Teams from every branch pitched their Smart India Hackathon 2026 ideas to a faculty jury. Here is how the internal round went.",
      body: "The internal round for Smart India Hackathon 2026 ran for three days in the College Auditorium. Student teams picked problem statements from the official SIH list, built a first version of their idea and pitched it to a jury of faculty members.\n\nThe first day was for forming teams and choosing problems. By the second day the auditorium had turned into a workshop, with laptops, whiteboards and a lot of tea. The final day was for pitches: five minutes per team, then questions from the jury.\n\nThe teams selected in this round will represent CEC in the national stage of SIH 2026. Thank you to every team that took part, and to the faculty mentors who stayed late to help.",
      photos: [{ src: P + "hackathon-1.jpg", caption: "Opening session of the internal round" }, { src: P + "hackathon-3.jpg", caption: "Teams at work in the auditorium" }, { src: P + "hackathon-5.jpg", caption: "A team presenting to the jury" }, { src: P + "hackathon-4.jpg", caption: "The audience during the pitches" }, { src: P + "hackathon-2.jpg", caption: "Opening of SIH 2026 at CEC" }, { src: P + "sih-2026-poster.jpg", caption: "The SIH 2026 poster" }] },
    { slug: "engineers-day-2026", title: "Engineer's Day: a talk from the steel plant", category: "Event reports", council: "scitech", date: "2026-09-16", author: "Media Council", event: "engineers-day-2026",
      excerpt: "We marked Sir M. Visvesvaraya's birth anniversary with a talk from a former Deputy General Manager of Rashtriya Ispat Nigam Limited.",
      body: "Engineer's Day is held every year on 15 September, the birth anniversary of Sir M. Visvesvaraya. This year the Technical Council invited a former Deputy General Manager of Rashtriya Ispat Nigam Limited (RINL) to speak to students.\n\nThe talk covered how a large plant runs day to day, what young engineers get wrong in their first year at work, and why the basics taught in class still matter. Students stayed back afterwards with questions about internships and careers in core industries.",
      photos: [{ src: P + "engineers-day-1.jpg", caption: "Engineer's Day 2026 in the College Auditorium" }, { src: P + "engineers-day-2.jpg", caption: "The chief guest's talk" }, { src: P + "engineers-day-3.jpg", caption: "Students and faculty at the event" }, { src: P + "engineers-day-4.jpg", caption: "Felicitation of the chief guest" }] },
    { slug: "teachers-day-2026", title: "Teacher's Day, said with songs and speeches", category: "Event reports", council: "cultural", date: "2026-09-06", author: "Cultural Council", event: "teachers-day-2026",
      excerpt: "Students thanked the people who teach them with performances, speeches and a felicitation for every department.",
      body: "On 5 September the Student Council and the Cultural Council hosted Teacher's Day in the College Auditorium. Students from each department planned a short performance, and the evening closed with a felicitation for faculty members.\n\nA big thank you to the volunteers who handled the stage, sound and decoration, and to every teacher who joined us.",
      photos: [{ src: P + "teachers-day-1.jpg", caption: "Teacher's Day celebrations" }, { src: P + "teachers-day-2.jpg", caption: "Performances on stage" }, { src: P + "teachers-day-3.jpg", caption: "The audience" }, { src: P + "teachers-day-4.jpg", caption: "Felicitation of faculty" }, { src: P + "felicitation.jpg", caption: "Felicitation ceremony" }] },
    { slug: "sports-day-2026", title: "Sports Day 2026: the day in photos", category: "Event reports", council: "sports", date: "2026-08-31", author: "Sports Council", event: "sports-day-2026",
      excerpt: "Track events, team games and a prize distribution to close the day. The best moments from the grounds.",
      body: "Students from every branch took part in Sports Day 2026: athletics in the morning, team games through the afternoon and indoor events in between. The day ended with prize distribution by faculty and guests.\n\nThe inter-department cricket league is next. Register your department team with the Sports Secretary.",
      photos: [{ src: P + "sports-day-1.jpg", caption: "Sports Day 2026" }, { src: P + "sports-day-2.jpg", caption: "Prize distribution" }, { src: P + "sports-day-3.jpg", caption: "Guests at Sports Day" }] },
    { slug: "awareness-campaign-2026", title: "Out on campus for the awareness drive", category: "Event reports", council: "general", date: "2026-08-20", author: "Student Council",
      excerpt: "Volunteers ran sessions on road safety, health and digital safety for students and staff.",
      body: "Student Council volunteers ran an awareness drive across campus this month, with short sessions on road safety, health and staying safe online. Thank you to everyone who stopped to listen and ask questions.\n\nIf your class would like a session, write to the Student Council through the feedback page.",
      photos: [{ src: P + "awareness-1.jpg", caption: "Awareness session" }, { src: P + "awareness-2.jpg", caption: "Awareness campaign 2026" }, { src: P + "awareness-3.jpg", caption: "Campus awareness drive" }, { src: P + "guest-lecture.jpg", caption: "Guest lecture" }] }
  ],

  fests: [
    { name: "Sports Day", council: "sports", desc: "Track, field and team games for every branch.", image: P + "sports-day-3.jpg", link: "event?slug=sports-day-2026" },
    { name: "Engineer's Day", council: "scitech", desc: "Honouring Sir M. Visvesvaraya with industry talks.", image: P + "engineers-day-1.jpg", link: "event?slug=engineers-day-2026" },
    { name: "SIH Internal Hackathon", council: "scitech", desc: "Our selection round for Smart India Hackathon.", image: P + "hackathon-1.jpg", link: "event?slug=sih-2026-internal-hackathon" },
    { name: "Teacher's Day", council: "cultural", desc: "Students celebrate the people who teach them.", image: P + "teachers-day-4.jpg", link: "event?slug=teachers-day-2026" }
  ],

  gallery: [
    { caption: "Students at CEC", council: "general", src: P + "students.jpg" },
    { caption: "SIH 2026 internal hackathon", council: "scitech", src: P + "hackathon-3.jpg" },
    { caption: "Sports Day 2026 prize distribution", council: "sports", src: P + "sports-day-2.jpg" },
    { caption: "Engineer's Day 2026", council: "scitech", src: P + "engineers-day-3.jpg" },
    { caption: "Teacher's Day celebrations", council: "cultural", src: P + "teachers-day-1.jpg" },
    { caption: "Computer lab", council: "scitech", src: P + "computer-lab.jpg" },
    { caption: "Awareness campaign 2026", council: "general", src: P + "awareness-2.jpg" },
    { caption: "Hackathon team presentation", council: "scitech", src: P + "hackathon-5.jpg" },
    { caption: "Felicitation ceremony", council: "cultural", src: P + "felicitation.jpg" },
    { caption: "Sports Day 2026", council: "sports", src: P + "sports-day-1.jpg" },
    { caption: "Engineer's Day guest talk", council: "scitech", src: P + "engineers-day-2.jpg" },
    { caption: "Teacher's Day felicitation", council: "cultural", src: P + "teachers-day-4.jpg" },
    { caption: "Guest lecture", council: "general", src: P + "guest-lecture.jpg" },
    { caption: "SIH 2026 audience", council: "scitech", src: P + "hackathon-4.jpg" },
    { caption: "Awareness session", council: "general", src: P + "awareness-1.jpg" },
    { caption: "Sports Day guests", council: "sports", src: P + "sports-day-3.jpg" },
    { caption: "Engineer's Day 2026", council: "scitech", src: P + "engineers-day-1.jpg" },
    { caption: "Teacher's Day", council: "cultural", src: P + "teachers-day-2.jpg" },
    { caption: "SIH 2026 opening", council: "scitech", src: P + "hackathon-2.jpg" },
    { caption: "Campus awareness drive", council: "general", src: P + "awareness-3.jpg" },
    { caption: "Smart India Hackathon 2026 poster", council: "scitech", src: P + "sih-2026-poster.jpg" }
  ],

  // Opportunities page. type: Internship, Hackathon, Scholarship, Startup, Programme.
  // Leave the deadline empty when it changes every year: the card then says "See the website for dates".
  opportunities: [
    { id: "o1", type: "Hackathon", title: "24-Hour Coding Marathon", org: "Technical Council, CEC", deadline: "2026-12-02", desc: "Teams of three, mentors from industry and prizes for the top three. Open to all branches and years.", link: "event?slug=coding-marathon", featured: true },
    { id: "o2", type: "Hackathon", title: "Smart India Hackathon", org: "Ministry of Education's Innovation Cell", deadline: "", desc: "The national hackathon. CEC picks its teams through the internal round each year.", link: "https://sih.gov.in/", featured: true },
    { id: "o3", type: "Internship", title: "AICTE Internship Portal", org: "AICTE", deadline: "", desc: "Internships with companies and government bodies, open to students of AICTE-approved colleges.", link: "https://internship.aicte-india.org/", featured: true },
    { id: "o4", type: "Internship", title: "Summer training in core industries", org: "Training & Placements, CEC", deadline: "2027-02-28", desc: "Plant visits and summer training for Mechanical, EEE and Civil students. Apply through the placement cell.", link: "https://cec.ac.in/placements" },
    { id: "o5", type: "Scholarship", title: "AICTE scholarship and fellowship schemes", org: "AICTE", deadline: "", desc: "Pragati, Saksham and other schemes for students who qualify. The college page lists who can apply.", link: "https://cec.ac.in/aicte-scholarshipfellowship-schemes", featured: true },
    { id: "o6", type: "Scholarship", title: "National Scholarship Portal", org: "Government of India", deadline: "", desc: "One place to apply for central and state scholarships.", link: "https://scholarships.gov.in/" },
    { id: "o7", type: "Startup", title: "Campus Ideathon 2027", org: "Student Council, CEC", deadline: "2027-01-31", desc: "Pitch an idea for a campus problem. The best ideas get a budget to try them out.", link: "event?slug=ideathon-2027" },
    { id: "o8", type: "Startup", title: "Startup India", org: "Government of India", deadline: "", desc: "Free courses and guides on starting up, from idea to registration.", link: "https://www.startupindia.gov.in/" },
    { id: "o9", type: "Programme", title: "NPTEL online courses", org: "IITs and IISc", deadline: "", desc: "Free courses from IIT and IISc faculty, with an optional certificate exam.", link: "https://nptel.ac.in/" },
    { id: "o10", type: "Programme", title: "Google Summer of Code", org: "Google", deadline: "", desc: "Paid open-source work over the summer, with a mentor from a real project.", link: "https://summerofcode.withgoogle.com/" }
  ],

  // Community page
  projects: [
    { id: "p1", title: "Bus Tracker for CEC", team: "Vamsi Krishna, Yamini and Rakesh", branch: "ECE and AI & ML", desc: "Shows where the college buses are, so students stop waiting at the stop for 20 minutes.", image: P + "hackathon-5.jpg", link: "" },
    { id: "p2", title: "Canteen Feedback Board", team: "Sowmya and Naveen", branch: "CSE", desc: "A quick weekly vote on the canteen menu. The Hostel & Canteen Council uses it in their meetings.", image: P + "computer-lab.jpg", link: "" },
    { id: "p3", title: "Smart Irrigation Kit", team: "Gopi Chand and Anusha", branch: "Mechanical and EEE", desc: "A low-cost soil moisture sensor and valve for small farms, built for the SIH internal round.", image: P + "hackathon-3.jpg", link: "" }
  ],
  achievements: [
    { id: "w1", title: "Selected for Smart India Hackathon 2026", who: "Three CEC teams", date: "2026-09-12", desc: "Picked in the internal round to represent the college at the national stage." },
    { id: "w2", title: "Inter-college athletics medals", who: "Sports Council team", date: "2026-10-22", desc: "Medals in the 400 m and relay at the JNTU-GV inter-college meet." },
    { id: "w3", title: "Paper at a national conference", who: "Yamini, AI & ML", date: "2026-11-05", desc: "Presented a paper on crop disease detection with a small image model." },
    { id: "w4", title: "Best NSS unit in the district", who: "NSS Unit, CEC", date: "2026-08-15", desc: "Recognised for the blood donation and awareness drives." }
  ],
  testimonials: [
    { id: "t1", quote: "I joined the Media Council to take photos at one event. A year later I run the council's Instagram.", name: "Keerthana", detail: "ECE, 3rd year" },
    { id: "t2", quote: "We complained about the canteen menu through the feedback form, and the next month it changed. That is when I started trusting the council.", name: "Gopi Chand", detail: "Mechanical, 2nd year" },
    { id: "t3", quote: "The internal hackathon was the first time I pitched anything. It is the first thing I talk about in interviews.", name: "Harsha Vardhan", detail: "CSE, 4th year" }
  ],

  // Help desk: frequently asked questions. topic groups them on the page.
  faqs: [
    { id: "q1", topic: "Events", q: "How do I register for an event?", a: "Open the event on the Events page and press Register. Some events, like the cricket league, take registrations through the council head instead: the event page says so." },
    { id: "q2", topic: "Events", q: "Can I get an attendance certificate for an event?", a: "Yes, for workshops and hackathons. Ask the council that ran it within a week, using the Help desk form with the topic Event support." },
    { id: "q3", topic: "Council", q: "How are office bearers chosen?", a: "Students elect them at the end of each academic year. The General Council runs the election and posts the dates on the Notices page." },
    { id: "q4", topic: "Council", q: "Can first-year students join a council?", a: "Yes. Every council takes volunteers from the first year. See Join us for the open roles." },
    { id: "q5", topic: "Feedback", q: "Is anonymous feedback really anonymous?", a: "Yes. When you tick Submit anonymously, the form does not ask for or save your email." },
    { id: "q6", topic: "Feedback", q: "How long does a reply take?", a: "Usually three working days. Complaints about safety or ragging go to the college's committees the same day." },
    { id: "q7", topic: "Campus", q: "Where do I find the exam schedule and results?", a: "On the college's Exam Section page. The link is in the Student's guide on the Community page." },
    { id: "q8", topic: "Campus", q: "Who do I talk to about hostel or canteen problems?", a: "The Hostel & Canteen Secretary. Send it through the Help desk form, or find their number on the About page." }
  ],

  // Join us: open volunteer roles
  volunteerRoles: [
    { id: "v1", title: "Event volunteers", council: "general", commitment: "A few hours per event", desc: "Help with registration desks, stage and seating at college events." },
    { id: "v2", title: "Photographers and video editors", council: "media", commitment: "2 to 3 events a month", desc: "Cover events and edit short videos for the council's social media." },
    { id: "v3", title: "Club coordinators", council: "scitech", commitment: "One evening a week", desc: "Run sessions for the coding, robotics or electronics clubs." },
    { id: "v4", title: "NSS volunteers", council: "general", commitment: "Weekends, now and then", desc: "Join blood donation camps, awareness drives and village visits." },
    { id: "v5", title: "Cultural team", council: "cultural", commitment: "Before each festival", desc: "Music, dance, drama, anchoring and decoration for college celebrations." }
  ],

  feedbackPositions: ["President", "Vice President", "General Secretary", "Joint Secretary", "Treasurer", "Technical Secretary", "Cultural Secretary", "Sports Secretary", "Media Secretary", "Hostel & Canteen Secretary", "NSS Coordinator", "CSE Representative", "ECE Representative", "EEE Representative", "Mechanical Representative", "Civil Representative", "AI & ML Representative", "MBA Representative"],

  feedback: [
    { id: "f1", position: "Hostel & Canteen Secretary", type: "Feedback", message: "The new breakfast options are great. Could we get more fruit on weekdays?", email: "", date: "2026-11-26" },
    { id: "f3", type: "Idea", name: "Tejaswini", email: "", message: "A shared shelf in the library where seniors leave their old textbooks for juniors.", date: "2026-11-27" },
    { id: "f4", type: "Volunteer", name: "Rahul", email: "rahul@example.edu", phone: "", branch: "CSE, 1st year", interest: "Photographers and video editors", message: "I have a camera and edit videos for my friends. I would like to help the Media Council.", date: "2026-11-26" },
    { id: "f2", position: "General Secretary", type: "Complaint", message: "The college bus from Madhurawada has been 15 minutes late most days this week.", email: "student@example.edu", date: "2026-11-25" }
  ]
};

/* Council leaders: extra details for the Leadership section of the About page. Sample content: replace with the real leaders' details.
   Add `photo: "assets/img/photos/your-file.jpg"` to show a portrait instead of initials. */
window.SEED.leaders = {
  general: {
    branch: "CSE", year: "Final year", hours: "Mon–Fri, 4–5 PM", room: "Student Activity Room",
    quote: "Every student should know exactly who to call when something on campus needs fixing.",
    responsibilities: ["Chairs the executive council and general body meetings", "Represents students to the Principal and management", "Coordinates the six councils and the year's event calendar", "Oversees the annual student council elections"],
    team: [["Lahari", "Vice President"], ["Pavan Kalyan", "General Secretary"], ["Bhavya", "Joint Secretary"], ["Naveen", "Treasurer"]],
    asks: "Anything that doesn't fit another council, or an issue that needs the management"
  },
  scitech: {
    branch: "ECE", year: "3rd year", hours: "Tue & Thu, 4–5 PM", room: "CSE Block, Lab 2",
    quote: "I want every CEC team that has a good idea to make it to the Smart India Hackathon finals.",
    responsibilities: ["Runs the technical clubs and their budgets", "Organises the internal SIH round and other hackathons", "Plans workshops, the Project Expo and Engineer's Day", "Connects student teams with faculty mentors"],
    team: [["Sowmya", "Coding Club"], ["Gopi Chand", "Robotics Club"], ["Yamini", "AI & ML Club"], ["Vamsi Krishna", "Circuits Club"]],
    asks: "Workshops, hackathons, lab access and technical clubs"
  },
  cultural: {
    branch: "EEE", year: "3rd year", hours: "Mon & Wed, 4–5 PM", room: "Auditorium green room",
    quote: "College should feel like a festival at least once a month, and everyone should have a stage.",
    responsibilities: ["Runs music, dance, literary and fine arts clubs", "Plans Teacher's Day, festival celebrations and Annual Day", "Holds auditions and rehearsals for every performance", "Looks after stage, sound and décor for events"],
    team: [["Bhavya", "Dance Club"], ["Mounika", "Literary Club"], ["Swathi", "Fine Arts Club"]],
    asks: "Performances, auditions, celebrations and cultural clubs"
  },
  sports: {
    branch: "Mechanical", year: "Final year", hours: "Daily, 5–6 PM", room: "Sports room, near the ground",
    quote: "Two hours on the ground every evening does more for a semester than any timetable.",
    responsibilities: ["Manages sports equipment, the ground and the games room", "Runs Sports Day and the inter-department leagues", "Selects and sends college teams to JNTU-GV meets", "Works with the Physical Director on schedules"],
    team: [["Dinesh", "Volleyball"], ["Kavya", "Athletics"], ["Naveen", "Chess & Carroms"]],
    asks: "Equipment, ground bookings, tournaments and team selections"
  },
  media: {
    branch: "CSE", year: "3rd year", hours: "Fri, 3–5 PM", room: "Media room, Library block",
    quote: "If it happened at CEC, there should be a good photo of it, and everyone should hear about it in time.",
    responsibilities: ["Covers every college event in photos and video", "Designs posters and runs the student social handles", "Publishes notices and the semester newsletter", "Maintains this website with the Student Council"],
    team: [["Pooja", "Design Club"], ["Neel", "Photography lead"]],
    asks: "Event coverage, posters, announcements and this website"
  },
  mess: {
    branch: "Civil", year: "3rd year", hours: "Mon–Sat, 1–2 PM", room: "Cafeteria office",
    quote: "Good food and a clean hostel are the two things every student notices first, so they come first for us.",
    responsibilities: ["Collects feedback on food quality, menus and prices", "Runs monthly hygiene checks with the wardens", "Raises hostel maintenance issues with the administration", "Publishes the revised canteen menu"],
    team: [["Mounika", "Girls' hostel representative"], ["Rakesh", "Boys' hostel representative"]],
    asks: "Canteen food, menus, hostel rooms and maintenance"
  }
};
// Faded college photo behind each leader's initials (used until a real portrait is added)
Object.entries({ general: "felicitation.jpg", scitech: "hackathon-5.jpg", cultural: "teachers-day-3.jpg", sports: "sports-day-3.jpg", media: "engineers-day-2.jpg", mess: "awareness-3.jpg" })
  .forEach(([k, f]) => { window.SEED.leaders[k].backdrop = P + f; });
