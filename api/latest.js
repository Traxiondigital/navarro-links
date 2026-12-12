// Devuelve el último video del canal de YouTube de NAVARRO (sin API key, vía RSS).
const CHANNEL_ID = 'UCno-Y9l4NTyfGh9-w4yqRBA';

const decode = (s) => s
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>');

module.exports = async (req, res) => {
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
    if (!r.ok) throw new Error('feed ' + r.status);
    const xml = await r.text();
    const entry = (xml.match(/<entry>([\s\S]*?)<\/entry>/) || [])[1];
    if (!entry) throw new Error('sin videos');
    const id = (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
    const title = decode((entry.match(/<title>([^<]+)<\/title>/) || [])[1] || '');
    const published = (entry.match(/<published>([^<]+)<\/published>/) || [])[1] || null;
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
    res.status(200).json({ id, title, published, url: `https://youtu.be/${id}` });
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=300');
    res.status(502).json({ error: String(e.message || e) });
  }
};
