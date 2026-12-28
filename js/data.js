// js/data.js — Static constants, themes, palettes, genres, 200 tracks & JSON schemas
export const MAX_HISTORY_BOOKS = 40;
export const MAX_VIEWED_CARDS = 160;
export const MAX_SUMMARY_CACHES = 30;
export const MAX_GENRE_CACHES = 18;
export const RING_CIRC = 188.5;
export const PIN_RING_PERIM = 456;
export const LF_PLAY_RING_CIRC = 207.3;
export const SPEED_STEPS = [0.85, 1, 1.25, 1.5];
export const SLEEP_MODES = ['off', '10', '20', 'end'];
export const SRS_INTERVALS = [1, 3, 7, 21];
export const COUNCIL_VOICES = ['Orus', 'Kore', 'Charon'];

export const DWELL_CONFIG = {
  tight:    { pauseMult: 0.72, tailHoldSec: 0.04, sentHoldSec: 0.35 },
  balanced: { pauseMult: 1.0,  tailHoldSec: 0.14, sentHoldSec: 0.75 },
  unrushed: { pauseMult: 1.42, tailHoldSec: 0.28, sentHoldSec: 1.25 }
};

export const MAIN_TAB_ORDER = ['discover', 'genres', 'lab', 'profile'];
export const LAB_TOOL_LABELS = {
  reviews:'Memory Checks', knowledge:'Knowledge Centre', drill:'60s Drill', tracks:'Guided Tracks (200)',
  compare:'Compare Matrix', debate:'Book vs. Book', council:'3-Author Council', graph:'Constellations',
  actions:'Action Lab', sprint:'Focus Timer', playlists:'Playlists', distill:'Distill Text'
};

export const SMART_LINK_TERMS = [
  'compounding', 'loss aversion', 'deep work', 'confirmation bias', 'first principles',
  'dichotomy of control', 'margin of safety', 'network effects', 'opportunity cost',
  'active recall', 'spaced repetition', 'deliberate practice', 'second-order effects',
  'circle of competence', 'expected value', 'pareto principle', 'habit loop',
  'identity shift', 'dopamine baseline', 'cognitive reframing', 'social proof',
  'inversion', 'lindy effect', 'antifragile', 'mimetic desire', 'amor fati', 'memento mori'
];

export const THEMES = [
  { id:'midnight', name:'Midnight Sky', sub:'Navy & cyan', bg:'#0b101a', surface:'#141c2c', accent:'#38bdf8', dark:'#0284c7', text:'#f8fafc', meta:'#0b101a', unlockXp:0 },
  { id:'obsidian', name:'AMOLED Obsidian', sub:'Black & gold', bg:'#040406', surface:'#111318', accent:'#f59e0b', dark:'#b45309', text:'#f8fafc', meta:'#040406', unlockXp:0 },
  { id:'emerald', name:'Emerald Focus', sub:'Forest slate', bg:'#071411', surface:'#102620', accent:'#10b981', dark:'#047857', text:'#ecfdf5', meta:'#071411', unlockXp:0 },
  { id:'royal', name:'Royal Dusk', sub:'Indigo & violet', bg:'#0d0a1a', surface:'#1c1633', accent:'#a78bfa', dark:'#7c3aed', text:'#f5f3ff', meta:'#0d0a1a', unlockXp:0 },
  { id:'crimson', name:'Crimson Slate', sub:'Charcoal rose', bg:'#130b0e', surface:'#25161c', accent:'#fb7185', dark:'#be123c', text:'#fff1f2', meta:'#130b0e', unlockXp:0 },
  { id:'daylight', name:'Paper Daylight', sub:'Crisp light', bg:'#f1f5f9', surface:'#ffffff', accent:'#0284c7', dark:'#0369a1', text:'#0f172a', meta:'#ffffff', unlockXp:0 },
  { id:'kyoto', name:'Kyoto Ink', sub:'50 XP bonus', bg:'#111013', surface:'#1f1c23', accent:'#f472b6', dark:'#be185d', text:'#faf5f7', meta:'#111013', unlockXp:50 },
  { id:'parchment', name:'Warm Parchment', sub:'150 XP bonus', bg:'#f5efe2', surface:'#fffdf8', accent:'#b45309', dark:'#78350f', text:'#2b2116', meta:'#fcf8f0', unlockXp:150 },
  { id:'aurora', name:'Aurora Glass', sub:'300 XP bonus', bg:'#06121b', surface:'#0e2636', accent:'#2dd4bf', dark:'#0f766e', text:'#ecfeff', meta:'#06121b', unlockXp:300 },
  { id:'carbon', name:'Carbon Terminal', sub:'200 XP bonus', bg:'#000000', surface:'#0d0f0e', accent:'#34d399', dark:'#059669', text:'#ecfdf5', meta:'#000000', unlockXp:200 },
  { id:'volcanic', name:'Volcanic Ash', sub:'Ember dark', bg:'#121112', surface:'#201d1e', accent:'#f97316', dark:'#c2410c', text:'#fafaf9', meta:'#121112', unlockXp:0 },
  { id:'espresso', name:'Espresso Study', sub:'Brass & roast', bg:'#140f0c', surface:'#241b16', accent:'#d4a373', dark:'#9c6f44', text:'#f7f2eb', meta:'#140f0c', unlockXp:0 },
  { id:'saffron', name:'Saffron Dusk', sub:'350 XP bonus', bg:'#140d18', surface:'#25192c', accent:'#f5b041', dark:'#b9770e', text:'#fefaf0', meta:'#140d18', unlockXp:350 },
  { id:'nordic', name:'Nordic Frost', sub:'Glacier slate', bg:'#0d131a', surface:'#182330', accent:'#7dd3fc', dark:'#0284c7', text:'#f0f9ff', meta:'#0d131a', unlockXp:0 },
  { id:'matcha', name:'Matcha Linen', sub:'Sage light', bg:'#f3f5ec', surface:'#ffffff', accent:'#4d7c4f', dark:'#2f5732', text:'#1e2e20', meta:'#f3f5ec', unlockXp:0 },
  { id:'eink', name:'E-Ink Mono', sub:'Serif print', bg:'#ffffff', surface:'#ffffff', accent:'#111111', dark:'#000000', text:'#111111', meta:'#ffffff', unlockXp:0 }
];

