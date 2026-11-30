// Pokédex framing for Aryan's entry. Facts come from data.js / the resume corpus.
export const entry = {
 number: '0001',
 name: 'Aryan Parab',
 category: 'Builder Pokémon',
 types: ['Software Engineer'],
 stats: [
  ['Currently', 'GenAI SWE Intern · Cadence'],
  ['Likes', 'Building'],
  ['Based in', 'Los Angeles, CA'],
 ],
 // Pokédex-style entry, written from the résumé: a short lead, then three scannable notes.
 lead: 'A builder by nature. It turns messy problems into working AI systems — and doesn’t stop until they’re reliable.',
 notes: [
  ['Now', 'Building agents at Cadence that write, run and repair their own QA tests.'],
  ['Before', 'LLM evaluation research at USC · data pipelines at Deloitte.'],
  ['Known for', 'Two hackathon wins and a 4.0 at USC.'],
 ],
};

export const highlights = [
 ['Winner', 'USC Claude AI Hackathon ’25'],
 ['Winner', 'USC ACM Hackathon ’26'],
 ['4.0 / 4.0', 'Graduate GPA, USC'],
 ['Certified', 'AWS Solutions Architect · Microsoft PL-300'],
];

export const education = [
 {name: 'University of Southern California', degree: 'M.S. Computer Science', dates: 'Jan 2025 — Dec 2026', score: 'GPA 4.0 / 4.0', place: 'Los Angeles'},
 {name: 'Thadomal Shahani Engineering College', degree: 'B.E. Computer Engineering', dates: 'Aug 2019 — May 2023', score: 'GPA 9.1 / 10', place: 'Mumbai'},
];

export const coursework = ['Deep Learning and Its Applications', 'Information Retrieval and Search Engines', 'Analysis of Algorithms', 'Operating Systems', 'Modern Database Architecture', 'Web Development', 'Robotics', 'Game Development'];

export const nav = [['experience', 'Experience'], ['projects', 'Projects'], ['skills', 'Skills'], ['about', 'About'], ['contact', 'Contact']];
