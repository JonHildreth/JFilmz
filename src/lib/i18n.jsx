import { createContext, useContext, useState } from 'react'

const TRANSLATIONS = {
  en: {
    subtitle: 'Film Club • Exclusive Access',
    invite: 'Invite',
    copied: 'Copied!',
    navCurrent: 'Current',
    navVote: 'Vote',
    navPicks: 'Picks',
    navForum: 'Forum',
    navProfiles: 'Profiles',

    // Login
    signIn: 'Sign In',
    createProfile: 'Create Profile',
    displayName: 'Your Name / Nickname',
    displayNamePlaceholder: 'e.g. Josh',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    mismatch: 'Passwords do not match',
    joinClub: 'Join Film Club',
    enterClub: 'Enter Club',
    entering: 'Entering...',
    errDisplayName: 'Pick a display name!',
    errPasswordLen: 'Password must be at least 6 characters!',
    errMismatch: 'Passwords do not match!',

    // Common
    cancel: 'Cancel',
    save: 'Save',
    saving: 'Saving...',
    clear: 'Clear',
    remove: 'Remove',
    edit: 'Edit',
    info: 'Info',
    hide: 'Hide',
    comment: 'Comment',
    commentsLabel: 'Comments',
    discussion: 'Discussion',
    nomineeDiscussion: 'Nominee Discussion',
    nominated: 'Nominated',
    noCommentsYet: 'No comments yet. Start the discussion!',
    writeComment: 'Write a comment...',
    you: 'You',

    // Ratings
    overallAvg: 'Overall Average',
    plot: 'Plot',
    acting: 'Acting',
    visuals: 'Visuals',
    character: 'Character Dev',
    charShort: 'Char',

    // Current Watch
    nowPlaying: 'Now Playing',
    currentWatch: 'Current Watch',
    due: 'Due',
    overdue: 'Overdue',
    dueToday: 'Due today!',
    dayLeft: '1 day left',
    daysLeft: 'days left',
    wonBy: 'Won by',
    clubAvg: 'Club Avg',
    rateReview: 'Rate & Review',
    editMyRating: 'Edit My Rating',
    clubCheckIns: 'Club Check-Ins',
    noCurrentWatch: 'No Current Watch yet',
    noCurrentHint:
      'Head to the Vote tab—the winning movie automatically lands here once everyone votes or the timer ends!',
    pastWatches: 'Past Club Watches',
    tapForInfo: '(tap for info)',
    rateTitle: 'Rate',
    quickThoughts: 'Write your quick thoughts or hot take...',
    saveReview: 'Save Review',

    // Voting
    clubBallot: 'Club Ballot',
    nextWatchVote: 'Next Watch Vote',
    nominate: 'Nominate',
    voted: 'voted',
    editTimer: 'Edit Timer',
    setTimer: 'Set Timer',
    votingOpenPrefix: 'Voting stays open until',
    finishesOn: 'finishes on',
    switchAnytime: '— you can switch your vote anytime!',
    noNominees: 'No nominees yet',
    noNomineesHint: 'Nominate a movie to kick off the vote!',
    leading: 'Leading',
    nominatedBy: 'Nominated by',
    votesLabel: 'Votes:',
    chat: 'Chat',
    voteSettings: 'Vote Round Settings',
    voteSettingsDesc:
      'Winner auto-promotes when all members vote OR when the timer hits zero.',
    voteClosesIn: 'Vote Closes In',
    daysToWatch: 'Days to Watch Winner',
    startTimer: 'Start Timer',
    hoursLabel: 'Hours',
    daysLabel: 'Days',

    // Concierge
    conciergeSub: 'Concierge',
    nextWatchPicks: 'Next Watch Picks',
    myTaste: 'My Taste',
    clubBlend: 'Club Blend',
    genresVibes: 'Genres & Vibes',
    promptPlaceholder: 'Optional vibe (e.g. Snatch meets The Departed)...',
    readingTaste: 'Reading Taste DNA...',
    find3New: 'Find 3 New Movies',
    find3: 'Find 3 Movies',
    tapPoster: '(tap a poster)',
    alreadyOnBallot: 'Already on Ballot',
    addingBallot: 'Adding to Vote Ballot...',
    nominateNext: 'Nominate for Next Watch',

    // Forum
    clubLounge: 'Club Lounge',
    forum: 'Forum',
    newPost: 'New Post',
    catAll: 'All',
    catFilmTalk: '🎬 Film Talk',
    catSpoilers: '🎭 Spoilers',
    catIdeas: '💡 Ideas',
    noThreads: 'No threads here yet',
    noThreadsHint: 'Start a discussion or debate the Current Watch!',
    spoilerReveal: 'Spoiler — Tap to Reveal',
    newForumPost: 'New Forum Post',
    threadTitle: 'Thread title...',
    threadBody: 'Write your thoughts, review debate, or question...',
    attachMovie: 'Attach Movie (Optional)',
    spoilerBlur: 'Spoiler blur',
    postThread: 'Post Thread',
    posting: 'Posting...',
    reply: 'Reply',
    replyingTo: 'Replying to',
    willNotify: '(will notify them)',
    addToThread: 'Add to the thread...',
    noForumComments: 'No comments yet. Drop your thoughts below!',

    // Profiles, Badges & Top 5
    switchBtn: 'Switch',
    logBtn: 'Log',
    yourDiary: 'Your Film Diary',
    memberDiary: 'Member Diary',
    logged: 'Logged',
    avgScore: 'Avg Score',
    voteWins: 'Vote Wins',
    badgesLabel: 'Badges',
    badgesTitle: 'Badges & Titles',
    unlockedLabel: 'Unlocked',
    titleReward: 'Title',
    equipTitle: 'Equip Title',
    equippedLabel: 'Equipped',
    unequipTitle: 'Remove Title',
    tabRatings: 'Ratings',
    tabTopActors: 'Top 5 Actors',
    tabTopMovies: 'Top 5 Movies',
    pickActor: 'Search actor for #',
    pickMovie: 'Search movie for #',
    noTopActors: 'No Top 5 Actors set yet.',
    noTopMovies: 'No Top 5 Movies set yet.',
    tapSlotToAdd: 'Tap to add #',
    favDirector: 'Fav Director',
    favActor: 'Fav Actor',
    tapToSet: 'Tap to set...',
    colorScheme: 'Color Scheme',
    fontLabel: 'Font',
    languageLabel: 'Language',
    changeAvatar: 'Change Avatar',
    backgroundBtn: 'Background',
    filterWatched: 'Filter watched...',
    newest: 'Newest',
    topRated: 'Top Rated',
    lowestRated: 'Lowest Rated',
    noLoggedYet: 'No movies logged yet.',
    noMatchFilter: 'No movies match that filter.',
    clubWatch: 'Club Watch',
    selectMember: 'Select Member',
    jfilmzDir: 'JFilmz Directory',
    chooseAvatar: 'Choose Avatar',
    chooseBackground: 'Choose Background',
    profileCustom: 'Profile Customization',
    uploadPhoto: 'Upload Your Own Photo',
    uploading: 'Uploading...',
    saveDiary: 'Save to Diary',
    saveChanges: 'Save Changes',
    writeReview: 'Write your review...',
    logMovieTitle: 'Log a movie you watched...',
    nominateMovieTitle: 'Nominate a movie...',
    attachMovieTitle: 'Attach a movie to your post...',
    searchFavDirector: 'Search favorite director...',
    searchFavActor: 'Search favorite actor...',
    searchingTmdb: 'Searching TMDB...',
    noMoviesFound: 'No movies found.',
    noPeopleFound: 'No matches found.',
    knownFor: 'Known for:',

    // Movie Info & Notifications
    loadingInfo: 'Loading synopsis, streaming & scores...',
    infoError: 'Couldn’t load movie details right now.',
    stream: 'Stream:',
    director: 'Director:',
    starring: 'Starring:',
    notifications: 'Notifications',
    readAll: 'Read all',
    allQuiet: 'All quiet right now. You’ll see comments & nomination votes here!',
    justNow: 'Just now',
  },

  id: {
    subtitle: 'Klub Film • Akses Eksklusif',
    invite: 'Undang',
    copied: 'Disalin!',
    navCurrent: 'Tayang',
    navVote: 'Voting',
    navPicks: 'Pilihan',
    navForum: 'Forum',
    navProfiles: 'Profil',

    // Login
    signIn: 'Masuk',
    createProfile: 'Buat Profil',
    displayName: 'Nama / Panggilan',
    displayNamePlaceholder: 'cth. Budi',
    email: 'Email',
    password: 'Kata Sandi',
    confirmPassword: 'Konfirmasi Kata Sandi',
    mismatch: 'Kata sandi tidak cocok',
    joinClub: 'Gabung Klub Film',
    enterClub: 'Masuk Klub',
    entering: 'Memuat...',
    errDisplayName: 'Isi nama panggilan dulu!',
    errPasswordLen: 'Kata sandi minimal 6 karakter!',
    errMismatch: 'Kata sandi tidak cocok!',

    // Common
    cancel: 'Batal',
    save: 'Simpan',
    saving: 'Menyimpan...',
    clear: 'Hapus',
    remove: 'Hapus',
    edit: 'Ubah',
    info: 'Info',
    hide: 'Tutup',
    comment: 'Komentar',
    commentsLabel: 'Komentar',
    discussion: 'Diskusi',
    nomineeDiscussion: 'Diskusi Nominasi',
    nominated: 'Dinominasikan',
    noCommentsYet: 'Belum ada komentar. Mulai diskusi!',
    writeComment: 'Tulis komentar...',
    you: 'Kamu',

    // Ratings
    overallAvg: 'Rata-rata Total',
    plot: 'Alur',
    acting: 'Akting',
    visuals: 'Visual',
    character: 'Karakter',
    charShort: 'Kar',

    // Current Watch
    nowPlaying: 'Sedang Tayang',
    currentWatch: 'Tontonan Saat Ini',
    due: 'Batas',
    overdue: 'Terlewat',
    dueToday: 'Hari terakhir!',
    dayLeft: '1 hari lagi',
    daysLeft: 'hari lagi',
    wonBy: 'Pilihan',
    clubAvg: 'Rata-rata Klub',
    rateReview: 'Beri Nilai & Ulasan',
    editMyRating: 'Ubah Nilai Saya',
    clubCheckIns: 'Ulasan Anggota',
    noCurrentWatch: 'Belum ada tontonan saat ini',
    noCurrentHint:
      'Buka tab Voting—film pemenang otomatis masuk ke sini setelah semua memilih atau waktu habis!',
    pastWatches: 'Riwayat Tontonan Klub',
    tapForInfo: '(ketuk untuk info)',
    rateTitle: 'Nilai',
    quickThoughts: 'Tulis pendapat atau ulasan singkatmu...',
    saveReview: 'Simpan Ulasan',

    // Voting
    clubBallot: 'Pemilihan Klub',
    nextWatchVote: 'Voting Tontonan Berikutnya',
    nominate: 'Nominasikan',
    voted: 'sudah memilih',
    editTimer: 'Ubah Timer',
    setTimer: 'Atur Timer',
    votingOpenPrefix: 'Voting tetap terbuka sampai',
    finishesOn: 'selesai pada',
    switchAnytime: '— kamu bisa ganti pilihan kapan saja!',
    noNominees: 'Belum ada nominasi',
    noNomineesHint: 'Nominasikan film untuk mulai voting!',
    leading: 'Unggul',
    nominatedBy: 'Nominasi',
    votesLabel: 'Suara:',
    chat: 'Diskusi',
    voteSettings: 'Pengaturan Waktu Voting',
    voteSettingsDesc:
      'Pemenang otomatis naik setelah semua anggota memilih ATAU waktu habis.',
    voteClosesIn: 'Voting Ditutup Dalam',
    daysToWatch: 'Hari Menonton Pemenang',
    startTimer: 'Mulai Timer',
    hoursLabel: 'Jam',
    daysLabel: 'Hari',

    // Concierge
    conciergeSub: 'Kurator Film',
    nextWatchPicks: 'Rekomendasi Film',
    myTaste: 'Seleraku',
    clubBlend: 'Selera Klub',
    genresVibes: 'Genre & Suasana',
    promptPlaceholder: 'Suasana opsional (cth. kriminal seru di bawah 2 jam)...',
    readingTaste: 'Membaca Selera Film...',
    find3New: 'Cari 3 Film Baru',
    find3: 'Cari 3 Film',
    tapPoster: '(ketuk poster)',
    alreadyOnBallot: 'Sudah di Voting',
    addingBallot: 'Menambahkan ke Voting...',
    nominateNext: 'Nominasikan untuk Tontonan Berikutnya',

    // Forum
    clubLounge: 'Ruang Klub',
    forum: 'Forum',
    newPost: 'Buat Topik',
    catAll: 'Semua',
    catFilmTalk: '🎬 Obrolan Film',
    catSpoilers: '🎭 Spoiler',
    catIdeas: '💡 Ide',
    noThreads: 'Belum ada topik di sini',
    noThreadsHint: 'Mulai obrolan atau bahas tontonan saat ini!',
    spoilerReveal: 'Spoiler — Ketuk untuk Buka',
    newForumPost: 'Topik Forum Baru',
    threadTitle: 'Judul topik...',
    threadBody: 'Tulis pendapat, diskusi, atau pertanyaanmu...',
    attachMovie: 'Lampirkan Film (Opsional)',
    spoilerBlur: 'Sensor spoiler',
    postThread: 'Kirim Topik',
    posting: 'Mengirim...',
    reply: 'Balas',
    replyingTo: 'Membalas',
    willNotify: '(akan diberi notif)',
    addToThread: 'Tulis balasan...',
    noForumComments: 'Belum ada komentar. Tulis pendapatmu!',

    // Profiles, Badges & Top 5
    switchBtn: 'Ganti',
    logBtn: 'Catat',
    yourDiary: 'Catatan Filmmu',
    memberDiary: 'Catatan Anggota',
    logged: 'Dicatat',
    avgScore: 'Rata-rata',
    voteWins: 'Menang Vote',
    badgesLabel: 'Lencana',
    badgesTitle: 'Lencana & Gelar',
    unlockedLabel: 'Terbuka',
    titleReward: 'Gelar',
    equipTitle: 'Pakai Gelar',
    equippedLabel: 'Dipakai',
    unequipTitle: 'Lepas Gelar',
    tabRatings: 'Penilaian',
    tabTopActors: 'Top 5 Aktor',
    tabTopMovies: 'Top 5 Film',
    pickActor: 'Cari aktor untuk #',
    pickMovie: 'Cari film untuk #',
    noTopActors: 'Belum ada Top 5 Aktor.',
    noTopMovies: 'Belum ada Top 5 Film.',
    tapSlotToAdd: 'Ketuk untuk isi #',
    favDirector: 'Sutradara Fav',
    favActor: 'Aktor Fav',
    tapToSet: 'Ketuk untuk atur...',
    colorScheme: 'Tema Warna',
    fontLabel: 'Gaya Huruf',
    languageLabel: 'Bahasa',
    changeAvatar: 'Ganti Avatar',
    backgroundBtn: 'Latar Belakang',
    filterWatched: 'Cari film yang ditonton...',
    newest: 'Terbaru',
    topRated: 'Nilai Tertinggi',
    lowestRated: 'Nilai Terendah',
    noLoggedYet: 'Belum ada film yang dicatat.',
    noMatchFilter: 'Tidak ada film yang cocok.',
    clubWatch: 'Tontonan Klub',
    selectMember: 'Pilih Anggota',
    jfilmzDir: 'Daftar Anggota JFilmz',
    chooseAvatar: 'Pilih Avatar',
    chooseBackground: 'Pilih Latar Belakang',
    profileCustom: 'Kustomisasi Profil',
    uploadPhoto: 'Unggah Foto Sendiri',
    uploading: 'Mengunggah...',
    saveDiary: 'Simpan ke Catatan',
    saveChanges: 'Simpan Perubahan',
    writeReview: 'Tulis ulasanmu...',
    logMovieTitle: 'Catat film yang sudah ditonton...',
    nominateMovieTitle: 'Nominasikan film...',
    attachMovieTitle: 'Lampirkan film ke topikmu...',
    searchFavDirector: 'Cari sutradara favorit...',
    searchFavActor: 'Cari aktor favorit...',
    searchingTmdb: 'Mencari di TMDB...',
    noMoviesFound: 'Film tidak ditemukan.',
    noPeopleFound: 'Tidak ada hasil.',
    knownFor: 'Dikenal lewat:',

    // Movie Info & Notifications
    loadingInfo: 'Memuat sinopsis, streaming & skor...',
    infoError: 'Gagal memuat detail film saat ini.',
    stream: 'Tonton di:',
    director: 'Sutradara:',
    starring: 'Pemain:',
    notifications: 'Notifikasi',
    readAll: 'Tandai terbaca',
    allQuiet: 'Belum ada notifikasi. Komentar & suara nominasi akan muncul di sini!',
    justNow: 'Baru saja',
  },
}

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: TRANSLATIONS.en,
})

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem('jfilmz_lang') === 'id' ? 'id' : 'en'
    } catch {
      return 'en'
    }
  })

  function setLang(next) {
    const clean = next === 'id' ? 'id' : 'en'
    setLangState(clean)
    try {
      localStorage.setItem('jfilmz_lang', clean)
    } catch {
      // ignore
    }
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] || TRANSLATIONS.en }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  return useContext(LanguageContext)
}

export function LangToggle() {
  const { lang, setLang } = useLang()
  return (
    <div className="inline-flex rounded-xl border border-zinc-800 bg-[#070709] p-0.5 text-[11px] font-bold">
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`rounded-lg px-2.5 py-1 transition ${
          lang === 'en' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('id')}
        className={`rounded-lg px-2.5 py-1 transition ${
          lang === 'id' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
        }`}
      >
        ID
      </button>
    </div>
  )
}