export const EXPORT_PALETTES = [
  { id:'obsidian_brass', name:'Obsidian & Brass', isDark:true, bg:'#0B0C0E', surface:'#15181C', ink:'#F4F1EA', muted:'#A8A298', accent:'#D4A373' },
  { id:'midnight_amber', name:'Midnight & Amber', isDark:true, bg:'#0C1220', surface:'#151F35', ink:'#F8FAFC', muted:'#94A3B8', accent:'#F59E0B' },
  { id:'slate_mint', name:'Slate & Mint', isDark:true, bg:'#0F172A', surface:'#1B263B', ink:'#F1F5F9', muted:'#94A3B8', accent:'#2DD4BF' },
  { id:'burgundy_champagne', name:'Burgundy & Gold', isDark:true, bg:'#1B0D12', surface:'#2A161D', ink:'#FDF2F4', muted:'#C2A2AB', accent:'#E6BE8A' },
  { id:'charcoal_coral', name:'Charcoal & Coral', isDark:true, bg:'#121216', surface:'#1E1E25', ink:'#FAFAFA', muted:'#A1A1AA', accent:'#FB7185' },
  { id:'ivory_forest', name:'Ivory & Forest', isDark:false, bg:'#F7F5EE', surface:'#EDE9DE', ink:'#16211B', muted:'#5A6860', accent:'#2D6A4F' },
  { id:'sand_terracotta', name:'Sand & Terracotta', isDark:false, bg:'#F4ECE1', surface:'#E9DFD0', ink:'#261A15', muted:'#786157', accent:'#C05621' },
  { id:'paper_cobalt', name:'Paper & Cobalt', isDark:false, bg:'#F8FAFC', surface:'#EEF2F7', ink:'#0F172A', muted:'#64748B', accent:'#1D4ED8' },
  { id:'linen_navy', name:'Linen & Navy', isDark:false, bg:'#FAF8F4', surface:'#EFECE4', ink:'#132033', muted:'#5A687A', accent:'#1E40AF' },
  { id:'sage_charcoal', name:'Sage & Charcoal', isDark:false, bg:'#F2F6F3', surface:'#E4ECE6', ink:'#1A2420', muted:'#5B6B64', accent:'#2F6F4E' },
  { id:'cream_burgundy', name:'Cream & Burgundy', isDark:false, bg:'#FBF6EE', surface:'#F1E6D6', ink:'#2B1B1E', muted:'#72595E', accent:'#881337' },
  { id:'alabaster_teal', name:'Alabaster & Teal', isDark:false, bg:'#F4F9F9', surface:'#E3EFF0', ink:'#0F292E', muted:'#4F6C72', accent:'#0F766E' },
  { id:'blush_espresso', name:'Blush & Espresso', isDark:false, bg:'#FAF3F2', surface:'#EFE1DF', ink:'#2C1C1B', muted:'#765E5C', accent:'#9F1239' },
  { id:'butter_slate', name:'Butter & Slate', isDark:false, bg:'#FCF9EE', surface:'#F2ECDA', ink:'#1E2430', muted:'#696A5E', accent:'#B45309' },
  { id:'ice_indigo', name:'Ice & Indigo', isDark:false, bg:'#F5F7FC', surface:'#E8ECF7', ink:'#171C2E', muted:'#5D657E', accent:'#4338CA' },
  { id:'mono_editorial', name:'Mono Editorial', isDark:false, bg:'#FFFFFF', surface:'#F3F4F6', ink:'#111827', muted:'#6B7280', accent:'#111827' }
];

export const EDITORIAL_COVER_PALETTES = [
  { bg:'#1459B3', ink:'#FFFFFF', accent:'#FACC15', sub:'#0D1117' },
  { bg:'#2A3439', ink:'#FFFFFF', accent:'#E9F41D', sub:'#111827' },
  { bg:'#D83A33', ink:'#FEF08A', accent:'#1E0A0A', sub:'#FFFFFF' },
  { bg:'#5D6114', ink:'#FFFFFF', accent:'#F4A7B9', sub:'#CBD5E1' },
  { bg:'#F4F5F7', ink:'#111827', accent:'#2563EB', sub:'#DC2626' },
  { bg:'#0F6B66', ink:'#FFFFFF', accent:'#F97316', sub:'#FACC15' }
];

export const WRITING_VOICES = [
  { id:'mirror', label:'Blunt Mentor — sharp, zero sugarcoating', directive:'Write like a sharp, slightly blunt mentor with dry wit. Cut excuses, expose the real trade-off, and skip polite cheerleading.' },
  { id:'friend', label:'Late-Night Friend — warm, story-first', directive:'Write like a perceptive friend talking late at night: warm, vivid, grounded in relatable human moments before naming the concept.' },
  { id:'aphorism', label:'Aphorism / Dense — razor-short & quotable', directive:'Write with crisp, high-signal compression: punchy short sentences, memorable maxims, and zero filler words.' },
  { id:'street', label:'Street-Smart Everyday — real-life analogies', directive:'Replace abstract corporate talk with familiar everyday moments: group chats, commutes, salary day, deadlines, family expectations, procrastination.' },
  { id:'detective', label:'Historian / Detective — twist & paradox first', directive:'Open each insight like a case file: a surprising mistake, paradox, or historical twist before revealing the hidden rule.' },
  { id:'author', label:"Match the Author's Voice — authentic register", directive:"Mirror the book author's own writing register: analytical and measured for science/economics, aphoristic for Stoicism, sweeping narrative for history, crisp and direct for strategy." }
];

export const LIFE_ROLES = [
  { id:'general', label:'General Reader (Neutral)' },
  { id:'student', label:'Student / Exam Prep' },
  { id:'office', label:'Office / Corporate Professional' },
  { id:'creator', label:'Creator / Indie Builder' },
  { id:'manager', label:'Manager / Team Lead' }
];

export const FOCUS_PAINS_GROUPS = [
  { label:'Mind, Focus & Emotions', items:['overthinking','procrastination on hard tasks','perfectionism & late shipping','analysis paralysis & indecision','doomscrolling & dopamine fatigue','stress & short temper under pressure','fear of judgment & approval-seeking','low self-belief after setbacks','scattered memory & forgetting what I read'] },
  { label:'Career, Exams & Execution', items:['competitive exam prep & recall','public speaking & meeting confidence','deep work in noisy environments','saying no without guilt','managing difficult seniors or peers','office politics','career plateau & skill stagnation','negotiation & salary confidence','balancing day job & side projects','leadership & delegating clearly','tough conversations','imposter syndrome'] },
  { label:'Money, Strategy & Judgment', items:['money habits','impulse spending & lifestyle creep','fear of investing / market panic','chasing shortcuts instead of compounding','weak long-term planning','getting manipulated or swayed easily','poor time-value trade-offs'] },
  { label:'Health, Energy & Habits', items:['consistency','late-night sleep procrastination','skipping workouts / fitness consistency','afternoon energy crashes','stress eating & craving loops','burnout & energy','starting strong, quitting by Day 10'] },
  { label:'Relationships, Identity & Meaning', items:['listening deeply instead of fixing','family expectations vs. personal path','emotional detachment vs. staying caring','feeling busy yet unfulfilled','building a clear personal direction','handling loneliness or big transitions'] }
];

export const SITUATION_PACKS = [
  { id:'slump', tag:'Reset', title:'Reset After a Slump', sub:'Rebuild momentum without guilt in 5 crisp cards.', books:'Atomic Habits, Meditations, Four Thousand Weeks', accent:'#f59e0b', match:['consistency','procrastination'] },
  { id:'sayno', tag:'Boundaries', title:'Saying No Without Guilt', sub:'Decline extra obligations while keeping trust intact.', books:'Essentialism, The Courage to Be Disliked, Never Split the Difference', accent:'#fb7185', match:['saying no','boundaries'] },
  { id:'negotiate', tag:'Influence', title:'Tough Negotiation Prep', sub:'Stay calm, read motives, and negotiate sharper terms.', books:'Never Split the Difference, Influence, The 48 Laws of Power', accent:'#38bdf8', match:['negotiation','salary'] },
  { id:'doomscroll', tag:'Focus', title:'Cut Doomscrolling Fast', sub:'Reset dopamine triggers and reclaim deep focus.', books:'Dopamine Nation, Deep Work, Atomic Habits', accent:'#22c55e', match:['doomscrolling','dopamine'] },
  { id:'moneycalm', tag:'Wealth', title:'Money Calm & Discipline', sub:'Stop FOMO and build quiet compounding habits.', books:'The Psychology of Money, Antifragile, The Intelligent Investor', accent:'#10b981', match:['money','investing'] },
  { id:'paralysis', tag:'Decisions', title:'Beat Analysis Paralysis', sub:'Move from endless research to reversible action.', books:'Thinking, Fast and Slow, Antifragile, The War of Art', accent:'#a78bfa', match:['analysis paralysis','indecision'] },
  { id:'overthink', tag:'Calm', title:'Stop Night Overthinking', sub:'Quiet racing thoughts and close open mental loops.', books:'Meditations, Letters from a Stoic, Getting Things Done', accent:'#2dd4bf', match:['overthinking','sleep'] },
  { id:'perfection', tag:'Ship', title:'Ship Before Perfect', sub:'Beat polish traps and publish real work sooner.', books:'The War of Art, Show Your Work!, The Lean Startup', accent:'#f97316', match:['perfectionism','shipping'] },
  { id:'examfocus', tag:'Memory', title:'Exam Recall Sprint', sub:'Use active recall and spacing instead of re-reading.', books:'Make It Stick, Ultralearning, A Mind for Numbers', accent:'#60a5fa', match:['exam','memory','recall'] },
  { id:'difficultboss', tag:'Career', title:'Handle Difficult Seniors', sub:'Stay unreadable, diplomatic, and calm under pressure.', books:'The 48 Laws of Power, Never Split the Difference, Radical Candor', accent:'#eab308', match:['seniors','office politics'] },
  { id:'burnout', tag:'Energy', title:'Recover From Burnout', sub:'Separate real rest from passive exhaustion.', books:'Four Thousand Weeks, Why We Sleep, Slow Productivity', accent:'#4ade80', match:['burnout','energy'] },
  { id:'speak', tag:'Presence', title:'Speak With Authority', sub:'Cut filler words and command rooms calmly.', books:'Talk Like TED, The Charisma Myth, Never Split the Difference', accent:'#fdba74', match:['public speaking','meeting'] }
];

