import { ImageResponse } from 'next/og';

const covers = {
  "home": [
    "Your name. Your scent.",
    "Private-label perfume manufacturing"
  ],
  "services": [
    "From concept to bottle",
    "Custom fragrance manufacturing"
  ],
  "fragrances": [
    "Find your signature scent",
    "Explore our fragrance library"
  ],
  "packaging": [
    "Presentation matters",
    "Custom bottles and packaging"
  ],
  "portfolio": [
    "Ideas brought to life",
    "Perfume brand inspiration"
  ],
  "about": [
    "The craft behind the scent",
    "Meet Alfaisal Perfumes"
  ],
  "faq": [
    "Your questions, answered",
    "Private-label perfume FAQs"
  ],
  "contact": [
    "Start your fragrance journey",
    "Request a private-label consultation"
  ],
  "privacy": [
    "Privacy policy",
    "How we handle your information"
  ],
  "terms": [
    "Terms of service",
    "Our business terms"
  ]
} as const;
const monogram = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%22470%20166%20586%20654%22%20role%3D%22img%22%3E%3Ctitle%3EAl-Faisal%20AF%20monogram%3C%2Ftitle%3E%3Cdefs%3E%3C%2Fdefs%3E%3Cg%20fill%3D%22%23CBA044%22%20fill-rule%3D%22evenodd%22%3E%3Cpath%20d%3D%22M768%20178L825%20231L863%20249L825%20306L759%20305L756%20217L728%20244L744%20304L710%20307L672%20249L709%20232L712%20245L691%20254L714%20300L729%20297L712%20232Z%20M825%20232L802%20296L819%20300L845%20253L823%20245Z%22%2F%3E%3Cpath%20d%3D%22M703%20331C726%20314%20810%20314%20832%20331Q835%20335%20830%20335H706Q700%20335%20703%20331Z%22%2F%3E%3Cpath%20d%3D%22M691%20350H844Q848%20350%20848%20354V356Q848%20359%20844%20359H691Q687%20359%20687%20356V354Q687%20350%20691%20350Z%22%2F%3E%3Cpath%20d%3D%22M698%20374L778%20554Q755%20572%20727%20588C700%20601%20664%20596%20630%20608C578%20625%20557%20669%20536%20711C525%20735%20529%20748%20547%20760C587%20787%20653%20782%20711%20752C671%20787%20622%20805%20575%20802C517%20798%20479%20767%20481%20721C482%20686%20498%20657%20527%20637C503%20667%20494%20700%20515%20732L698%20374Z%20M670%20454L572%20638C605%20603%20641%20589%20686%20585Q708%20583%20724%20579L670%20454Z%22%2F%3E%3Cpath%20d%3D%22M777%20385H1014L1022%20467Q1023%20477%201018%20475Q1015%20474%201012%20463C994%20411%20955%20392%20893%20393H856C852%20423%20855%20474%20857%20510C836%20519%20817%20529%20802%20540L803%20469C803%20429%20798%20395%20777%20385Z%22%2F%3E%3Cpath%20d%3D%22M621%20622C676%20645%20723%20624%20781%20583C850%20534%20903%20502%20950%20506C989%20509%201023%20528%201044%20547C1009%20525%20977%20509%20933%20516C886%20524%20845%20557%20802%20591C733%20647%20688%20661%20621%20622Z%22%2F%3E%3Cpath%20d%3D%22M705%20668C761%20662%20804%20634%20850%20593C901%20548%20944%20522%20990%20524C1012%20525%201031%20535%201044%20547C1005%20528%20974%20534%20936%20555C905%20571%20880%20599%20858%20622C914%20626%20962%20635%20982%20589V689Q980%20693%20978%20686C963%20637%20921%20630%20857%20633C855%20675%20855%20726%20858%20758C861%20784%20878%20798%20909%20808H746C773%20799%20793%20780%20790%20753C787%20731%20767%20692%20754%20662C737%20666%20722%20669%20705%20668Z%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E%0A";

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(covers).map(page => ({ page }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (!Object.prototype.hasOwnProperty.call(covers, page)) return new Response('Not found', { status: 404 });
  const [heading, subtitle] = covers[page as keyof typeof covers];
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#171411', color: '#F7F1E5', padding: 32 }}>
        <div style={{ display: 'flex', width: '100%', height: '100%', border: '2px solid #CBA044', padding: 48, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: 720 }}>
            <div style={{ fontSize: 25, letterSpacing: 5, color: '#D9BC85' }}>ALFAISAL PERFUMES</div>
            <div style={{ width: 100, height: 3, background: '#CBA044', marginTop: 28, marginBottom: 32 }} />
            <div style={{ fontSize: 65, fontWeight: 700, lineHeight: 1.12 }}>{heading}</div>
            <div style={{ fontSize: 30, color: '#D9BC85', marginTop: 24 }}>{subtitle}</div>
            <div style={{ fontSize: 22, color: '#F7F1E5', marginTop: 38 }}>alfaisalperfumes.store</div>
          </div>
          <div style={{ display: 'flex', width: 280, height: 350, alignItems: 'center', justifyContent: 'center' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={monogram} width={250} height={279} alt="" />
          </div>
        </div>
      </div>
    ), { width: 1200, height: 630 }
  );
}
