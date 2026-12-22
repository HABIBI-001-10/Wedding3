/**
 * THE ETERNAL VOW — Central Wedding Configuration
 *
 * Replace the demonstration values below with your actual wedding details,
 * story milestones, venue coordinates, and photographic assets.
 * No component logic needs to be altered to personalize the experience.
 */

export interface TimelineMilestone {
  id: string;
  era: string;
  dateLabel: string;
  title: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  srcBase: string;
  alt: string;
  caption: string;
  chapterNote: string;
  layout: 'wide' | 'portrait' | 'offset-left' | 'offset-right';
  aspectRatio: string;
}

export interface WeddingConfig {
  conceptName: string;
  couple: {
    groomFirstName: string;
    groomFullName: string;
    groomTitle: string;
    groomMonogram: string;
    brideFirstName: string;
    brideFullName: string;
    brideTitle: string;
    brideMonogram: string;
    signatureLine: string;
    isDemoData: boolean;
  };
  event: {
    /** ISO calendar date YYYY-MM-DD */
    dateISO: string;
    /** 24h local ceremony time HH:MM:SS */
    ceremonyTime24: string;
    /** Duration in hours for calendar export */
    durationHours: number;
    /** Valid IANA timezone identifier, e.g. 'Europe/London' */
    timezone: string;
    displayDate: string;
    ceremonyTimeDisplay: string;
    venueName: string;
    venueAddress: string;
    receptionDetails: string;
    dressCode: string;
    googleMapsUrl: string;
    calendarTitle: string;
    calendarDescription: string;
  };
  story: {
    introLines: [string, string];
    heroTagline: string;
    heroScrollCue: string;
    chapterOne: {
      eyebrow: string;
      title: string;
      quote: string;
      brideNote: string;
      groomNote: string;
      demoCaption: string;
    };
    chapterTwo: {
      eyebrow: string;
      title: string;
      paragraphs: string[];
      milestones: TimelineMilestone[];
    };
    chapterThree: {
      eyebrow: string;
      title: string;
      invitationLead: string;
      invitationBody: string;
    };
    chapterFour: {
      eyebrow: string;
      title: string;
      countdownHeading: string;
    };
    chapterFive: {
      eyebrow: string;
      title: string;
      subtitle: string;
    };
    chapterSix: {
      eyebrow: string;
      title: string;
      subtitle: string;
    };
    finalChapter: {
      lines: [string, string];
      closingLine: string;
    };
  };
  gallery: GalleryItem[];
  rsvp: {
    localStorageKey: string;
    maxGuests: number;
    demoNotice: string;
    confirmationHeading: string;
    confirmationNote: string;
  };
  audio: {
    labelPlay: string;
    labelMute: string;
    masterVolume: number;
  };
  theme: {
    colors: {
      antiqueIvory: string;
      champagneGold: string;
      crimsonRose: string;
      deepForestGreen: string;
      weatheredSilver: string;
      warmEarth: string;
      midnightCharcoal: string;
      parchmentBeige: string;
    };
  };
}