export const TRACK_DOMAINS = [
  { id:'stoicism', label:'Philosophy & Stoicism', accent:'#34d399', books:[['Meditations','Marcus Aurelius'],['Letters from a Stoic','Seneca'],['Enchiridion','Epictetus'],['Nicomachean Ethics','Aristotle'],["Man's Search for Meaning",'Viktor E. Frankl'],['The Power of Now','Eckhart Tolle'],['Discourses and Selected Writings','Epictetus'],['On the Shortness of Life','Seneca'],['The Daily Stoic','Ryan Holiday'],['A Guide to the Good Life','William B. Irvine'],['The Obstacle Is the Way','Ryan Holiday'],['Ego Is the Enemy','Ryan Holiday'],['Stillness Is the Key','Ryan Holiday'],['The Art of Living','Sharon Lebell'],['Beyond Good and Evil','Friedrich Nietzsche'],['Thus Spoke Zarathustra','Friedrich Nietzsche'],['The Republic','Plato'],['Apology','Plato'],['Tao Te Ching','Lao Tzu'],['Zhuangzi','Zhuangzi']] },
  { id:'productivity', label:'Focus & Deep Work', accent:'#38bdf8', books:[['Atomic Habits','James Clear'],['Deep Work','Cal Newport'],['Essentialism','Greg McKeown'],['Four Thousand Weeks','Oliver Burkeman'],['Make It Stick','Peter C. Brown'],['Dopamine Nation','Anna Lembke'],['Getting Things Done','David Allen'],['The One Thing','Gary Keller'],['Effortless','Greg McKeown'],['Indistractable','Nir Eyal'],['Digital Minimalism','Cal Newport'],['Slow Productivity','Cal Newport'],['Eat That Frog!','Brian Tracy'],['The Power of Habit','Charles Duhigg'],['Tiny Habits','BJ Fogg'],['Hyperfocus','Chris Bailey'],['Stolen Focus','Johann Hari'],['Building a Second Brain','Tiago Forte'],['How to Take Smart Notes','Sönke Ahrens'],['Ultralearning','Scott Young']] },
  { id:'strategy', label:'Strategy & Power', accent:'#f59e0b', books:[['The 48 Laws of Power','Robert Greene'],['The Art of War','Sun Tzu'],['Principles','Ray Dalio'],['Zero to One','Peter Thiel'],['The Hard Thing About Hard Things','Ben Horowitz'],['Good to Great','Jim Collins'],['The 33 Strategies of War','Robert Greene'],['Mastery','Robert Greene'],['The Prince','Niccolò Machiavelli'],['The Book of Five Rings','Miyamoto Musashi'],['Good Strategy Bad Strategy','Richard Rumelt'],['Playing to Win','A.G. Lafley'],["The Innovator's Dilemma",'Clayton Christensen'],['Blue Ocean Strategy','W. Chan Kim'],['Competitive Strategy','Michael E. Porter'],['7 Powers','Hamilton Helmer'],['Measure What Matters','John Doerr'],['High Output Management','Andrew S. Grove'],['Extreme Ownership','Jocko Willink'],['Turn the Ship Around!','L. David Marquet']] },
  { id:'wealth', label:'Money & Investing', accent:'#10b981', books:[['The Psychology of Money','Morgan Housel'],['The Intelligent Investor','Benjamin Graham'],['Antifragile','Nassim Nicholas Taleb'],['The Black Swan','Nassim Nicholas Taleb'],['Freakonomics','Steven Levitt'],['The Almanack of Naval Ravikant','Eric Jorgenson'],['Rich Dad Poor Dad','Robert Kiyosaki'],['The Simple Path to Wealth','JL Collins'],['Your Money or Your Life','Vicki Robin'],['I Will Teach You to Be Rich','Ramit Sethi'],['The Millionaire Next Door','Thomas J. Stanley'],['The Richest Man in Babylon','George S. Clason'],['A Random Walk Down Wall Street','Burton G. Malkiel'],['The Little Book of Common Sense Investing','John C. Bogle'],['One Up On Wall Street','Peter Lynch'],['Security Analysis','Benjamin Graham'],['The Most Important Thing','Howard Marks'],['Mastering the Market Cycle','Howard Marks'],['Fooled by Randomness','Nassim Nicholas Taleb'],['Same as Ever','Morgan Housel']] },
  { id:'psychology', label:'Psychology & Influence', accent:'#fb7185', books:[['Thinking, Fast and Slow','Daniel Kahneman'],['Influence','Robert B. Cialdini'],['The Laws of Human Nature','Robert Greene'],['The Courage to Be Disliked','Ichiro Kishimi'],['Attached','Amir Levine'],['How to Win Friends and Influence People','Dale Carnegie'],['Pre-Suasion','Robert B. Cialdini'],['Nudge','Richard H. Thaler'],['Predictably Irrational','Dan Ariely'],['Noise','Daniel Kahneman'],['Blink','Malcolm Gladwell'],['Talking to Strangers','Malcolm Gladwell'],['The Tipping Point','Malcolm Gladwell'],['Emotional Intelligence','Daniel Goleman'],['Mindsight','Daniel J. Siegel'],['The Body Keeps the Score','Bessel van der Kolk'],['Maybe You Should Talk to Someone','Lori Gottlieb'],['Games People Play','Eric Berne'],['The Art of Loving','Erich Fromm'],['Mindset','Carol S. Dweck']] },
  { id:'history', label:'History & Civilizations', accent:'#d97706', books:[['Sapiens','Yuval Noah Harari'],['Guns, Germs, and Steel','Jared Diamond'],['The Lessons of History','Will & Ariel Durant'],['The Innovators','Walter Isaacson'],['A Short History of Nearly Everything','Bill Bryson'],['The Selfish Gene','Richard Dawkins'],['Homo Deus','Yuval Noah Harari'],['21 Lessons for the 21st Century','Yuval Noah Harari'],['The Silk Roads','Peter Frankopan'],['SPQR','Mary Beard'],['The Guns of August','Barbara W. Tuchman'],['Team of Rivals','Doris Kearns Goodwin'],['Alexander Hamilton','Ron Chernow'],['Steve Jobs','Walter Isaacson'],['Leonardo da Vinci','Walter Isaacson'],['Einstein','Walter Isaacson'],['Benjamin Franklin','Walter Isaacson'],['Why Nations Fail','Daron Acemoglu'],['Collapse','Jared Diamond'],['Endurance','Alfred Lansing']] },
  { id:'health', label:'Health & Longevity', accent:'#4ade80', books:[['Outlive','Peter Attia'],['Why We Sleep','Matthew Walker'],['Dopamine Nation','Anna Lembke'],['Lifespan','David A. Sinclair'],['Breath','James Nestor'],['The Obesity Code','Jason Fung'],['How Not to Die','Michael Greger'],['Spark','John J. Ratey'],['Born to Run','Christopher McDougall'],["Can't Hurt Me",'David Goggins'],['Endure','Alex Hutchinson'],['The Oxygen Advantage','Patrick McKeown'],['Built to Move','Kelly Starrett'],['Good Energy','Casey Means'],['The Circadian Code','Satchin Panda'],["Why Zebras Don't Get Ulcers",'Robert Sapolsky'],['Behave','Robert Sapolsky'],['The Brain That Changes Itself','Norman Doidge'],['Livewired','David Eagleman'],['Exercised','Daniel E. Lieberman']] },
  { id:'communication', label:'Negotiation & Speech', accent:'#fdba74', books:[['Never Split the Difference','Chris Voss'],['How to Win Friends and Influence People','Dale Carnegie'],['On Writing','Stephen King'],['Show Your Work!','Austin Kleon'],['Range','David Epstein'],['The War of Art','Steven Pressfield'],['Crucial Conversations','Kerry Patterson'],['Radical Candor','Kim Scott'],['Nonviolent Communication','Marshall B. Rosenberg'],['Just Listen','Mark Goulston'],['Getting to Yes','Roger Fisher'],['Getting Past No','William Ury'],['Difficult Conversations','Douglas Stone'],['Thanks for the Feedback','Douglas Stone'],['Made to Stick','Chip Heath'],['Switch','Chip Heath'],['Talk Like TED','Carmine Gallo'],['Resonate','Nancy Duarte'],['Storyworthy','Matthew Dicks'],['Supercommunicators','Charles Duhigg']] },
  { id:'career', label:'Career & Mastery', accent:'#a78bfa', books:[['Range','David Epstein'],["So Good They Can't Ignore You",'Cal Newport'],['Make It Stick','Peter C. Brown'],['The Lean Startup','Eric Ries'],['Principles','Ray Dalio'],['Grit','Angela Duckworth'],['Designing Your Life','Bill Burnett'],['The Defining Decade','Meg Jay'],['Pivot','Jenny Blake'],['Linchpin','Seth Godin'],['The Dip','Seth Godin'],['Mastery','George Leonard'],['Outliers','Malcolm Gladwell'],['Talent Is Overrated','Geoff Colvin'],['The Talent Code','Daniel Coyle'],['The Culture Code','Daniel Coyle'],['The First 90 Days','Michael D. Watkins'],['What Got You Here Wont Get You There','Marshall Goldsmith'],['The Effective Executive','Peter F. Drucker'],['Managing Oneself','Peter F. Drucker']] },
  { id:'creativity', label:'Creativity & Craft', accent:'#e879f9', books:[['The War of Art','Steven Pressfield'],['Show Your Work!','Austin Kleon'],['On Writing','Stephen King'],['Zero to One','Peter Thiel'],['The Innovators','Walter Isaacson'],['Deep Work','Cal Newport'],['Steal Like an Artist','Austin Kleon'],['Keep Going','Austin Kleon'],['Big Magic','Elizabeth Gilbert'],['The Creative Act','Rick Rubin'],['Daily Rituals','Mason Currey'],['The Design of Everyday Things','Don Norman'],["Don't Make Me Think",'Steve Krug'],['Hooked','Nir Eyal'],['Sprint','Jake Knapp'],['Creative Confidence','Tom Kelley'],['Creativity, Inc.','Ed Catmull'],['The Practice','Seth Godin'],['Originals','Adam Grant'],['Think Again','Adam Grant']] }
];

