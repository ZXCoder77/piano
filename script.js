const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const notes = [
    { name: 'C', type: 'white' },
    { name: 'C#', type: 'black' },
    { name: 'D', type: 'white' },
    { name: 'D#', type: 'black' },
    { name: 'E', type: 'white' },
    { name: 'F', type: 'white' },
    { name: 'F#', type: 'black' },
    { name: 'G', type: 'white' },
    { name: 'G#', type: 'black' },
    { name: 'A', type: 'white' },
    { name: 'A#', type: 'black' },
    { name: 'B', type: 'white' }
];

const startOctave = 3;
const numOctaves = 3;

const piano = document.getElementById('piano');

function getFrequency(noteName, octave) {
    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const noteIndex = noteNames.indexOf(noteName);
    // Offset relative to A4 (440Hz), A is index 9, Octave 4
    const stepsFromA4 = (octave - 4) * 12 + (noteIndex - 9);
    return 440 * Math.pow(2, stepsFromA4 / 12);
}

function playNote(frequency) {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    // Create oscillators
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    // Second oscillator for harmonic richness
    const osc2 = audioCtx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = frequency;
    
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    
    // Sound envelope (ADSR style)
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.6, audioCtx.currentTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
    
    oscillator.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    osc2.start();
    
    // Clean up
    oscillator.stop(audioCtx.currentTime + 1.5);
    osc2.stop(audioCtx.currentTime + 1.5);
}

// Generate the piano keys
for (let i = 0; i < numOctaves; i++) {
    const currentOctave = startOctave + i;
    
    notes.forEach(note => {
        const key = document.createElement('div');
        key.className = `key ${note.type}`;
        
        // Add note labels to the white keys
        if (note.type === 'white') {
            const label = document.createElement('span');
            label.innerText = note.name + currentOctave;
            key.appendChild(label);
        }
        
        const frequency = getFrequency(note.name, currentOctave);
        
        // Interaction logic
        const triggerNote = (e) => {
            if (e && e.type.includes('mouse') && e.button !== 0) return; // Only left-click
            if (e) e.preventDefault();
            playNote(frequency);
            key.classList.add('active');
        };
        
        const releaseNote = () => {
            key.classList.remove('active');
        };
        
        // Mouse Tracking
        key.addEventListener('mousedown', triggerNote);
        key.addEventListener('mouseup', releaseNote);
        key.addEventListener('mouseleave', releaseNote);
        
        // Touch Tracking
        key.addEventListener('touchstart', triggerNote, { passive: false });
        key.addEventListener('touchend', releaseNote);
        key.addEventListener('touchcancel', releaseNote);
        
        piano.appendChild(key);
    });
}
