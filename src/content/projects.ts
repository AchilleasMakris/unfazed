// The projects that ship with the code. They are used until a Sanity project is connected, and
// `npm run cms:seed` copies them into it.
import type { Lang, Project, ProjectCopy } from './types';

type Entry = Omit<Project, 'cover' | 'video' | 'gallery' | 'copy'> & {
  copy: Record<Lang, ProjectCopy & { images: readonly [string, string, string] }>;
};

const entries: readonly Entry[] = [
  {
    slug: 'swish',
    client: 'Swish',
    url: 'https://www.swishwash.gr',
    domain: 'swishwash.gr',
    corner: '#23D5E8',
    focus: '30% 50%',
    copy: {
      en: {
        sector: 'Robotic car wash',
        title: 'A clean car in 3 minutes',
        summary: 'A brushless, robotic car wash in Larissa that never closes. The site tells drivers how it works, what each wash costs and how to get there.',
        scope: 'Website',
        business: 'Swish washes cars automatically, without brushes, 24 hours a day. Most people looking it up want three answers: how long it takes, what it costs and where it is.',
        does: [
          'The home page opens with the promise in plain Greek: a clean car in 3 minutes.',
          'Four wash programmes sit side by side, each with its time, its price and what it includes.',
          'A photo tour shows drivers the space before they arrive.',
          'Directions, reviews and common questions are all on the home page.',
          'A separate franchise page collects enquiries from investors.',
        ],
        images: [
          'The Swish photo tour, with the car wash seen from above at night',
          'The four Swish wash programmes compared side by side',
          'The Swish franchise page with its enquiry form',
        ],
      },
      el: {
        sector: 'Ρομποτικό πλυντήριο αυτοκινήτων',
        title: 'Καθαρό αυτοκίνητο σε 3 λεπτά',
        summary: 'Ρομποτικό πλυντήριο αυτοκινήτων στη Λάρισα, χωρίς βούρτσες, που δεν κλείνει ποτέ. Το site εξηγεί στους οδηγούς πώς λειτουργεί, πόσο κοστίζει κάθε πλύσιμο και πώς θα φτάσουν.',
        scope: 'Website',
        business: 'Το Swish πλένει αυτοκίνητα αυτόματα, χωρίς βούρτσες, 24 ώρες το 24ωρο. Οι περισσότεροι που το ψάχνουν θέλουν τρεις απαντήσεις: πόση ώρα παίρνει, πόσο κοστίζει και πού βρίσκεται.',
        does: [
          'Η αρχική ανοίγει με την υπόσχεση σε απλά ελληνικά: καθαρό αυτοκίνητο σε 3 λεπτά.',
          'Τέσσερα προγράμματα δίπλα δίπλα, το καθένα με τη διάρκεια, την τιμή και όσα περιλαμβάνει.',
          'Μια περιήγηση με φωτογραφίες δείχνει τον χώρο πριν φτάσει ο οδηγός.',
          'Οδηγίες, κριτικές και συχνές ερωτήσεις βρίσκονται όλα στην αρχική.',
          'Ξεχωριστή σελίδα franchise συγκεντρώνει τα αιτήματα των επενδυτών.',
        ],
        images: [
          'Η φωτογραφική περιήγηση του Swish, με το πλυντήριο από ψηλά τη νύχτα',
          'Τα τέσσερα προγράμματα του Swish σε σύγκριση',
          'Η σελίδα franchise του Swish με τη φόρμα ενδιαφέροντος',
        ],
      },
    },
  },
  {
    slug: 'marios-chadoulos',
    client: 'Marios Chadoulos',
    url: 'https://marioschadoulos.gr',
    domain: 'marioschadoulos.gr',
    corner: '#C9A27B',
    copy: {
      en: {
        sector: 'Architecture and interiors',
        title: 'The rooms speak first',
        summary: 'An architecture and design studio in Larissa. The site opens on the interiors themselves and keeps everything else out of the way.',
        scope: 'Website',
        business: 'The studio works on architecture, interior design and 3D visualisation. For a studio like this the work is the pitch, so the photography fills the screen before a word of copy appears.',
        does: [
          'Tall panels show the studio’s interiors edge to edge.',
          'On a phone the panels become a two by two grid, so every room stays visible.',
          'The contact form asks for the subject first, and sits next to a map and the studio’s details.',
          'The site is available in Greek and English.',
        ],
        images: [
          'The Marios Chadoulos home page with four full-height interior photos',
          'The interior photos with one panel lit up as the pointer passes',
          'The contact section with a form and a map',
        ],
      },
      el: {
        sector: 'Αρχιτεκτονική και εσωτερικοί χώροι',
        title: 'Πρώτα μιλούν οι χώροι',
        summary: 'Στούντιο αρχιτεκτονικής και σχεδιασμού στη Λάρισα. Το site ανοίγει με τους ίδιους τους χώρους και αφήνει όλα τα άλλα στην άκρη.',
        scope: 'Website',
        business: 'Το στούντιο ασχολείται με αρχιτεκτονική, σχεδιασμό εσωτερικών χώρων και τρισδιάστατη απεικόνιση. Εδώ η δουλειά πείθει μόνη της, γι’ αυτό οι φωτογραφίες γεμίζουν την οθόνη πριν εμφανιστεί έστω μία λέξη.',
        does: [
          'Ψηλά πάνελ δείχνουν τους χώρους του στούντιο από άκρη σε άκρη.',
          'Στο κινητό τα πάνελ γίνονται πλέγμα δύο επί δύο, ώστε να φαίνεται κάθε χώρος.',
          'Η φόρμα επικοινωνίας ρωτά πρώτα το θέμα και βρίσκεται δίπλα στον χάρτη και τα στοιχεία του στούντιο.',
          'Το site είναι διαθέσιμο στα ελληνικά και στα αγγλικά.',
        ],
        images: [
          'Η αρχική του Marios Chadoulos με τέσσερις φωτογραφίες εσωτερικών σε όλο το ύψος',
          'Οι φωτογραφίες των χώρων, με ένα πάνελ να φωτίζεται στο πέρασμα του δείκτη',
          'Η ενότητα επικοινωνίας με φόρμα και χάρτη',
        ],
      },
    },
  },
  {
    slug: 'allie-wine-office',
    client: 'ALLIÉ Wine Office',
    url: 'https://alliewine.com',
    domain: 'alliewine.com',
    corner: '#8C1C3A',
    copy: {
      en: {
        sector: 'Wine purchasing and oenology',
        title: 'An ally for every decision',
        summary: 'An independent purchasing and oenology office for wineries. The site explains a specialist service step by step, in Greek, French and English.',
        scope: 'Website',
        business: 'ALLIÉ finds suppliers, compares offers and negotiates on behalf of wineries. It also advises on winemaking, from harvest to bottling. It is run by oenologist Alexios Gkekas and is independent of every supplier.',
        does: [
          'One long page moves through the winery as you scroll, from the vine to the tank to the barrel.',
          'Each service gets its own short chapter: checking an offer, equipment and new projects, yearly planning, a second opinion and oenology follow-up.',
          'Pencil-style drawings, cream paper and burgundy replace the usual stock photos of wine.',
          'Service chapters end with a way to get in touch about that exact service.',
          'The whole site works in Greek, French and English.',
        ],
        images: [
          'The ALLIÉ list of services beside a drawing of a vineyard',
          'The equipment and new projects chapter beside drawings of barrels',
          'The yearly planning chapter beside drawings of wine bottles',
        ],
      },
      el: {
        sector: 'Αγορές και οινολογία για οινοποιεία',
        title: 'Ένας σύμμαχος σε κάθε απόφαση',
        summary: 'Ανεξάρτητο γραφείο αγορών και οινολογίας για οινοποιεία. Το site εξηγεί μια εξειδικευμένη υπηρεσία βήμα βήμα, στα ελληνικά, τα γαλλικά και τα αγγλικά.',
        scope: 'Website',
        business: 'Η ALLIÉ βρίσκει προμηθευτές, συγκρίνει προσφορές και διαπραγματεύεται για λογαριασμό των οινοποιείων. Συμβουλεύει επίσης στην οινοποίηση, από τον τρύγο ως την εμφιάλωση. Τη διευθύνει ο οινολόγος Αλέξιος Γκέκας και είναι ανεξάρτητη από κάθε προμηθευτή.',
        does: [
          'Μία μεγάλη σελίδα διασχίζει το οινοποιείο όσο κάνεις scroll, από το αμπέλι στη δεξαμενή και στο βαρέλι.',
          'Κάθε υπηρεσία έχει το δικό της σύντομο κεφάλαιο: έλεγχος προσφοράς, εξοπλισμός και νέα έργα, ετήσιος προγραμματισμός, δεύτερη γνώμη και οινολογική παρακολούθηση.',
          'Σχέδια σαν με μολύβι, κρεμ χαρτί και μπορντό αντί για τις συνηθισμένες έτοιμες φωτογραφίες κρασιού.',
          'Τα κεφάλαια τελειώνουν με έναν τρόπο να ρωτήσεις για τη συγκεκριμένη υπηρεσία.',
          'Όλο το site λειτουργεί στα ελληνικά, τα γαλλικά και τα αγγλικά.',
        ],
        images: [
          'Η λίστα υπηρεσιών της ALLIÉ δίπλα σε σχέδιο αμπελώνα',
          'Το κεφάλαιο για εξοπλισμό και νέα έργα δίπλα σε σχέδια βαρελιών',
          'Το κεφάλαιο του ετήσιου προγραμματισμού δίπλα σε σχέδια μπουκαλιών',
        ],
      },
    },
  },
  {
    slug: 'nonna-rossa',
    client: 'Nonna Rossa',
    url: 'https://nona.organizationzed.com',
    domain: 'nona.organizationzed.com',
    corner: '#EE4338',
    focus: '25% 50%',
    copy: {
      en: {
        sector: 'Italian restaurant',
        title: 'The city’s Italian',
        summary: 'An Italian restaurant in Larissa, known for wood-fired pizza and meat cooked over charcoal. The site gets people from the kitchen to the menu to a table.',
        scope: 'Website',
        business: 'The restaurant has been in Larissa for 14 years and calls itself the city’s Italian. The website uses that line as its headline and lets the kitchen, the fire and the room do the rest.',
        does: [
          'The home page fits on one screen: the kitchen, today’s opening hours, the phone number and the three places people go next.',
          'The full menu is split into courses, from antipasti to dolci, with a description and price for each dish.',
          'The booking form asks for party size, date and time, and the restaurant calls back to confirm.',
          'On a phone, the booking button stays within reach at the top of the screen.',
        ],
        images: [
          'The Nonna Rossa menu page with dishes, descriptions and prices',
          'The Nonna Rossa booking page with party size, date and time',
          'The dining room behind the words Find us, on the contact page',
        ],
      },
      el: {
        sector: 'Ιταλικό εστιατόριο',
        title: 'Το ιταλικό της πόλης',
        summary: 'Ιταλικό εστιατόριο στη Λάρισα, γνωστό για την πίτσα στα ξύλα και το κρέας στα κάρβουνα. Το site σε πηγαίνει από την κουζίνα στο μενού και από εκεί στο τραπέζι.',
        scope: 'Website',
        business: 'Το εστιατόριο βρίσκεται στη Λάρισα εδώ και 14 χρόνια και αυτοσυστήνεται ως το ιταλικό της πόλης. Το site κάνει αυτή τη φράση τίτλο και αφήνει την κουζίνα, τη φωτιά και τον χώρο να πουν τα υπόλοιπα.',
        does: [
          'Η αρχική χωράει σε μία οθόνη: η κουζίνα, το σημερινό ωράριο, το τηλέφωνο και τα τρία σημεία όπου πάει ο κόσμος μετά.',
          'Ολόκληρο το μενού χωρίζεται σε πιάτα, από antipasti ως dolci, με περιγραφή και τιμή για το καθένα.',
          'Η φόρμα κράτησης ζητά άτομα, ημερομηνία και ώρα, και το εστιατόριο καλεί για επιβεβαίωση.',
          'Στο κινητό, το κουμπί της κράτησης μένει πάντα κοντά, στην κορυφή της οθόνης.',
        ],
        images: [
          'Η σελίδα του μενού της Nonna Rossa με πιάτα, περιγραφές και τιμές',
          'Η σελίδα κρατήσεων της Nonna Rossa με άτομα, ημερομηνία και ώρα',
          'Η σάλα πίσω από τις λέξεις Βρείτε μας, στη σελίδα επικοινωνίας',
        ],
      },
    },
  },
  {
    slug: 'study-saga',
    client: 'Study Saga',
    url: 'https://www.study-saga.com',
    domain: 'study-saga.com',
    corner: '#8B6CFF',
    copy: {
      en: {
        sector: 'Study app',
        title: 'Study like it’s a quest',
        summary: 'A free study app with lofi music, a Pomodoro timer and shared study rooms. It turns the hours people put in into levels they can see.',
        scope: 'Website and web app',
        business: 'Studying alone is easy to put off. Study Saga gives people a place to sit, a timer to share and a reason to come back tomorrow. It runs in the browser or inside Discord.',
        does: [
          'The timer, the music and the background scene all live in one tab.',
          'Study rooms let friends join with a code and share a single timer.',
          'A global chat runs alongside for company between sessions.',
          'Each finished session earns experience towards 100 levels, with daily and weekly quests and streaks.',
          'It also runs as a Discord Activity, inside a voice channel.',
        ],
        images: [
          'The Study Saga timer running beside a group chat and a study room',
          'The Study Saga section on study rooms, global chat and Discord',
          'The Study Saga section on levels, quests and statistics',
        ],
      },
      el: {
        sector: 'Εφαρμογή για διάβασμα',
        title: 'Διάβασε σαν να είναι αποστολή',
        summary: 'Δωρεάν εφαρμογή για διάβασμα με μουσική lofi, χρονόμετρο Pomodoro και κοινά δωμάτια μελέτης. Κάνει τις ώρες που βάζει ο καθένας επίπεδα που φαίνονται.',
        scope: 'Website και web app',
        business: 'Το διάβασμα που κάνεις μόνος αναβάλλεται εύκολα. Το Study Saga δίνει έναν χώρο να καθίσεις, ένα κοινό χρονόμετρο και έναν λόγο να ξαναέρθεις αύριο. Τρέχει στον browser ή μέσα στο Discord.',
        does: [
          'Το χρονόμετρο, η μουσική και το σκηνικό ζουν όλα σε μία καρτέλα.',
          'Στα δωμάτια μελέτης οι φίλοι μπαίνουν με έναν κωδικό και μοιράζονται το ίδιο χρονόμετρο.',
          'Μια κοινή συνομιλία τρέχει δίπλα, για παρέα ανάμεσα στα διαλείμματα.',
          'Κάθε ολοκληρωμένη συνεδρία δίνει πόντους ως το επίπεδο 100, με καθημερινές και εβδομαδιαίες αποστολές.',
          'Τρέχει και ως Discord Activity, μέσα σε κανάλι φωνής.',
        ],
        images: [
          'Το χρονόμετρο του Study Saga δίπλα σε ομαδική συνομιλία και δωμάτιο μελέτης',
          'Η ενότητα του Study Saga για τα δωμάτια, την κοινή συνομιλία και το Discord',
          'Η ενότητα του Study Saga για επίπεδα, αποστολές και στατιστικά',
        ],
      },
    },
  },
];

// Every picture is a 2400 by 1550 capture, apart from one tall detail.
const sizeOf = (slug: string, i: number) => (slug === 'nonna-rossa' && i === 2 ? { width: 1160, height: 1500 } : { width: 2400, height: 1550 });

export const localProjects: readonly Project[] = entries.map(({ copy, ...p }) => ({
  ...p,
  cover: `/work/${p.slug}/cover.jpg`,
  video: `/work/${p.slug}/loop.mp4`,
  gallery: copy.en.images.map((en, i) => ({ src: `/work/${p.slug}/${i + 1}.jpg`, alt: { en, el: copy.el.images[i] }, ...sizeOf(p.slug, i) })),
  copy: { en: withoutImages(copy.en), el: withoutImages(copy.el) },
}));

function withoutImages({ sector, title, summary, scope, business, does }: ProjectCopy): ProjectCopy {
  return { sector, title, summary, scope, business, does };
}