const TRACK_MASTERIES = ['Beginner', 'Intermediate', 'Advanced', 'Mastery'];
const TRACK_DURATIONS = [3, 5, 7, 14, 21, 30];
const TRACK_ANGLES = ['Foundations', 'Field Drills', 'Contrarian Lens', 'Decision Rules', 'Case Studies', 'Systems Reset', 'Pressure Tests', 'Synthesis Arc', 'Habit Locks', 'Mastery Loop'];

export function build200GuidedTracks() {
  const tracks = [];
  let idx = 0;
  for (let d = 0; d < TRACK_DOMAINS.length && tracks.length < 200; d++) {
    const dom = TRACK_DOMAINS[d];
    for (let m = 0; m < TRACK_MASTERIES.length && tracks.length < 200; m++) {
      const mastery = TRACK_MASTERIES[m];
      for (let p = 0; p < TRACK_DURATIONS.length && tracks.length < 200; p++) {
        const daysCount = TRACK_DURATIONS[p];
        const angle = TRACK_ANGLES[(idx + p) % TRACK_ANGLES.length];
        const pool = dom.books.slice();
        const offset = (m * 7 + p * 5 + d * 3) % pool.length;
        const usedSet = new Set();
        const days = [];
        for (let k = 0; k < pool.length && days.length < daysCount; k++) {
          const bk = pool[(offset + k) % pool.length];
          const key = bk[0].toLowerCase();
          if (usedSet.has(key)) continue;
          usedSet.add(key);
          days.push({ day: days.length + 1, book: bk[0], author: bk[1], focus: `${mastery} ${angle.toLowerCase()} — day ${days.length + 1}` });
        }
        for (let od = 0; od < TRACK_DOMAINS.length && days.length < daysCount; od++) {
          const oPool = TRACK_DOMAINS[(d + od + 1) % TRACK_DOMAINS.length].books;
          for (let ok = 0; ok < oPool.length && days.length < daysCount; ok++) {
            const obk = oPool[ok];
            const okey = obk[0].toLowerCase();
            if (!usedSet.has(okey)) {
              usedSet.add(okey);
              days.push({ day: days.length + 1, book: obk[0], author: obk[1], focus: 'Cross-domain perspective' });
            }
          }
        }
        tracks.push({
          id: `tr_${dom.id}_${mastery.toLowerCase()}_${daysCount}d_${idx}`,
          title: `${daysCount}-Day ${dom.label}: ${angle}`,
          domainId: dom.id, domainLabel: dom.label, mastery, daysCount,
          uniqueCount: usedSet.size, accent: dom.accent, rank: idx,
          sub: `${mastery} • ${daysCount} days • ${usedSet.size} unique books`, days
        });
        idx++;
      }
    }
  }
  return tracks;
}
export const GUIDED_TRACKS = build200GuidedTracks();

export const BOOK_ERAS = {
  'meditations':'Ancient Stoic (~170 AD)',
  'letters from a stoic':'Ancient Stoic (~65 AD)',
  'enchiridion':'Ancient Stoic (~125 AD)',
  'nicomachean ethics':'Classical Greek (~340 BC)',
  'the art of war':'Ancient China (~5th c. BC)',
  'the prince':'Renaissance (1532)',
  'the wealth of nations':'Enlightenment (1776)',
  'the intelligent investor':'Mid-20th C. (1949)',
  "man's search for meaning":'Mid-20th C. (1946)',
  'how to win friends and influence people':'Early-20th C. (1936)',
  'influence':'Late-20th C. (1984)',
  'the 48 laws of power':'Modern Classic (1998)',
  'thinking, fast and slow':'Modern Classic (2011)',
  'sapiens':'Modern Classic (2011)',
  'antifragile':'Modern Classic (2012)',
  'deep work':'Modern (2016)',
  'atomic habits':'Modern (2018)',
  'the psychology of money':'Modern (2020)',
  'four thousand weeks':'Modern (2021)',
  'dopamine nation':'Modern (2021)',
  'outlive':'Contemporary (2023)'
};

