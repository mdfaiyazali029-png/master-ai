// "Master" ka dimaag: aapka kaam padhkar sahi tool chunta hai (jaise staff ko kaam baantna).
// Abhi shabdon se pehchanta hai, baad mein AI se bhi pehchanwaya ja sakta hai.
export type Route = { to: string; prompt: string; tool: string };

const has = (s: string, words: string[]) => words.some((w) => s.includes(w));

export function routeTask(text: string): Route {
  const t = text.trim();
  const s = t.toLowerCase();
  if (has(s, ['image', 'photo', 'tasveer', 'poster', 'logo', 'banner', 'pic', 'picture', 'तस्वीर', 'पोस्टर']))
    return { to: '/image', prompt: t, tool: 'Image' };
  if (has(s, ['video', 'reel', 'shorts', 'वीडियो', 'रील']))
    return { to: '/video', prompt: t, tool: 'Video' };
  if (has(s, ['code', 'app banao', 'website', 'script', 'function', 'html', 'python', 'program', 'कोड']))
    return { to: '/code', prompt: t, tool: 'Code' };
  if (has(s, ['translate', 'anuvad', 'sudhar', 'hindi mein', 'english mein', 'caption', 'shorten', 'chhota karo', 'अनुवाद']))
    return { to: '/editor', prompt: t, tool: 'Editor' };
  return { to: '/chat', prompt: t, tool: 'Chat' };
}

// Dukaandaar ke roz ke kaam: ek dabao mein sahi tool, tayyar prompt ke saath.
export const SHOP_TASKS: { label: string; to: string; prompt: string }[] = [
  { label: 'Offer poster', to: '/image', prompt: 'colorful sale offer poster for an Indian retail shop, bold headline area, festive colors' },
  { label: 'Customer ko message', to: '/chat', prompt: 'Mere customer ko bhejne ke liye ek chhota, vinamra WhatsApp message likho. Baat: ' },
  { label: 'Product caption', to: '/editor', prompt: 'Mere product ke liye aakarshak caption: ' },
  { label: 'Dukaan ki reel', to: '/video', prompt: 'a 15 second reel showing a small shop opening in the morning, warm light, customers smiling' },
  { label: 'Staff ka kaam', to: '/chat', prompt: 'Mere staff ke liye aaj ke kaam ki saaf list banao. Dukaan ka kaam: ' },
  { label: 'Hisaab ki yaad', to: '/chat', prompt: 'Udhaar maangne ke liye grahak ko vinamra yaad dilane wala message likho. Raqam: ' },
];