export const weddingConfig: WeddingConfig = {
  conceptName: 'The Eternal Vow',
  couple: {
    // Demonstration placeholder names — replace freely
    groomFirstName: 'Alistair',
    groomFullName: 'Alistair Vance',
    groomTitle: 'The Knight of the Crimson Field',
    groomMonogram: 'A',
    brideFirstName: 'Isolde',
    brideFullName: 'Isolde Moreau',
    brideTitle: 'Lady of the Ivory Dawn',
    brideMonogram: 'I',
    signatureLine: 'Alistair & Isolde',
    isDemoData: true,
  },
  event: {
    // Configurable wedding date & timezone
    dateISO: '2027-09-18',
    ceremonyTime24: '16:00:00',
    durationHours: 6,
    timezone: 'Europe/London',
    displayDate: 'Saturday, the Eighteenth of September · MMXXVII',
    ceremonyTimeDisplay: 'Four O’Clock in the Afternoon',
    venueName: 'Ravenscroft Abbey & Rose Courtyard',
    venueAddress: '14 Sovereign’s Way, Cotswold Vale, Gloucestershire GL54 1EV',
    receptionDetails:
      'Candlelit banquet, chamber strings, and twilight dancing in the Great Stone Hall from six in the evening.',
    dressCode:
      'Black Tie or Historical Evening Attire · Antique Ivory, Forest Green, Charcoal, and Muted Gold',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Cotswolds+Gloucestershire+United+Kingdom',
    calendarTitle: 'The Eternal Vow — Wedding of Alistair & Isolde',
    calendarDescription:
      'Ceremony at Ravenscroft Abbey & Rose Courtyard followed by the candlelit banquet.',
  },
  story: {
    introLines: [
      'Every soul has a story.',
      'And some stories are written by destiny.',
    ],
    heroTagline: 'Two souls. One destiny. An eternal vow.',
    heroScrollCue: '',
    chapterOne: {
      eyebrow: 'Chapter I · The Beginning',
      title: 'The Quiet Horizon',
      quote: 'Before our paths crossed, the world was simply waiting.',
      brideNote:
        'In stillness and golden morning light, grace takes root long before it is ever named.',
      groomNote:
        'Strength forged in solitude learns patience from the wind and devotion from a single rose.',
      demoCaption:
        'Replaceable demonstration portraits — designed for natural editorial photography.',
    },
    chapterTwo: {
      eyebrow: 'Chapter II · When Destiny Met Love',
      title: 'Converging Paths',
      paragraphs: [
        'Among a thousand paths, ours found each other.',
        'Among countless moments, one changed everything.',
        'And from that moment, forever began.',
      ],
      milestones: [
        {
          id: 'first-glimpse',
          era: 'Autumn',
          dateLabel: 'October · Year I',
          title: 'The First Passing',
          description:
            'Two unfamiliar roads crossed beneath late golden light, leaving behind an unspoken stillness.',
        },
        {
          id: 'garden-walk',
          era: 'Spring',
          dateLabel: 'May · Year II',
          title: 'The Wildflower Garden',
          description:
            'A quiet walk through stone arches and wildflowers turned passing acquaintance into shared certainty.',
        },
        {
          id: 'crimson-rose',
          era: 'Winter',
          dateLabel: 'December · Year III',
          title: 'The Single Rose',
          description:
            'Beneath a frost-silvered sky, one vow was whispered softly enough for only the wind to carry.',
        },
      ],
    },
    chapterThree: {
      eyebrow: 'Chapter III · The Promise',
      title: 'Through the Stone Archway',
      invitationLead:
        'Together with our families, we invite you to witness the beginning of our forever.',
      invitationBody:
        'Beneath ancient stone and climbing roses, two lives become one enduring house.',
    },
    chapterFour: {
      eyebrow: 'Chapter IV · The Wedding',
      title: 'Chronicle of the Day',
      countdownHeading: 'Until the Vows Are Spoken',
    },
    chapterFive: {
      eyebrow: 'Chapter V · Memories',
      title: 'Suspended in Time',
      subtitle:
        'Quiet frames gathered along the road that brought us here.',
    },
    chapterSix: {
      eyebrow: 'Chapter VI · Be Our Guest',
      title: 'In the Sunlit Cloister',
      subtitle:
        'Inscribe your attendance upon the guest ledger before the autumn equinox.',
    },
    finalChapter: {
      lines: ['Not the end of a story.', 'But the beginning of forever.'],
      closingLine: 'With love, we await your presence.',
    },
  },
  gallery: [
    {
      id: 'mem-rose',
      srcBase: 'gallery-1-rose',
      alt: 'Dew-kissed crimson rose with detailed overlapping petals illuminated in soft morning light',
      caption: 'A single crimson rose — carried across seasons until it found its keeper.',
      chapterNote: 'Plate I · Devotion',
      layout: 'wide',
      aspectRatio: '16 / 10',
    },
    {
      id: 'mem-ramparts',
      srcBase: 'gallery-2-ramparts',
      alt: 'Couple in medieval attire walking together along sunlit stone castle ramparts',
      caption: 'Morning light along the outer stone walk, where silence needed no translation.',
      chapterNote: 'Plate II · Solitude Shared',
      layout: 'portrait',
      aspectRatio: '3 / 4',
    },
    {
      id: 'mem-horse',
      srcBase: 'gallery-3-horse',
      alt: 'Crimson roses and green leaves glowing in warm golden morning sunlight',
      caption: 'Morning sunlight breaking through crimson rose petals in the garden.',
      chapterNote: 'Plate III · Morning Light',
      layout: 'offset-right',
      aspectRatio: '4 / 3',
    },
    {
      id: 'mem-courtyard',
      srcBase: 'gallery-4-courtyard',
      alt: 'Vibrant red poppies swaying in lush green meadow grass beneath a clear blue sky',
      caption: 'Crimson blooms beneath a clear morning sky.',
      chapterNote: 'Plate IV · Open Sky',
      layout: 'offset-left',
      aspectRatio: '4 / 5',
    },
    {
      id: 'mem-seal',
      srcBase: 'gallery-5-seal',
      alt: 'Sunlit limestone cloister banquet table dressed in ivory linen and fresh red roses',
      caption: 'Warm morning light across limestone arches, ivory linen, and crimson roses.',
      chapterNote: 'Plate V · The Cloister',
      layout: 'wide',
      aspectRatio: '16 / 9',
    },
  ],
  rsvp: {
    localStorageKey: 'eternal-vow-rsvp-ledger-v1',
    maxGuests: 6,
    demoNotice:
      'Frontend demonstration ledger: responses are saved locally in your browser only and are not transmitted to a remote server or delivered to the couple.',
    confirmationHeading: 'Inscribed in the Local Ledger',
    confirmationNote:
      'Your demonstration entry has been recorded in this browser’s local storage.',
  },
  audio: {
    labelPlay: 'Awaken Sound',
    labelMute: 'Silence Sound',
    masterVolume: 0.42,
  },
  theme: {
    colors: {
      antiqueIvory: '#FCFAF7',
      champagneGold: '#C5A059',
      crimsonRose: '#A52A3A',
      deepForestGreen: '#71865C',
      weatheredSilver: '#9A7B38',
      warmEarth: '#D9C6A5',
      midnightCharcoal: '#362D2D',
      parchmentBeige: '#FFF5E5',
    },
  },
};
