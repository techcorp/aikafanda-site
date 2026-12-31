/**
 * The product catalogue.
 *
 * `icon` / `banner` are Google Play CDN URLs and are safe to hotlink.
 * To fill in a missing one: open the app on Play, right-click the icon ->
 * "Copy image address", and paste it here. Or add the `packageId` and run
 * `npm run fetch:assets`, which scrapes both automatically.
 *
 * `status`: 'live' | 'beta'
 */
export const apps = [
  {
    slug: 'myxplay',
    name: 'MyxPlay: Video Player & Notes',
    short: 'MyxPlay',
    category: 'Utilities',
    status: 'live',
    packageId: 'com.clipnote.clipnote_player',
    tagline: 'An offline video player with timestamped notes, bookmarks and AB loop.',
    description:
      'Play the videos on your phone and study them as you watch: write a note at any second, bookmark a moment, repeat a hard part with AB loop, change the speed and save short clips. No account needed, and your videos and notes stay on your device.',
    features: [
      { title: 'Video notes', body: 'Tap a note to jump back to that exact second.' },
      { title: 'AB loop and speed', body: 'Repeat a part and play from 0.25x to 4x.' },
      { title: 'Clips and screenshots', body: 'Save a short clip or any frame to your gallery.' },
      { title: 'Pause when you look away', body: 'Optional; the camera stays on your phone.' },
    ],
    metrics: [{ k: 'Category', v: 'Video Players' }],
    accent: '#7C5CFF',
    icon: 'https://play-lh.googleusercontent.com/pcsb/AEecphbQsGyV95DVxOqEl3oS14tsVam8fc5NKBSzCtW7qwmvubJ8nogKoombGlGPMF4Zn7avjevq09nJmgoe90Ed7J6EgeDMWO1-=s192',
    banner: '/apps/myxplay-banner.jpg',
    screenshots: [
      'https://play-lh.googleusercontent.com/pcsb/AEecphbU-8mSWiENzkr-vPagmUql8oKEstdQUb9cWjW07UN_F4EeJs5dNRt111OUEEhxNVlU8A581z8pEUr450cEpZPZHVh0d4M=w540-h960',
      'https://play-lh.googleusercontent.com/pcsb/AEecphapqwB5pm7WW0c920CU9Yg5jtaJ7TQU2dSeMTEsImJ9RBJsyFRUxZV5HRL0p65-sX1pEcA8uoFJ2Ypg6qAo88aHgHjIF5I=w540-h960',
      'https://play-lh.googleusercontent.com/pcsb/AEecphYX5XAiKgO12KI-nFRNXKQK0nd93q87dOrWHPUeOOmYW-gqrRpe-pYlC9QCRlHnT2ieuPIPalYiz4UFFMb_deS_MIe0wQ=w540-h960',
    ],
    featured: false,
  },
  {
    slug: 'convocoach',
    name: 'ConvoCoach: Chat Reply Ideas',
    short: 'ConvoCoach',
    category: 'AI Tools',
    status: 'live',
    packageId: 'com.aikafanda.convocoach',
    tagline: 'Share a chat and get reply ideas in your tone and language.',
    description:
      'Paste a conversation or share a screenshot, choose a goal and tone, and get three suggested replies with a short explanation. ConvoCoach supports English, Roman Urdu, Urdu, Hindi and Spanish.',
    features: [
      { title: 'Screenshot or text input', body: 'Start from a chat screenshot or pasted messages.' },
      { title: 'Three reply ideas', body: 'Choose a goal and tone for your conversation.' },
      { title: 'Multilingual replies', body: 'English, Roman Urdu, Urdu, Hindi and Spanish.' },
      { title: 'Follow-up suggestions', body: 'Explore shorter, funnier or bolder alternatives.' },
    ],
    metrics: [{ k: 'Category', v: 'Communication' }],
    accent: '#A78BFA',
    icon: 'https://play-lh.googleusercontent.com/-AI1oTwchn23smBhozXC6n2XxsTMG0SQaTcLxK2Bkf7iP0hy1kfiTxXzo_TQh1O89Do8MQzi0A2F29zpuUVR5Kk=s192',
    banner: 'https://play-lh.googleusercontent.com/JTOkKp8GMNiQTqkCIcfANtXxG7uLN94_y_Q5PygslNaXK3l3g5QpNTOfYD7oGri2e2WzbE3rb6JfL52SD5vM=w1024-h500',
    screenshots: [
      'https://play-lh.googleusercontent.com/8Nu88Z2kKlQuApdOxtb28J13ogFzEri7sIABeagkQcu_E3TO7YW8F0hQ5vaNgGnFB659NH_Lf-RdDbNehpUjTQ=w540-h1080',
      'https://play-lh.googleusercontent.com/V6VC3ey1dIkCzv0AkbaKFwDV18rKxHdlB6Tdp70JcwezsAvBs_TRV1bZism2V16u1ChTRqe12OKMCUG1M9NDEy8=w540-h1080',
      'https://play-lh.googleusercontent.com/W7EB-R-0J77yO74pKZg-_--usvJd7_LxDcWLZEwlPE09pXsomx0kGtE1v6iaWw0aBQaJC9aHdKz-3lE6tmxc-TU=w540-h1080',
    ],
    featured: false,
  },
  {
    slug: 'stylesnap',
    name: 'StyleSnap: AI Personal Stylist',
    short: 'StyleSnap',
    category: 'AI Tools',
    status: 'live',
    packageId: 'com.stylesnapai.app',
    tagline: 'Snap an outfit and get a style score, colour palette and stylist-grade tips in seconds.',
    description:
      'Photograph an outfit to receive a style score, colour palette, accessory ideas and suggestions for the occasion. StyleSnap also includes a digital wardrobe and supports light and dark themes.',
    features: [
      { title: 'Outfit analysis', body: 'Get a score and suggestions grounded in your photo.' },
      { title: 'Colour and accessories', body: 'Explore palette and accessory suggestions.' },
      { title: 'Occasion-aware advice', body: 'Tailor feedback to your plans and weather.' },
      { title: 'Digital wardrobe', body: 'Keep outfit ideas together in your closet.' },
    ],
    metrics: [
      { k: 'Category', v: 'Lifestyle' },
      { k: 'Installs', v: '50+' },
    ],
    accent: '#8B5CF6',
    icon: 'https://play-lh.googleusercontent.com/fr2RtXpnbSGy0vlE5HRBMGwXi1ZAD3yO18QShqXgs4ag_BoG5ghagAMngNYFkNM7p8vU2W72IG6EKF9lLCwu=s192',
    banner: 'https://play-lh.googleusercontent.com/gQ1AXHNopX2gK-hu_R4Bn5l7JiUh5pwODGWnKg250fuwecV8kHaICwxOeFRZdbPiXX4umk6qehbVF8e79FfdJA=w1024-h500',
    screenshots: [
      'https://play-lh.googleusercontent.com/NYOmyl6fFyo2W-3pfO3z2xfCNOB9wS1Pr4rKbwv3xdNaWQCJ63bHgMPturVlOqtrWV_jTgSoXhMEi_YThPzKJg=w540-h1080',
      'https://play-lh.googleusercontent.com/COCgpmvxJg_yt84ri8_5BAzOUamLl8w5Zt_SC35bgxlzKaaU3qLFcsg-NOuZzOPgu2Ru16aW8fWdi3_GO8yS=w540-h1080',
      'https://play-lh.googleusercontent.com/pv_kEgtMwNZKfpAid1_DMQfmaA0rxjSv-S3JT9VIz6KfQO3v354Hz0tlcfAFSMZYOozt-GZoXI4mdlMZM-En=w540-h1080',
    ],
    featured: true,
  },
  {
    slug: 'finsnap',
    name: 'FinSnap Ai: Receipt Scanner',
    short: 'FinSnap Ai',
    category: 'Finance',
    status: 'live',
    packageId: 'com.technicalcorp.finsnapai',
    tagline: 'Scan any receipt and let AI track, categorise and summarise your spending automatically.',
    description:
      'Point the camera at a receipt and FinSnap extracts line items with OCR, classifies each one, and rolls everything into a live balance with category breakdowns and weekly insights.',
    features: [
      { title: 'Instant OCR', body: 'Line-item extraction from crumpled paper.' },
      { title: 'Auto categories', body: 'Groceries, dining, transport, shopping.' },
      { title: 'Spending insights', body: 'Weekly AI summary of where money went.' },
      { title: 'Manual entries', body: 'Add income and expenses with category, notes and currency.' },
    ],
    metrics: [{ k: 'Category', v: 'Finance' }],
    accent: '#14B8A6',
    icon: 'https://play-lh.googleusercontent.com/BkSxrCjQLxelU_vX8hNc4z-wMY7CJLbzQUPo4-7ZZEzbChHMZX-qmfcNeuzTf8oBNfMamp2weaT4exPyf7oSDQ=s192',
    banner: 'https://play-lh.googleusercontent.com/HaJ6JVoVBoQsVEzXIVwBSiz2RsR3M4EZXbYTA-cJfainI8Sj_bAJT44hTAH0k7Bb3tY3Bo4OyIJ_ux2IRdzw=w1024-h500',
    screenshots: [
      'https://play-lh.googleusercontent.com/0cKaepu7DsS_pgl9f9yuasXRdbxAlovlwJhc8x7zQMJY38EeNRMB_MnLI5Y21NPTLwJZ8OpYW3FlNYydS5U-ug=w540-h1080',
      'https://play-lh.googleusercontent.com/npLeYwQjN0QtnGj-lcAcLNGIOj9E-_jecTAsBSEM3Kaxtj-I6-RdSlSsnmlpNMt4LU7VHJdB2UbDfrJNEqnr4qg=w540-h1080',
      'https://play-lh.googleusercontent.com/eiWWRGmiGCpA2sa0vUzUUtxLL-9Ai8Z7QplVIlR1_frdzAoUZmsRwLu85D0nhxShK8wqjmkyKI1e1DGCs5ALKg=w540-h1080',
    ],
    featured: true,
  },
  {
    slug: 'ruya-ai',
    name: 'Ruya AI: Khwab ki Tabeer',
    short: 'Ruya AI',
    category: 'Islamic',
    status: 'live',
    packageId: 'com.technicalcorp.khwaabkitabeer',
    tagline: 'AI dream interpretation inspired by Ibn Sirin, in Urdu, Roman Urdu and English.',
    description:
      'Describe a dream in your own words and Ruya AI returns an interpretation grounded in classical Islamic dream literature, with the symbolism explained rather than just asserted.',
    features: [
      { title: 'Ibn Sirin grounded', body: 'Answers cite classical symbolism.' },
      { title: 'Three languages', body: 'Urdu, Roman Urdu and English.' },
      { title: 'Private journal', body: 'Dream history saved on-device.' },
      { title: 'Respectful tone', body: 'No fortune-telling, no fear-mongering.' },
    ],
    metrics: [{ k: 'Category', v: 'Lifestyle' }],
    accent: '#D4A537',
    icon: 'https://play-lh.googleusercontent.com/5w2pi9f-eU0QgH-T8YddIpJ3n5tWf-1AfFSbGMk6LKfIv-Tv2erZCQeLIJe1BYDjCtPxe5D7U0qfmvzyPM9O=s192',
    banner: 'https://play-lh.googleusercontent.com/6kK09k0GU_vocJOQOoGL1eqQ1e47RxtlsJmVK55fLTjXOSxmabej8g-4Tb823bfpxsEn-DAFBHGKCKvnzZsM0w=w1024-h500',
    screenshots: [
      'https://play-lh.googleusercontent.com/qWHtKPKoGDf3jQsSRcEZ1D0IEQHURf4W8ZvUaMPKrpt5pHZqavxdro1zE0bipqCX20oYCIrENLGKpTZd5BWJ=w540-h1080',
      'https://play-lh.googleusercontent.com/ABOz5jfrzk7lhPz4qgokgVrWYG0-bH6Awb97oyW_kTtbQSOyyXo05lfaygcK9296xMVbvVbXw4vLNwE97IIyoQ=w540-h1080',
      'https://play-lh.googleusercontent.com/cpPQsAGbvUVZIp4DRPkEs7OPVDDUzbRew8Dw0-3Io1P3Nfxr6A7oCGTIoWQfC_mMTVadRq9_XEkHiv7_1sXqudM=w540-h1080',
    ],
    featured: true,
  },
  {
    slug: 'zakat-calculator-pk',
    name: 'Zakat Calculator PK 2026',
    short: 'Zakat Calc 2026',
    category: 'Islamic',
    status: 'live',
    packageId: 'com.islamiccalc.pk',
    tagline: 'Calculate Zakat, Ushr, Fidyah, Kaffarah and Qurbani with live gold and silver rates.',
    description:
      'A complete Pakistani Zakat toolkit — nisab thresholds computed against live gold and silver rates, with separate calculators for Ushr, Fidyah, Kaffarah and Qurbani shares.',
    features: [
      { title: 'Live metal rates', body: 'Nisab recalculated against today’s rates.' },
      { title: 'Five calculators', body: 'Zakat, Ushr, Fidyah, Kaffarah, Qurbani.' },
      { title: 'PKR native', body: 'Built around Pakistani rates and practice.' },
      { title: 'Save & share', body: 'Export a breakdown for your records.' },
    ],
    metrics: [{ k: 'Category', v: 'Finance' }],
    accent: '#C9A227',
    icon: 'https://play-lh.googleusercontent.com/9rh6KnvyOXIJolXVUxe2m1cTx74tDxe1DtL8xmj3yNV79GZMQetPT-1qz0VUdkT0di7uxg17aFn-UqqOaDYG8A=s192',
    banner: 'https://play-lh.googleusercontent.com/X7VWaQuyk7DMQT3h1uff46bEsTbiuDIEbufTd9BqQ6LtwKnvM1zmpGTqUJcyIW7mbS0MK5u5fSGxF4gIHRjk=w1024-h500',
    screenshots: [
      'https://play-lh.googleusercontent.com/FOO46D1kf88_sjtsDs-pJUdrDa8fzpFyiy73mxs-HjXWVgQMmMrpLm5i1qC6k-f8LCd8i1CwDWljlh6HAqqxdQ=w540-h1080',
      'https://play-lh.googleusercontent.com/JtSCas9u_jqRBr51s1CW7Dc46qfuHGxRyD7Cq0VGmzaY6EhYqh7g4wisGvLvghdteB-I4Q9_EC-yX3dE-ePhqw=w540-h1080',
      'https://play-lh.googleusercontent.com/qQYZRoVB_79aaHOtkOJOupPH-kYZqYnM97u436SuOI-vPCpJVsqZ1MZQWRkSx26MqRmqR02dx3YKoSjV1v02RQ=w540-h1080',
    ],
    featured: false,
  },
  {
    slug: 'paisaly',
    name: 'Paisaly: Earn Real Money',
    short: 'Paisaly',
    category: 'Finance',
    status: 'live',
    packageId: 'com.paisaly.app',
    tagline: 'Complete tasks, refer friends and withdraw earnings to EasyPaisa or JazzCash.',
    description:
      'A rewards app built for Pakistan: finish short tasks, build a referral tree, and cash out straight into EasyPaisa or JazzCash with fast, verified withdrawals.',
    features: [
      { title: 'Local payouts', body: 'EasyPaisa and JazzCash withdrawals.' },
      { title: 'Refer & earn', body: 'Invite friends and earn on their activity.' },
      { title: 'Daily tasks', body: 'Fresh task board every morning.' },
      { title: 'Transparent ledger', body: 'Every rupee traced in your history.' },
    ],
    metrics: [{ k: 'Category', v: 'Finance' }],
    accent: '#10B981',
    icon: 'https://play-lh.googleusercontent.com/MTwXel1-GQxDS037kwymXu60tuOP-h8T0EIsgw-wKlvnhNNjU9cxdxypH_1h-S9iG47BqbaM7w_x8qv2kzAkYA=s192',
    banner: 'https://play-lh.googleusercontent.com/LalMse_GO-MNBT32VAX_A-xfh5S9nhABsdj6-fCCPqMdOMLF8KcipndFgT8fZWhjbUaIG4Ws48W0ppSLhshq-Q=w1024-h500',
    screenshots: [
      'https://play-lh.googleusercontent.com/AtDSzibT1IUx_XCk6aI5cO29T9u3XX6IM6T9_wnqw4RWLEeg-ToMK0DMIN7XYR50xwzvWlbZy-UD9Bo9iTo9hw=w540-h1080',
      'https://play-lh.googleusercontent.com/ddwtOwnyXf_tBaNBAmBtLiGbF4W0-y0UNGPpSVTGeQ7XIYlZhnrPPrS5yBd1plivFbaaI6jsg4vNe7_pievb=w540-h1080',
      'https://play-lh.googleusercontent.com/2uzEeSlAiWy82WbOQ3DJFSDjy4ltlihbYa0dxOlF6IVsvkFQ9bO59xoObzPVK5y9eqU3dBgQ8pDavDoshP_N=w540-h1080',
    ],
    featured: false,
  },
  {
    slug: 'termuxpert',
    name: 'TermuXpert',
    short: 'TermuXpert',
    category: 'Education',
    status: 'live',
    packageId: 'io.termuxpert.app',
    tagline: 'A complete Termux and Linux command handbook with an ethical hacking learning toolkit.',
    description:
      'Every Termux command organised into categories with examples, plus a documented ethical-hacking tool reference covering purpose, install steps and responsible usage. Built for students and security learners.',
    features: [
      { title: 'Searchable library', body: 'Every command with a copy button.' },
      { title: 'Termux-API guide', body: 'Toast, dialog, clipboard, notifications.' },
      { title: 'Tool reference', body: 'Install steps and safe-usage notes.' },
      { title: 'Works offline', body: 'The whole handbook ships in the app.' },
    ],
    metrics: [
      { k: 'Category', v: 'Education' },
      { k: 'Installs', v: '1K+' },
    ],
    accent: '#3B82F6',
    icon: 'https://play-lh.googleusercontent.com/W1mm_NmdfS2p6lnVKcFF5RYAQcEcnsWI3ZQtYNwAHTY6XrYKjXRRKR2ZmbWExlJ_-_TbulPqLmeTEa_YS-ex_g=s192',
    banner: 'https://play-lh.googleusercontent.com/GCidT_m70VVf36BZZktDrJIKWTAoK0I62NoaIOfK0EfSkFxZSwJ2CazOimpwrYbiO68nTfIbWLnrYtLPIeXjkA=w1024-h500',
    screenshots: [
      'https://play-lh.googleusercontent.com/uzfLYrvNlBWEwHoV_JSTUCdS-9cxmqPgz01i93d-KPcXNLlntuocnQgiuVCmdbaRe_kJWOdvJI7jQaCj7xMD=w540-h1080',
      'https://play-lh.googleusercontent.com/-v17E4BGu-oSH6Xn5iy2xZkgqXUa7Woxe7Cn-dK-SRj0xYqokFnGkdjmk62wqc_aNEK23o3FvMhtCglsT0WyMg=w540-h1080',
      'https://play-lh.googleusercontent.com/DWYpLEEu_tCA5vtf51ALyULgksLyg3rm40ItMghJn-v7mJ97QrMd3ahAs223AxAQ4Wo7IlENAN2BIl6ZHleaNw=w540-h1080',
    ],
    featured: false,
  },
  {
    slug: 'statica',
    name: 'Statica: Status Saver Download',
    short: 'Statica',
    category: 'Utilities',
    status: 'live',
    packageId: 'com.statica.app',
    tagline: 'Preview and save WhatsApp statuses in a single tap.',
    description:
      'Browse photo and video statuses you have viewed, preview them in full screen, and save or share them from a dedicated gallery. Supports WhatsApp and WhatsApp Business statuses.',
    features: [
      { title: 'One-tap save', body: 'Photos and videos straight to gallery.' },
      { title: 'Full-screen preview', body: 'Check before you download.' },
      { title: 'Repost ready', body: 'Share saved statuses anywhere.' },
      { title: 'Tiny footprint', body: 'Fast on low-end devices.' },
    ],
    metrics: [{ k: 'Category', v: 'Tools' }],
    accent: '#06B6D4',
    icon: 'https://play-lh.googleusercontent.com/tYwjxpabx7D2Jof1xyX8pWP2p0o8ZzFE2ivENghy28FSMrglm12rsLkY-FMdTwu_enmFHhqn0KTJZhHSnH3X=s192',
    banner: 'https://play-lh.googleusercontent.com/A-NhChxynk83R50IEk4_XIit2Q4yqdFolbdXFCcTRaALAey0eOJh9uCPTooMJdCTtPvNBXgc4EfdSZPMkrLtuQ=w1024-h500',
    screenshots: [
      'https://play-lh.googleusercontent.com/Dk1-BL6zodowXOLfNzd2cNLjaiZHVO8K1JrCIyXZWrfyBStKC11u4IjDJU743tjYyC1ykibdK2YNmtCtY1CCuw=w540-h1080',
      'https://play-lh.googleusercontent.com/8kGaneBJWmh-16phTUMGo-wS0JqFMvyU0jiLJyp-gdsSggSaTBzIrqU-HRCbFh-sLKXpVeZryD8NIftQC8joA74=w540-h1080',
      'https://play-lh.googleusercontent.com/hkkyfoIOQaR0GwHhIW9A1ANneDnBm99EbOoCCPIkDVCPtqtFGwVDspTnSnwSj003cDdKEoUNyCeKvXNdUQWKOQ=w540-h1080',
    ],
    featured: false,
  },
  {
    slug: 'mergemint',
    name: 'MergeMint - Coin Merge Puzzle',
    short: 'MergeMint',
    category: 'Games',
    status: 'live',
    packageId: 'com.technicalcorp.mergemint',
    tagline: 'Relaxing coin-merge puzzle with 50+ levels, daily rewards and boosters.',
    description:
      'Drag identical coins together to merge them into bigger ones across 50+ hand-crafted levels, with daily streak rewards, four boosters, cloud save and full offline play.',
    features: [
      { title: '50+ levels', body: 'Hand-crafted merge puzzles.' },
      { title: 'Daily streaks', body: 'Rewards that grow to a day-7 bonus.' },
      { title: 'Four boosters', body: 'Shuffle, undo, extra moves, double score.' },
      { title: 'Plays offline', body: 'Cloud save syncs when you reconnect.' },
    ],
    metrics: [{ k: 'Category', v: 'Puzzle' }],
    accent: '#F59E0B',
    icon: 'https://play-lh.googleusercontent.com/lCY64G4_9ymfXSUcvLnHD5jeEjaBCYKvIeEzKkeVH7o_c9xCVFwPqK4s2BbcdiQLM9Wp4a-toA2T8L2T_1O02g=s192',
    banner: 'https://play-lh.googleusercontent.com/QpwmaEfQdlpMvDgFxN-rRJpm2odBIRAoBJk0sApFgVsHNEZNaCwv6Go8EZmMq4J4dE4GMYUjn5wh8nGZIsjdyAQ=w1024-h500',
    screenshots: [
      'https://play-lh.googleusercontent.com/Ha5BSrh8OSNFQp40GHVScXtx0OjUQOH3zSgWKPTQeFBF6uTT1g3_C1FBf91CVJbLVkpz0khFx4h9Vv9TFGWy=w540-h1080',
      'https://play-lh.googleusercontent.com/twt3SeHSGOHbCh8T2i0EIasCyu6IMKSMJuR9m7ye9ZG0ouunozoEc-ZRoFKmuVXbdX2o9oi-Rk-SBQzxCykLCg=w540-h1080',
      'https://play-lh.googleusercontent.com/WWwJioCs0pZy6f5fV1BSUWWu0FolEC-zDF_y_eM5tDJLerAhUaBebXO35Nywh9ew7vgzI2vg46XXDRsPDI7P=w540-h1080',
    ],
    featured: false,
  },
]

export const appCategories = ['All', 'AI Tools', 'Finance', 'Islamic', 'Education', 'Utilities', 'Games']

export const playUrl = (app) =>
  app.packageId ? `https://play.google.com/store/apps/details?id=${app.packageId}` : null

export const featuredApps = apps.filter((a) => a.featured)