export const TOUR_SLIDES = [
  { emoji:'⚡', title:'1. Modular ES Architecture (v8.13)', body:'MindLib now runs on build-free ES modules with IndexedDB-first storage, virtualized lists, and fixed Listening Focus playback controls.' },
  { emoji:'🔗', title:'2. Cross-Book Smart Links & Voice EQ', body:'Shared mental models are underlined right inside cards—tap one to jump across your library. Voice Tone EQ shapes narration in real time.' },
  { emoji:'🖊️', title:'3. Sketchbook 2.0 & Doodle Undo', body:'Switch between 5 notebook paper textures, draw freehand annotations with Undo, and export unlimited panels in 4 formats.' }
];

export const MANUAL_SECTIONS = [
  { title:'Modular IndexedDB Storage (v8.13)', body:'Your profile, highlights, notes, SRS deck, and tracks now live in IndexedDB (migrated automatically from localStorage on first run) so your library can grow well past 5 MB.' },
  { title:'Expanded Audio Player Fixes', body:'Listening Focus Play/Stop, Prev/Next, ±15s skip, Clip, and Voice Notes work across Discover cards, Exhaustive chapters, Debates, Council, and Playlists.' },
  { title:'Cross-Book Smart Links & Jargon Wiki', body:'Tap any dotted underlined concept to search across all cached books in Knowledge Centre. Terms decoded with 📖 Terms persist in your A–Z Mental Model Wiki.' },
  { title:'Sketchbook 2.0', body:'Pick Theme/Blueprint/Dotted/Ruled/Kraft/Chalkboard paper, tap ✏ to doodle with ↩ Undo and Save JPG, or tap ▶ Storyboard for a kinetic slideshow.' }
];

export const MOODS = {
  locked: { label:'Locked In', arch:'Strategist', accent:'#f59e0b', dark:'#b45309', glow:'rgba(245,158,11,0.2)', subjects:['strategy','business','economics','leadership','personal finance','investments','negotiation','entrepreneurship','game theory','decision making'] },
  calm: { label:'Seeking Calm', arch:'Stoic', accent:'#22c55e', dark:'#15803d', glow:'rgba(34,197,94,0.2)', subjects:['stoicism','philosophy','meditation','mindfulness','buddhism','ethics','existentialism','spirituality','zen','wisdom'] },
  curious: { label:'Rabbit Hole', arch:'Systems Thinker', accent:'#38bdf8', dark:'#0284c7', glow:'rgba(56,189,248,0.2)', subjects:['world history','science','neuroscience','physics','evolution','astronomy','anthropology','cognitive science','archaeology','biography'] },
  shift: { label:'Need a Shift', arch:'Behavioral Architect', accent:'#fb7185', dark:'#e11d48', glow:'rgba(251,113,133,0.2)', subjects:['self-help','habits','psychology','personal development','time management','emotional intelligence','motivation','communication','social psychology','creativity'] }
};

export const QUIZ_QUESTIONS = [
  { id:'goal', title:'What do you want most from your next read?', sub:'Choose your main priority right now.', options:['Build wealth, career & strategy','Sharpen focus, habits & discipline','Understand psychology & persuasion','Find inner calm & meaning','Explore big ideas in history & science','Upgrade health, sleep & energy'] },
  { id:'challenge', title:'What bottleneck hits you most often?', sub:'We pick books tackling this directly.', options:['Procrastination & distraction','Stress, overthinking or anxiety','People skills & influence','Financial or decision clarity','Burnout & inconsistent routine','Boredom — craving deep perspective'] },
  { id:'style', title:'Which writing style keeps you hooked?', sub:'Pick the format you actually finish.', options:['Practical step-by-step playbook','Story-driven gripping narrative','Research & science-backed insights','Timeless philosophy & aphorisms','Direct, punchy & zero fluff'] },
  { id:'level', title:'How deep is your non-fiction experience?', sub:'Helps skip basics you already know.', options:['Beginner — give me essential classics','Intermediate — skip obvious advice','Veteran reader — rare gems & deep cuts'] },
  { id:'vibe', title:'What commitment feels right?', sub:'Optional: add a favorite book or topic below.', options:['Quick weekend read (under 250 pages)','Comprehensive deep dive','Contrarian & mind-bending','Enduring classic (50+ years old)'], allowNote:true }
];

export const VOICE_OPTIONS = {
  male:[{id:'Orus',label:'Orus — Firm & Commanding'},{id:'Charon',label:'Charon — Informative & Measured'},{id:'Algieba',label:'Algieba — Smooth & Narrative'}],
  female:[{id:'Kore',label:'Kore — Firm & Articulate'},{id:'Aoede',label:'Aoede — Breezy & Warm'},{id:'Despina',label:'Despina — Smooth & Reflective'}]
};

