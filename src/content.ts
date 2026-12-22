export const content = {
  name: 'Ameswar R I',
  tagline: 'My life, as a save file in progress.',
  crystals: ['Student: saved', "Master's in Japan: unfinished", 'Gameplay programmer: unfinished'],
  about: "I'm a 2nd-year BE CSE student at Dhanalakshmi Srinivasan College of Engineering, starting my 4th semester. My CGPA is 9.0.",
  goal: "I want to be a gameplay programmer at a company like Capcom. I'm trying for the MEXT scholarship to do a master's in computer graphics in Japan.",
  skills: [
    { id: 'cpp', name: 'C++', parent: '', note: 'My main language. I am far stronger in it than in Python.' },
    { id: 'gl', name: 'OpenGL', parent: 'cpp', note: 'I built a reusable environment that handles header and CMake setup.' },
    { id: 'sfml', name: 'SFML', parent: 'cpp', note: 'Part of my toolkit.' },
    { id: 'py', name: 'Python', parent: '', note: 'Intermediate, at project level.' },
  ],
  projectsNote: 'These projects are where I am so far, not my limit.',
  projects: [
    { title: 'Jenna', summary: 'A fully local voice assistant that operates my PC.', details: [
      'Controls Spotify and runs Google searches.', 'Built with Python, LM Studio, Whisper distil small and Kokoro.',
      'Has a wake word, and voice commands to load or unload the model with full or partial GPU offload.',
      'I built it in 4 days without AI assistance.', 'Next: lower latency and more tokens/sec.'] },
    { title: 'Rental Hub', summary: 'Renting out unused items, priced by the hour.', details: [
      'Renters send requests; only owners can edit the shared booking calendar.', 'MongoDB backend.',
      'All displayed features worked. It is not online now.'] },
    { title: 'OpenGL environment', summary: 'A reusable starting point for my OpenGL work.', details: ['Handles header and CMake setup.'] },
  ],
  japanese: 'I have learned hiragana and katakana and I am starting kanji. I understand basic sentences and the intent of some complex ones.',
  learned: ['あ', 'い', 'う', 'ア', 'カ', 'サ'],
  learning: ['字', '学', '本'], // sample kanji: edit to match what you study
  languages: ['English', 'Hindi', 'Malayalam', 'Tamil', 'Japanese (learning)'],
  hobbies: ['[PLACEHOLDER: hobby 1]', '[PLACEHOLDER: hobby 2]', '[PLACEHOLDER: hobby 3]'],
  email: 'Ameswarri@gmail.com',
}
