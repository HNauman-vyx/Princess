import { AnniversaryContent } from '../types/game';

/**
 * ============================================================================
 * CENTRAL EDITABLE CONTENT FILE — OUR LITTLE WORLD (CHAPTER 09)
 * ============================================================================
 * Edit all titles, messages, photo paths, captions, collectibles, companion
 * dialogue, and the final anniversary letter right here without touching the
 * 3D game engine or UI components.
 *
 * PHOTO INSTRUCTIONS:
 * 1. Drop your personal photos into: public/photos/
 *    (for example: public/photos/photo1.jpg, photo2.jpg, photo3.jpg...)
 * 2. Add or edit entries in `photos` below. You can add as many photos as
 *    you want — the gallery automatically supports any number of photos!
 * ============================================================================
 */
export const ANNIVERSARY_DATA: AnniversaryContent = {
  hero: {
    title: 'OUR LITTLE WORLD',
    subtitle: 'A little adventure made with love.',
    description: '9 months. Countless memories. And a whole world waiting for you.',
    enterButton: 'ENTER OUR WORLD'
  },

  shoreSign: {
    title: 'OUR LITTLE WORLD',
    subtitle: 'Chapter 09 — Nine Months of Us'
  },

  welcomeMessage:
    'I made this little world just for you. Every place has something special waiting for you. Ready to explore?',

  checkpoints: [
    {
      id: 'shore',
      stopNumber: 1,
      title: 'The Starting Shore',
      subtitle: 'Chapter 09 — Nine Months of Us',
      message:
        'I made this little world just for you. Every place along this island holds a piece of our story over these nine months. Take your time, follow the sunlit path, and see what is waiting ahead. Ready to explore?',
      buttonLabel: 'START JOURNEY',
      position: [0, 29],
      interactRadius: 4.2,
      moodColor: '#22d3ee'
    },
    {
      id: 'storm',
      stopNumber: 2,
      title: 'The November Storm',
      subtitle: 'Through the Clouds Together',
      message:
        "November wasn't easy for us at the beginning. There were difficult moments, emotions and things we both had to understand. But I don't want us to remember this month only for its difficult days. I want us to remember how we kept trying, how we started understanding each other better and how things slowly began getting brighter.",
      buttonLabel: 'Keep Walking',
      position: [-14, 10],
      interactRadius: 4.2,
      moodColor: '#93c5fd'
    },
    {
      id: 'bridge',
      stopNumber: 3,
      title: 'The Little Bridge',
      subtitle: 'Meeting in the Middle',
      message:
        'Every relationship has things to learn. What matters to me is that we keep listening, understanding and making things better together. Crossing this little bridge reminds me that patience and honesty can carry us gently from hard days to brighter ones.',
      buttonLabel: 'Cross Forward',
      position: [0, -2],
      interactRadius: 4.5,
      moodColor: '#fbbf24'
    },
    {
      id: 'memories',
      stopNumber: 4,
      title: 'Our Little Memories',
      subtitle: 'Moments Frozen in Warmth',
      message: 'Tap through a few of my favorite moments with you.',
      buttonLabel: 'Open Gallery',
      position: [13, -15],
      interactRadius: 4.5,
      moodColor: '#f472b6'
    },
    {
      id: 'garden',
      stopNumber: 5,
      title: 'The Garden of Better Days',
      subtitle: 'Growing Brighter, Inshallah',
      message:
        "Look how much brighter things can become. We aren't perfect, and we don't need to be. I just want us to continue growing, learning and making more beautiful memories together. And Inshallah, there are even better days ahead.",
      buttonLabel: 'Continue to the Sanctuary',
      position: [2, -29],
      interactRadius: 4.6,
      moodColor: '#4ade80'
    },
    {
      id: 'monument',
      stopNumber: 6,
      title: 'Our Anniversary Destination',
      subtitle: 'Nine Months of Us',
      message: 'You reached the heart of our little island.',
      buttonLabel: 'Celebrate',
      position: [0, -44],
      interactRadius: 5.0,
      moodColor: '#fb7185'
    }
  ],

  // Add or remove as many photos as you like! Put the image files in public/photos/
  photos: [
    {
      id: 'memory-1',
      src: '/photos/photo1.jpg',
      caption: '[Placeholder Caption 1 — e.g. Our Favorite Smile]',
      dateLabel: 'Early Days',
      description:
        '[Replace /photos/photo1.jpg and write a short personal memory here.]'
    },
    {
      id: 'memory-2',
      src: '/photos/photo2.jpg',
      caption: '[Placeholder Caption 2 — e.g. A Little Adventure Together]',
      dateLabel: 'Halfway There',
      description:
        '[Replace /photos/photo2.jpg and describe what made this moment special.]'
    },
    {
      id: 'memory-3',
      src: '/photos/photo3.jpg',
      caption: '[Placeholder Caption 3 — e.g. Brighter Days Ahead]',
      dateLabel: 'Chapter 09',
      description:
        '[Replace /photos/photo3.jpg with your favorite recent photo together.]'
    }
  ],

  // Nine optional glowing collectibles representing each month together
  collectibles: [
    { id: 1, monthLabel: 'Month 01', title: 'The First Spark', position: [2.4, 24.5] },
    { id: 2, monthLabel: 'Month 02', title: 'Late Night Talks', position: [-6.5, 19] },
    { id: 3, monthLabel: 'Month 03', title: 'Little Laughs', position: [-12.5, 13.5] },
    { id: 4, monthLabel: 'Month 04', title: 'Warm Comfort', position: [-7.5, 4.2] },
    { id: 5, monthLabel: 'Month 05', title: 'Patience & Care', position: [4.8, -5.8] },
    { id: 6, monthLabel: 'Month 06', title: 'Halfway Together', position: [11.2, -10.8] },
    { id: 7, monthLabel: 'Month 07', title: 'Learning & Listening', position: [9.2, -21] },
    { id: 8, monthLabel: 'Month 08', title: 'Brighter Mornings', position: [4.2, -26.2] },
    { id: 9, monthLabel: 'Month 09', title: 'Nine Months of Us', position: [0, -36.8] }
  ],

  companions: [
    {
      id: 'mimi',
      name: 'Mimi',
      species: 'cat',
      position: [-3.4, 21.8],
      facingYaw: 0.45,
      lines: [
        "Heyyy! You're here!",
        "There's something waiting for you ahead!",
        'Follow the glowing path, little explorer!'
      ]
    },
    {
      id: 'biscuit',
      name: 'Biscuit',
      species: 'puppy',
      position: [7.8, -20.5],
      facingYaw: -0.65,
      lines: [
        'One more little memory to discover!',
        'The garden ahead is glowing just for you!',
        'Woof! Almost at the sanctuary!'
      ]
    }
  ],

  finale: {
    heading: 'HAPPY 9 MONTHS, MY LOVE ❤️',
    subheading: 'Thank you for walking through every chapter with me.',
    readLetterButton: 'READ OUR LITTLE LETTER',
    allCollectedNote:
      'You gathered all 9 months along the way — the sanctuary shines brighter because of every moment with you ✨',
    partialCollectedNote:
      'Every step we took brought us here together.',
    letterTitle: 'A Little Letter For You',
    finalLetter: `My love,

Nine months together.

When I think about everything we have shared so far, I realize it isn't only the easy, sunny days that make us special — it's how we keep showing up for each other even when things feel heavy.

The start of November tested us. There were moments of frustration, quiet sadness, and lessons we both needed time to understand. Thank you for not giving up on us, and thank you for letting us slow down, listen, and begin healing.

Things are already feeling warmer and lighter, and I am so grateful for every gentle step forward we are taking. Inshallah, our best days, biggest laughs, and happiest memories are still waiting ahead of us.

Happy 9th month anniversary. Thank you for being in my little world.

With all my love,
[Your Name]`,
    closingTagline: 'OUR STORY IS STILL UNFOLDING...',
    replayButton: 'Replay Journey'
  }
};