export const GENRES = [
  {id:'self-help',name:'Self-Help & Growth',sub:'Habits, mindset, resilience',accent:'#f59e0b',dark:'#b45309',glow:'rgba(245,158,11,0.2)',font:'"DM Sans",sans-serif',icon:'⚡',subject:'self-help',fallback:'personal development',motif:'bars'},
  {id:'productivity',name:'Productivity & Focus',sub:'Time, systems, deep work',accent:'#facc15',dark:'#ca8a04',glow:'rgba(250,204,21,0.2)',font:'"Outfit",sans-serif',icon:'🎯',subject:'time management',fallback:'productivity habits',motif:'bars'},
  {id:'psychology',name:'Psychology & Behavior',sub:'Cognition, bias, emotion',accent:'#fb7185',dark:'#e11d48',glow:'rgba(251,113,133,0.2)',font:'"Work Sans",sans-serif',icon:'🧠',subject:'psychology',fallback:'behavioral psychology',motif:'orbit'},
  {id:'business',name:'Business & Startups',sub:'Execution, scale, founders',accent:'#fb923c',dark:'#c2410c',glow:'rgba(251,146,60,0.2)',font:'"Montserrat",sans-serif',icon:'🚀',subject:'business',fallback:'entrepreneurship',motif:'grid'},
  {id:'finance',name:'Personal Finance',sub:'Wealth, saving, money',accent:'#10b981',dark:'#047857',glow:'rgba(16,185,129,0.2)',font:'"Libre Baskerville",serif',icon:'💰',subject:'personal finance',fallback:'money management',motif:'bars'},
  {id:'investing',name:'Investing & Markets',sub:'Value, trading, assets',accent:'#22c55e',dark:'#15803d',glow:'rgba(34,197,94,0.2)',font:'"IBM Plex Sans",sans-serif',icon:'📈',subject:'investments',fallback:'stock market investing',motif:'bars'},
  {id:'economics',name:'Economics & Policy',sub:'Macro, trade, incentives',accent:'#2dd4bf',dark:'#0f766e',glow:'rgba(45,212,191,0.2)',font:'"Merriweather",serif',icon:'⚖️',subject:'economics',fallback:'economic theory',motif:'grid'},
  {id:'leadership',name:'Leadership & Strategy',sub:'Power, teams, decisions',accent:'#eab308',dark:'#a16207',glow:'rgba(234,179,8,0.2)',font:'"Syne",sans-serif',icon:'♟️',subject:'leadership',fallback:'strategy management',motif:'grid'},
  {id:'marketing',name:'Marketing & Sales',sub:'Influence, brand, growth',accent:'#f43f5e',dark:'#be123c',glow:'rgba(244,63,94,0.2)',font:'"Montserrat",sans-serif',icon:'📣',subject:'marketing',fallback:'sales persuasion',motif:'orbit'},
  {id:'philosophy',name:'Philosophy & Stoicism',sub:'Ethics, wisdom, meaning',accent:'#34d399',dark:'#059669',glow:'rgba(52,211,153,0.2)',font:'"Cormorant Garamond",serif',icon:'🏛️',subject:'philosophy',fallback:'stoicism ethics',motif:'arch'},
  {id:'history',name:'History & Civilizations',sub:'Empires, wars, eras',accent:'#d97706',dark:'#92400e',glow:'rgba(217,119,6,0.2)',font:'"Playfair Display",serif',icon:'📜',subject:'history',fallback:'world history',motif:'arch'},
  {id:'biography',name:'Biography & Memoir',sub:'Lives, icons, journeys',accent:'#c084fc',dark:'#7e22ce',glow:'rgba(192,132,252,0.2)',font:'"Lora",serif',icon:'👤',subject:'biography',fallback:'autobiography memoir',motif:'arch'},
  {id:'science',name:'Science & Cosmos',sub:'Physics, evolution, space',accent:'#38bdf8',dark:'#0284c7',glow:'rgba(56,189,248,0.2)',font:'"Space Grotesk",sans-serif',icon:'🔬',subject:'science',fallback:'popular science physics',motif:'orbit'},
  {id:'neuroscience',name:'Neuroscience & Brain',sub:'Memory, sleep, dopamine',accent:'#818cf8',dark:'#4338ca',glow:'rgba(129,140,248,0.2)',font:'"Space Grotesk",sans-serif',icon:'🧬',subject:'neuroscience',fallback:'cognitive science brain',motif:'orbit'},
  {id:'technology',name:'Tech, AI & Computing',sub:'Software, future, code',accent:'#06b6d4',dark:'#0e7490',glow:'rgba(6,182,212,0.22)',font:'"JetBrains Mono",monospace',icon:'🤖',subject:'computer science',fallback:'artificial intelligence technology',motif:'grid'},
  {id:'mathematics',name:'Math, Logic & Data',sub:'Probability, models, code',accent:'#60a5fa',dark:'#1d4ed8',glow:'rgba(96,165,250,0.2)',font:'"JetBrains Mono",monospace',icon:'∑',subject:'mathematics',fallback:'statistics probability',motif:'orbit'},
  {id:'health',name:'Health & Longevity',sub:'Fitness, sleep, vitality',accent:'#4ade80',dark:'#16a34a',glow:'rgba(74,222,128,0.2)',font:'"Outfit",sans-serif',icon:'💪',subject:'health',fallback:'fitness longevity',motif:'ripple'},
  {id:'medicine',name:'Medicine & Nutrition',sub:'Diet, biology, healing',accent:'#14b8a6',dark:'#0f766e',glow:'rgba(20,184,166,0.2)',font:'"IBM Plex Sans",sans-serif',icon:'🩺',subject:'medicine',fallback:'nutrition human body',motif:'ripple'},
  {id:'politics',name:'Politics & Geopolitics',sub:'Law, states, diplomacy',accent:'#ef4444',dark:'#b91c1c',glow:'rgba(239,68,68,0.2)',font:'"Libre Baskerville",serif',icon:'🌐',subject:'political science',fallback:'geopolitics government',motif:'arch'},
  {id:'sociology',name:'Sociology & Culture',sub:'Society, tribes, norms',accent:'#a78bfa',dark:'#6d28d9',glow:'rgba(167,139,250,0.2)',font:'"Merriweather",serif',icon:'👥',subject:'sociology',fallback:'anthropology culture',motif:'ripple'},
  {id:'spirituality',name:'Spirituality & Peace',sub:'Mindfulness, inner calm',accent:'#f9a8d4',dark:'#db2777',glow:'rgba(249,168,212,0.2)',font:'"Cormorant Garamond",serif',icon:'🧘',subject:'spirituality',fallback:'meditation mindfulness',motif:'ripple'},
  {id:'communication',name:'Communication & Speech',sub:'Speaking, writing, poise',accent:'#fdba74',dark:'#ea580c',glow:'rgba(253,186,116,0.2)',font:'"DM Sans",sans-serif',icon:'🗣️',subject:'communication',fallback:'public speaking rhetoric',motif:'ripple'},
  {id:'relationships',name:'Relationships & Family',sub:'Love, parenting, empathy',accent:'#f472b6',dark:'#be185d',glow:'rgba(244,114,182,0.2)',font:'"Lora",serif',icon:'🤝',subject:'interpersonal relations',fallback:'parenting relationships',motif:'orbit'},
  {id:'education',name:'Learning & Mastery',sub:'Study, memory, pedagogy',accent:'#67e8f9',dark:'#0891b2',glow:'rgba(103,232,249,0.2)',font:'"Work Sans",sans-serif',icon:'🎓',subject:'education',fallback:'learning memory study',motif:'bars'},
  {id:'creativity',name:'Creativity & Design',sub:'Art, craft, aesthetics',accent:'#e879f9',dark:'#a21caf',glow:'rgba(232,121,249,0.2)',font:'"Syne",sans-serif',icon:'🎨',subject:'design',fallback:'creativity art architecture',motif:'grid'},
  {id:'career',name:'Career & Work',sub:'Skills, craft, negotiation',accent:'#fbbf24',dark:'#b45309',glow:'rgba(251,191,36,0.2)',font:'"IBM Plex Sans",sans-serif',icon:'💼',subject:'career development',fallback:'success work',motif:'bars'},
  {id:'true-crime',name:'True Crime & Law',sub:'Cases, forensics, trials',accent:'#f87171',dark:'#991b1b',glow:'rgba(248,113,133,0.2)',font:'"Merriweather",serif',icon:'🔍',subject:'true crime',fallback:'criminology forensic',motif:'orbit'},
  {id:'travel',name:'Travel & Nature',sub:'Adventure, climate, earth',accent:'#86efac',dark:'#15803d',glow:'rgba(134,239,172,0.2)',font:'"EB Garamond",serif',icon:'🧭',subject:'travel',fallback:'nature environment geography',motif:'arch'},
  {id:'writing',name:'Writing & Literature',sub:'Storytelling, essays, craft',accent:'#fde68a',dark:'#b45309',glow:'rgba(253,230,138,0.2)',font:'"Playfair Display",serif',icon:'✒️',subject:'creative writing',fallback:'literature essays rhetoric',motif:'arch'},
  {id:'sports',name:'Sports & Performance',sub:'Grit, training, mindset',accent:'#38bdf8',dark:'#0369a1',glow:'rgba(56,189,248,0.2)',font:'"Outfit",sans-serif',icon:'🏆',subject:'sports',fallback:'athletic training coaching',motif:'bars'}
];

export const LENS_OPTIONS = [{id:'original',label:'Original'},{id:'eli15',label:'ELI15'},{id:'stoic',label:'Stoic Lens'},{id:'workplace',label:'Workplace'},{id:'story',label:'Story Form'},{id:'hinglish',label:'Hindi / Hinglish'}];

