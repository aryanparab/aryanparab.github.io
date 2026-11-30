// Pokédex framing for Aryan's entry. Facts come from data.js / the resume corpus.
export const entry = {
 number: '0001',
 name: 'Aryan Parab',
 category: 'Builder Pokémon',
 types: ['Software Engineer'],
 stats: [
  ['Currently', 'GenAI SWE Intern · Cadence'],
  ['Likes', 'Building'],
  ['Based in', 'San Jose, CA'],
 ],
 // Pokédex-style entry, written from the résumé: a short lead, then three scannable notes.
 lead: 'A builder by nature. It turns messy problems into working AI systems — and doesn’t stop until they’re reliable.',
 notes: [
  ['Now', 'Building QA-test, security and Jira automation agents at Cadence · LLM evaluation research at USC Marshall.'],
  ['Next', 'M.S. CS at USC in December 2026 · open to full-time roles from January 2027.'],
  ['Known for', 'Two hackathon wins and a 3.85 GPA at USC.'],
 ],
};

export const highlights = [
 ['Winner', 'USC Claude AI Hackathon ’25'],
 ['Winner', 'USC ACM Hackathon ’26'],
 ['3.85 / 4.0', 'Graduate GPA, USC'],
];

export const education = [
 {name: 'University of Southern California', degree: 'M.S. Computer Science', dates: 'Jan 2025 — Dec 2026', score: 'GPA 3.85 / 4.0', place: 'Los Angeles'},
 {name: 'Thadomal Shahani Engineering College', degree: 'B.E. Computer Engineering', dates: 'Aug 2019 — May 2023', score: 'GPA 9.1 / 10', place: 'Mumbai'},
];

export const coursework = ['Deep Learning and Its Applications', 'Information Retrieval and Search Engines', 'Analysis of Algorithms', 'Operating Systems', 'Modern Database Architecture', 'Web Development', 'Robotics', 'Game Development'];

export const nav = [['experience', 'Experience'], ['projects', 'Projects'], ['skills', 'Skills'], ['about', 'About'], ['contact', 'Contact']];
