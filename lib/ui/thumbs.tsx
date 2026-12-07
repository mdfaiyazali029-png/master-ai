// Home aur Video par dikhne wale sample cards.
// c1/c2/c3 = card ke rang (hamesha dikhte hain). remote = internet ki sample photo (mile to upar dikhti hai).
// video = sample video ka link (dabane par chalta hai).
export type Thumb = {
  title: string;
  prompt: string;
  c1: string;
  c2: string;
  c3: string;
  remote?: string;
  video?: string;
};

const PIC = (seed: string) => `https://picsum.photos/seed/masterai-${seed}/336/448`;
const VID = (name: string) => `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/${name}.mp4`;

export const IMAGE_THUMBS: Thumb[] = [
  { title: 'Phool', prompt: 'macro photo of an orange flower, soft morning light, shallow depth of field',
    c1: '#f5b878', c2: '#fde7d0', c3: '#f68c3c', remote: PIC('i0') },
  { title: 'Neon', prompt: 'neon purple and pink light painting, glowing abstract smoke, dark background',
    c1: '#3c148c', c2: '#dc3caa', c3: '#7a3cff', remote: PIC('i1') },
  { title: 'Concert', prompt: 'two people in front of blue neon stage lights, cinematic portrait',
    c1: '#0f2878', c2: '#3c146e', c3: '#2878ff', remote: PIC('i2') },
  { title: 'Pahad', prompt: 'misty green mountains at sunrise, cinematic landscape',
    c1: '#28786a', c2: '#d2e6c8', c3: '#1ea078', remote: PIC('i3') },
  { title: 'Sheher', prompt: 'night city street with warm lights and light rain, cinematic',
    c1: '#781e46', c2: '#faaa46', c3: '#f04664', remote: PIC('i4') },
];

export const VIDEO_THUMBS: Thumb[] = [
  { title: 'Dance', prompt: 'a street dancer performing in a city, energetic, cinematic',
    c1: '#146eaa', c2: '#6ec8eb', c3: '#00a0e6', remote: PIC('v0'), video: VID('ForBiggerBlazes') },
  { title: 'Gym', prompt: 'people working out in a modern gym, slow motion',
    c1: '#233246', c2: '#6e7d91', c3: '#506482', remote: PIC('v1'), video: VID('ForBiggerEscapes') },
  { title: 'Raat', prompt: 'a man sitting alone at night near a warm fire, cinematic',
    c1: '#1e0f0a', c2: '#be5a1e', c3: '#f08228', remote: PIC('v2'), video: VID('ForBiggerFun') },
  { title: 'Robot', prompt: 'a friendly white robot in a bright room, smooth camera move',
    c1: '#96a5b4', c2: '#ebf0f5', c3: '#7896c8', remote: PIC('v3'), video: VID('ForBiggerJoyrides') },
];