export const CLASSIC_BOOKS = [
  {title:'Atomic Habits',author:'James Clear',genre:'productivity'},{title:'Deep Work',author:'Cal Newport',genre:'productivity'},{title:'Essentialism',author:'Greg McKeown',genre:'productivity'},{title:'Four Thousand Weeks',author:'Oliver Burkeman',genre:'philosophy'},{title:'Meditations',author:'Marcus Aurelius',genre:'philosophy'},{title:'Letters from a Stoic',author:'Seneca',genre:'philosophy'},{title:'Nicomachean Ethics',author:'Aristotle',genre:'philosophy'},{title:'Enchiridion',author:'Epictetus',genre:'philosophy'},{title:"Man's Search for Meaning",author:'Viktor E. Frankl',genre:'philosophy'},{title:'The 48 Laws of Power',author:'Robert Greene',genre:'leadership'},{title:'The Art of War',author:'Sun Tzu',genre:'leadership'},{title:'Principles',author:'Ray Dalio',genre:'leadership'},{title:'Good to Great',author:'Jim Collins',genre:'business'},{title:'Zero to One',author:'Peter Thiel',genre:'business'},{title:'The Lean Startup',author:'Eric Ries',genre:'business'},{title:'The Psychology of Money',author:'Morgan Housel',genre:'finance'},{title:'The Intelligent Investor',author:'Benjamin Graham',genre:'investing'},{title:'Thinking, Fast and Slow',author:'Daniel Kahneman',genre:'psychology'},{title:'Influence',author:'Robert B. Cialdini',genre:'psychology'},{title:'The Laws of Human Nature',author:'Robert Greene',genre:'psychology'},{title:'The Courage to Be Disliked',author:'Ichiro Kishimi',genre:'psychology'},{title:'Antifragile',author:'Nassim Nicholas Taleb',genre:'economics'},{title:'The Black Swan',author:'Nassim Nicholas Taleb',genre:'mathematics'},{title:'Sapiens',author:'Yuval Noah Harari',genre:'history'},{title:'Outlive',author:'Peter Attia',genre:'health'},{title:'Why We Sleep',author:'Matthew Walker',genre:'neuroscience'},{title:'Dopamine Nation',author:'Anna Lembke',genre:'neuroscience'},{title:'Never Split the Difference',author:'Chris Voss',genre:'communication'},{title:'Range',author:'David Epstein',genre:'career'},{title:'Make It Stick',author:'Peter C. Brown',genre:'education'},{title:'The War of Art',author:'Steven Pressfield',genre:'creativity'},{title:'Show Your Work!',author:'Austin Kleon',genre:'creativity'}
];

export const DEBATE_STYLES = [{id:'clash',label:'Classic Clash'},{id:'synthesis',label:'Friendly Synthesis'},{id:'cross',label:'Cross-Examination'},{id:'case',label:'Case Study Duel'},{id:'devil',label:"Devil's Advocate"}];
export const VOICE_PAIRS = [{id:'Orus|Kore',label:'Orus vs. Kore'},{id:'Charon|Aoede',label:'Charon vs. Aoede'},{id:'Algieba|Despina',label:'Algieba vs. Despina'}];
export const DEBATE_TOPICS = ['','How should we use limited time?','Virtue vs. Strategic Power','Systems & habits vs. willpower','Wealth vs. peace of mind','Deep craft vs. broad range'];
export const COUNCIL_PRESETS = [{id:'history',label:'Use My History (+ Favorites)'},{id:'classic',label:'Stoic · Strategist · Scientist'},{id:'wealth',label:'Wealth · Habits · Calm'},{id:'influence',label:'Negotiator · Psychologist · Philosopher'},{id:'health',label:'Longevity · Sleep · Discipline'},{id:'custom',label:'Custom Manual'}];
export const COUNCIL_TONES = [{id:'balanced',label:'Balanced Wisdom'},{id:'blunt',label:'Brutally Honest'},{id:'action',label:'Action Plan'},{id:'socratic',label:'Socratic'}];
export const COUNCIL_DILEMMAS = ['','Should I build a side project after work or chase a faster promotion?','How do I deal with a difficult colleague calmly?','Should I take a calculated career leap now?','How do I reset my routine after burnout?'];

export const GENRE_COMBOS = [
  {id:'combo_stoic_strat',label:'Stoicism × Strategy & Power',genres:['philosophy','leadership'],icon:'⚔️'},
  {id:'combo_psych_fin',label:'Psychology × Personal Finance',genres:['psychology','finance'],icon:'💎'},
  {id:'combo_neuro_prod',label:'Neuroscience × Productivity',genres:['neuroscience','productivity'],icon:'⚡'},
  {id:'combo_hist_econ',label:'History × Economics & Politics',genres:['history','economics','politics'],icon:'🌍'},
  {id:'combo_sci_phil',label:'Science × Philosophy',genres:['science','philosophy'],icon:'🌌'},
  {id:'combo_health_sport',label:'Health × Sports',genres:['health','sports'],icon:'🏃'},
  {id:'combo_comm_lead',label:'Communication × Leadership',genres:['communication','leadership','marketing'],icon:'🎙️'},
  {id:'combo_tech_creat',label:'Tech & AI × Creativity',genres:['technology','creativity'],icon:'🔮'},
  {id:'combo_spirit_rel',label:'Spirituality × Relationships',genres:['spirituality','psychology','relationships'],icon:'🕊️'},
  {id:'combo_math_inv',label:'Math × Investing',genres:['mathematics','investing'],icon:'📐'},
  {id:'combo_career_edu',label:'Career × Learning',genres:['career','education','writing'],icon:'✍️'},
  {id:'combo_vault_mix',label:'My Vault × Collision',genres:['__vault__'],icon:'✨'}
];

export const GENRE_CONCEPTS = {
  'self-help':['Identity Shift','Compound Gains','Internal Locus','Radical Ownership','Emotional Agility'],
  'productivity':['Deep Work','Time Blocking','Essentialism','Two-Minute Rule','Batching Tasks'],
  'psychology':['System 1 Bias','Social Proof','Loss Aversion','Cognitive Reframing','Status Games'],
  'business':['Zero to One','Product-Market Fit','Flywheel Effect','Unit Economics','Founder Grit'],
  'finance':['Margin of Safety','Savings Rate','Enough Point','Compounding Time','Lifestyle Creep'],
  'investing':['Circle of Competence','Intrinsic Value','Mr. Market','Asymmetric Bets','Mean Reversion'],
  'economics':['Incentive Alignment','Second-Order Effects','Comparative Advantage','Opportunity Cost','Creative Destruction'],
  'leadership':['Dichotomy of Power','Extreme Ownership','Radical Candor','Strategic Restraint','Decentralized Trust'],
  'marketing':['Story Hook','Scarcity Trigger','Brand Positioning','Category Creation','Word of Mouth'],
  'philosophy':['Dichotomy of Control','Amor Fati','Golden Mean','Memento Mori','Eudaimonia'],
  'history':['Lindy Effect','Institutional Memory','Empire Cycles','Technological Leaps','Shared Myths'],
  'biography':['Crucible Moments','Obsessive Craft','Mentorship Loops','Late Bloomers','Contrarian Bets'],
  'science':['First Principles','Emergent Systems','Entropy Arrow','Evolutionary Fit','Falsifiability'],
  'neuroscience':['Dopamine Baseline','Sleep Consolidation','Neuroplasticity','Amygdala Hijack','Circadian Anchor'],
  'technology':['Network Effects',"Moore's Scaling",'Feedback Loops','API Leverage','Automation Moat'],
  'mathematics':['Bayes Updating','Fat Tails','Power Laws','Regression to Mean','Expected Value'],
  'health':['Zone 2 Cardio','Grip Strength','Metabolic Health','Sleep Debt','Progressive Overload'],
  'medicine':['Preventive Screening','Inflammation Load','Protein Threshold','Microbiome Balance','Evidence Hierarchy'],
  'politics':['Realpolitik','Game Theory','Institutional Checks','Soft Power','Coalition Math'],
  'sociology':['Dunbar Number','Mimetic Desire','Overton Window','Tribal Signaling','Social Capital'],
  'spirituality':['Present Moment','Non-Attachment','Witness Mind',"Beginner's Mind",'Stillness Practice'],
  'communication':['Tactical Empathy','Mirroring','Story Arc','Calibrated Questions','Steelmanning'],
  'relationships':['Bids for Connection','Secure Attachment','Task Separation','Repair Attempts','Active Listening'],
  'education':['Active Recall','Spaced Repetition','Interleaving','Feynman Technique','Desirable Difficulty'],
  'creativity':['Creative Resistance','Steal Like Artist','Constraint Fuel','Rapid Prototyping','Taste Gap'],
  'career':['Career Capital','Rare & Valuable','So Good Rule','Barbell Skills','Negotiation Leverage'],
  'true-crime':['Confirmation Bias','Chain of Custody','Behavioral Profiling','Burden of Proof','Systemic Blindspot'],
  'travel':['Cultural Relativity','Ecological Niche','Deep Observation','Slow Exploration','Geographic Destiny'],
  'writing':["Show Don't Tell",'Kill Your Darlings','Rhythm & Cadence','Clear Thesis','Revision Loop'],
  'sports':['Deliberate Practice','Deload Recovery','Flow Channel','Visualization','Process over Score']
};

