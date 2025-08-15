export interface QuickLinkPreset {
  label: string;
  url: string;
  emoji?: string;
  color?: string;
}

export interface QuickLinkCategory {
  id: string;
  name: string;
  items: QuickLinkPreset[];
}

export const quickLinkCatalog: QuickLinkCategory[] = [
  {
    id: 'communication',
    name: 'Communication',
    items: [
      { label: 'Gmail', url: 'https://mail.google.com', emoji: '📧' },
      { label: 'Outlook', url: 'https://outlook.office.com', emoji: '📨' },
      { label: 'Yahoo Mail', url: 'https://mail.yahoo.com', emoji: '✉️' },
      { label: 'Fastmail', url: 'https://www.fastmail.com', emoji: '📬' },
      { label: 'Slack', url: 'https://slack.com', emoji: '💬' },
      { label: 'Discord', url: 'https://discord.com', emoji: '🎧' },
      { label: 'Telegram Web', url: 'https://web.telegram.org', emoji: '📨' },
      { label: 'WhatsApp Web', url: 'https://web.whatsapp.com', emoji: '💬' },
      { label: 'Proton Mail', url: 'https://mail.proton.me', emoji: '🛡️' },
    ],
  },
  {
    id: 'development',
    name: 'Development',
    items: [
      { label: 'GitHub', url: 'https://github.com', emoji: '🐙' },
      { label: 'GitLab', url: 'https://gitlab.com', emoji: '🦊' },
      { label: 'Bitbucket', url: 'https://bitbucket.org', emoji: '🧰' },
      { label: 'Stack Overflow', url: 'https://stackoverflow.com', emoji: '🧠' },
      { label: 'npm', url: 'https://www.npmjs.com', emoji: '📦' },
      { label: 'Docker Hub', url: 'https://hub.docker.com', emoji: '🐳' },
      { label: 'MDN Web Docs', url: 'https://developer.mozilla.org', emoji: '📚' },
      { label: 'Codesandbox', url: 'https://codesandbox.io', emoji: '🧪' },
      { label: 'Vercel', url: 'https://vercel.com', emoji: '▲' },
    ],
  },
  {
    id: 'learning',
    name: 'Learning',
    items: [
      { label: 'Khan Academy', url: 'https://www.khanacademy.org', emoji: '🎓' },
      { label: 'Coursera', url: 'https://www.coursera.org', emoji: '🎓' },
      { label: 'edX', url: 'https://www.edx.org', emoji: '🎓' },
      { label: 'Udemy', url: 'https://www.udemy.com', emoji: '📘' },
      { label: 'freeCodeCamp', url: 'https://www.freecodecamp.org', emoji: '🧑‍💻' },
      { label: 'W3Schools', url: 'https://www.w3schools.com', emoji: '📗' },
    ],
  },
  {
    id: 'productivity',
    name: 'Productivity',
    items: [
      { label: 'Google Drive', url: 'https://drive.google.com', emoji: '📁' },
      { label: 'Dropbox', url: 'https://www.dropbox.com', emoji: '🗂️' },
      { label: 'OneDrive', url: 'https://onedrive.live.com', emoji: '☁️' },
      { label: 'Notion', url: 'https://www.notion.so', emoji: '🗒️' },
      { label: 'Evernote', url: 'https://www.evernote.com', emoji: '📝' },
      { label: 'Todoist', url: 'https://todoist.com', emoji: '✅' },
      { label: 'Google Calendar', url: 'https://calendar.google.com', emoji: '📅' },
    ],
  },
  {
    id: 'media',
    name: 'Media',
    items: [
      { label: 'YouTube', url: 'https://youtube.com', emoji: '▶️' },
      { label: 'Netflix', url: 'https://www.netflix.com', emoji: '🎬' },
      { label: 'Twitch', url: 'https://www.twitch.tv', emoji: '🎮' },
      { label: 'Spotify', url: 'https://open.spotify.com', emoji: '🎧' },
      { label: 'SoundCloud', url: 'https://soundcloud.com', emoji: '🎶' },
      { label: 'Plex', url: 'https://app.plex.tv', emoji: '🟠' },
    ],
  },
  {
    id: 'news',
    name: 'News',
    items: [
      { label: 'BBC', url: 'https://www.bbc.com', emoji: '📰' },
      { label: 'CNN', url: 'https://www.cnn.com', emoji: '🗞️' },
      { label: 'The Verge', url: 'https://www.theverge.com', emoji: '📰' },
      { label: 'Hacker News', url: 'https://news.ycombinator.com', emoji: '🧑‍💻' },
      { label: 'Reddit', url: 'https://www.reddit.com', emoji: '👽' },
    ],
  },
  {
    id: 'shopping',
    name: 'Shopping',
    items: [
      { label: 'Amazon', url: 'https://www.amazon.com', emoji: '🛒' },
      { label: 'eBay', url: 'https://www.ebay.com', emoji: '🛍️' },
      { label: 'Etsy', url: 'https://www.etsy.com', emoji: '🧵' },
      { label: 'AliExpress', url: 'https://www.aliexpress.com', emoji: '📦' },
      { label: 'Best Buy', url: 'https://www.bestbuy.com', emoji: '💡' },
    ],
  },
  {
    id: 'finance',
    name: 'Finance',
    items: [
      { label: 'PayPal', url: 'https://www.paypal.com', emoji: '💳' },
      { label: 'Stripe', url: 'https://dashboard.stripe.com', emoji: '💳' },
      { label: 'Wise', url: 'https://wise.com', emoji: '💱' },
      { label: 'Coinbase', url: 'https://www.coinbase.com', emoji: '🪙' },
      { label: 'Robinhood', url: 'https://robinhood.com', emoji: '📈' },
    ],
  },
  {
    id: 'travel',
    name: 'Travel',
    items: [
      { label: 'Google Maps', url: 'https://maps.google.com', emoji: '🗺️' },
      { label: 'Booking.com', url: 'https://www.booking.com', emoji: '🏨' },
      { label: 'Airbnb', url: 'https://www.airbnb.com', emoji: '🏡' },
      { label: 'Skyscanner', url: 'https://www.skyscanner.com', emoji: '✈️' },
      { label: 'Tripadvisor', url: 'https://www.tripadvisor.com', emoji: '🌍' },
    ],
  },
  {
    id: 'social',
    name: 'Social',
    items: [
      { label: 'Twitter/X', url: 'https://twitter.com', emoji: '🐦' },
      { label: 'Facebook', url: 'https://facebook.com', emoji: '📘' },
      { label: 'Instagram', url: 'https://instagram.com', emoji: '📸' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com', emoji: '💼' },
      { label: 'TikTok', url: 'https://www.tiktok.com', emoji: '🎵' },
    ],
  },
  {
    id: 'gaming',
    name: 'Gaming',
    items: [
      { label: 'Steam', url: 'https://store.steampowered.com', emoji: '🎮' },
      { label: 'Epic Games', url: 'https://store.epicgames.com', emoji: '🎮' },
      { label: 'GOG', url: 'https://www.gog.com', emoji: '🕹️' },
      { label: 'IGN', url: 'https://www.ign.com', emoji: '📰' },
    ],
  },
];