export const CARD_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ hook_tag:{type:'STRING'}, title:{type:'STRING'}, voice_style:{type:'STRING'}, content:{type:'STRING'} }, required:['hook_tag','title','voice_style','content'] } };
export const SINGLE_CARD_SCHEMA = { type:'OBJECT', properties:{ hook_tag:{type:'STRING'}, title:{type:'STRING'}, voice_style:{type:'STRING'}, content:{type:'STRING'} }, required:['hook_tag','title','voice_style','content'] };
export const CONTRA_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ topic:{type:'STRING'}, book_a_view:{type:'STRING'}, book_b_view:{type:'STRING'}, when_to_pick:{type:'STRING'} }, required:['topic','book_a_view','book_b_view','when_to_pick'] } };
export const MINDMAP_SCHEMA = { type:'OBJECT', properties:{ center:{type:'STRING'}, thesis:{type:'STRING'}, branches:{ type:'ARRAY', items:{ type:'OBJECT', properties:{ label:{type:'STRING'}, summary:{type:'STRING'}, chapter_ref:{type:'STRING'}, nodes:{ type:'ARRAY', items:{type:'STRING'} } }, required:['label','nodes'] } } }, required:['center','branches'] };
export const TOC_SCHEMA = { type:'OBJECT', properties:{ overview_title:{type:'STRING'}, overview_voice:{type:'STRING'}, overview:{type:'STRING'}, backbone:{ type:'OBJECT', properties:{ problem:{type:'STRING'}, claim:{type:'STRING'}, proof:{type:'STRING'}, conclusion:{type:'STRING'} }, required:['problem','claim','proof','conclusion'] }, chapters:{ type:'ARRAY', items:{ type:'OBJECT', properties:{ num:{type:'INTEGER'}, title:{type:'STRING'} }, required:['num','title'] } }, synthesis_title:{type:'STRING'}, synthesis_voice:{type:'STRING'}, synthesis:{type:'STRING'}, steelman:{type:'STRING'}, audit_questions:{ type:'ARRAY', items:{type:'STRING'} } }, required:['overview_title','overview_voice','overview','chapters','synthesis_title','synthesis_voice','synthesis'] };
export const CHAPTER_BATCH_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ hook_tag:{type:'STRING'}, title:{type:'STRING'}, voice_style:{type:'STRING'}, content:{type:'STRING'}, logic_bridge:{type:'STRING'}, misapplication:{type:'STRING'}, evidence_tag:{type:'STRING'}, checkpoint_q:{type:'STRING'}, checkpoint_a:{type:'STRING'}, diagram_nodes:{ type:'ARRAY', items:{type:'STRING'} } }, required:['title','content'] } };
export const CASES_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ title:{type:'STRING'}, category:{type:'STRING'}, chapter_ref:{type:'STRING'}, evidence_tag:{type:'STRING'}, surprise_score:{type:'INTEGER'}, setup:{type:'STRING'}, turning_point:{type:'STRING'}, outcome:{type:'STRING'}, moral:{type:'STRING'}, mirror_case:{type:'STRING'} }, required:['title','category','setup','turning_point','outcome','moral'] } };
export const CHEAT_SCHEMA = { type:'OBJECT', properties:{ thesis:{type:'STRING'}, core_formula:{type:'STRING'}, golden_rules:{type:'ARRAY',items:{type:'STRING'}}, myths_broken:{type:'ARRAY',items:{type:'STRING'}}, best_paired:{type:'STRING'}, skip_if:{type:'STRING'} }, required:['thesis','core_formula','golden_rules','myths_broken','best_paired','skip_if'] };
export const DRILL_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ book:{type:'STRING'}, claim:{type:'STRING'}, is_true:{type:'BOOLEAN'}, why:{type:'STRING'} }, required:['book','claim','is_true','why'] } };
export const QUIZ_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ title:{type:'STRING'}, author:{type:'STRING'}, genre:{type:'STRING'}, match_score:{type:'INTEGER'}, why_it_fits:{type:'STRING'}, first_takeaway:{type:'STRING'} }, required:['title','author','genre','match_score','why_it_fits','first_takeaway'] } };
export const DEBATE_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ round:{type:'INTEGER'}, speaker:{type:'STRING'}, book:{type:'STRING'}, tag:{type:'STRING'}, argument:{type:'STRING'} }, required:['round','speaker','book','tag','argument'] } };
export const COUNCIL_SCHEMA = { type:'OBJECT', properties:{ seats:{ type:'ARRAY', items:{ type:'OBJECT', properties:{ author:{type:'STRING'}, book:{type:'STRING'}, stance:{type:'STRING'}, advice:{type:'STRING'}, risk_to_watch:{type:'STRING'} }, required:['author','book','stance','advice','risk_to_watch'] } }, consensus:{type:'STRING'}, first_step:{type:'STRING'} }, required:['seats','consensus','first_step'] };
export const PRACTICE_SCHEMA = { type:'OBJECT', properties:{ scenario:{type:'STRING'}, options:{ type:'ARRAY', items:{ type:'OBJECT', properties:{ label:{type:'STRING'}, is_best:{type:'BOOLEAN'}, feedback:{type:'STRING'}, bias_or_principle:{type:'STRING'} }, required:['label','is_best','feedback','bias_or_principle'] } }, takeaway:{type:'STRING'} }, required:['scenario','options','takeaway'] };
export const LENS_SCHEMA = { type:'OBJECT', properties:{ title:{type:'STRING'}, content:{type:'STRING'} }, required:['title','content'] };
export const TEACH_SCHEMA = { type:'OBJECT', properties:{ score:{type:'INTEGER'}, nailed:{type:'STRING'}, missing_link:{type:'STRING'}, sharper_version:{type:'STRING'} }, required:['score','nailed','missing_link','sharper_version'] };
export const GLOSSARY_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ term:{type:'STRING'}, definition:{type:'STRING'} }, required:['term','definition'] } };
export const LINEAGE_SCHEMA = { type:'OBJECT', properties:{ before:{type:'OBJECT',properties:{title:{type:'STRING'},author:{type:'STRING'},why:{type:'STRING'}},required:['title','author','why']}, next:{type:'OBJECT',properties:{title:{type:'STRING'},author:{type:'STRING'},why:{type:'STRING'}},required:['title','author','why']} }, required:['before','next'] };
export const COMPARE_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ dimension:{type:'STRING'}, values:{type:'ARRAY',items:{type:'STRING'}} }, required:['dimension','values'] } };
export const BILINGUAL_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ en:{type:'STRING'}, hi:{type:'STRING'} }, required:['en','hi'] } };
export const REALITY_SCHEMA = { type:'OBJECT', properties:{ aged_well:{type:'STRING'}, outdated_or_debated:{type:'STRING'}, modern_rule:{type:'STRING'} }, required:['aged_well','outdated_or_debated','modern_rule'] };
export const MASHUP_SCHEMA = { type:'ARRAY', items:{ type:'OBJECT', properties:{ title:{type:'STRING'}, author:{type:'STRING'}, bridge:{type:'STRING'} }, required:['title','author','bridge'] } };
