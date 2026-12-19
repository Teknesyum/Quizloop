import type { Question } from '../../../../src/shared/schema/question.ts'
import { canonical, sha256 } from '../hash.ts'

export const ACILIM: Record<string, string> = {
  KOAH: 'kronik obstrüktif akciğer hastalığı',
  PEEP: 'pozitif ekspiryum sonu basıncı',
  ABH: 'akut böbrek hasarı',
  ARDS: 'akut solunum sıkıntısı sendromu',
  YB: 'yoğun bakım',
  RRT: 'böbrek replasman tedavisi',
  SRRT: 'sürekli böbrek replasman tedavisi',
  SVK: 'santral venöz kateter',
  INR: 'uluslararası normalleştirilmiş oran',
  MAP: 'ortalama arter basıncı',
  OAB: 'ortalama arter basıncı',
  EEG: 'elektroensefalografi',
  EMG: 'elektromiyografi',
  TDP: 'taze donmuş plazma',
  DKA: 'diyabetik ketoasidoz',
  GKS: 'Glasgow koma skalası',
  GİS: 'gastrointestinal sistem',
  KB: 'kan basıncı',
  SKB: 'sistolik kan basıncı',
  DKB: 'diyastolik kan basıncı',
  STEMI: 'ST yükselmeli miyokard infarktüsü',
  NSTEMI: 'ST yükselmesiz miyokard infarktüsü',
  NİV: 'invazif olmayan ventilasyon',
  NIV: 'invazif olmayan ventilasyon',
  NİMV: 'invazif olmayan mekanik ventilasyon',
  SAK: 'subaraknoid kanama',
  KİB: 'kafa içi basınç',
  ROSC: 'spontan dolaşımın geri dönüşü',
  GBS: 'Guillain-Barré sendromu',
  QRS: 'ventriküler depolarizasyon kompleksi',
  QT: 'ventriküler repolarizasyon süresi',
  SVB: 'santral venöz basınç',
  IPAP: 'inspiratuvar pozitif hava yolu basıncı',
  EPAP: 'ekspiratuvar pozitif hava yolu basıncı',
  KPR: 'kardiyopulmoner resüsitasyon',
  VİP: 'ventilatör ilişkili pnömoni',
  BOS: 'beyin omurilik sıvısı',
  ADH: 'antidiüretik hormon',
  ALT: 'alanin aminotransferaz',
  AST: 'aspartat aminotransferaz',
  ALP: 'alkalen fosfataz',
  GGT: 'gama-glutamil transferaz',
  LDH: 'laktat dehidrogenaz',
  CK: 'kreatin kinaz',
  DMAH: 'düşük molekül ağırlıklı heparin',
  UFH: 'fraksiyone olmayan heparin',
  CIRCI: 'kritik hastalıkla ilişkili kortikosteroid yetersizliği',
  PKG: 'perkütan koroner girişim',
  ECMO: 'ekstrakorporeal membran oksijenasyonu',
  TIPS: 'transjuguler intrahepatik portosistemik şant',
  TRALI: 'transfüzyonla ilişkili akut akciğer hasarı',
  TACO: 'transfüzyonla ilişkili dolaşım yüklenmesi',
  HIT: 'heparin kaynaklı trombositopeni',
  HITT: 'heparin kaynaklı trombositopeni ve tromboz',
  KBY: 'kronik böbrek yetmezliği',
  KBH: 'kronik böbrek hastalığı',
  PPV: 'nabız basıncı değişkenliği',
  SVV: 'atım hacmi değişkenliği',
  CI: 'kardiyak indeks',
  BNP: 'B tipi natriüretik peptid',
  ABP: 'arteriyel kan basıncı',
  PIP: 'tepe inspiratuvar basınç',
  SOFA: 'ardışık organ yetmezliği değerlendirmesi',
  GVHD: 'graft versus host hastalığı',
  SVR: 'sistemik vasküler direnç',
  YAOS: 'yüksek akımlı oksijen sistemi',
  NSE: 'nöron spesifik enolaz',
  VTE: 'venöz tromboembolizm',
  DVT: 'derin ven trombozu',
  KDIGO: 'Kidney Disease: Improving Global Outcomes',
  RTA: 'renal tübüler asidoz',
  REBOA: 'aortun endovasküler balonla tıkanması',
  KAH: 'koroner arter hastalığı',
  AKS: 'akut koroner sendrom',
  EKO: 'ekokardiyografi',
  KKB: 'kalsiyum kanal blokeri',
  SIMV: 'senkronize aralıklı zorunlu ventilasyon',
  MSSA: 'metisiline duyarlı Staphylococcus aureus',
  IVIG: 'intravenöz immünglobülin',
  RASS: 'Richmond ajitasyon-sedasyon skalası',
  HELLP: 'hemoliz, yüksek karaciğer enzimleri, düşük trombosit sendromu',
  CMV: 'sitomegalovirüs',
  ATN: 'akut tübüler nekroz',
  BUN: 'kan üre azotu',
  HHS: 'hiperozmolar hiperglisemik durum',
  SIRS: 'sistemik inflamatuvar yanıt sendromu',
  POCUS: 'yatak başı ultrasonografi',
  LVEDP: 'sol ventrikül diyastol sonu basıncı',
  PCWP: 'pulmoner kapiller kama basıncı',
  PAWP: 'pulmoner arter kama basıncı',
  FVC: 'zorlu vital kapasite',
  DTR: 'derin tendon refleksleri',
  SSEP: 'somatosensoriyel uyarılmış potansiyeller',
  APACHE: 'Akut Fizyoloji ve Kronik Sağlık Değerlendirmesi',
  BMI: 'beden kütle indeksi',
  PN: 'parenteral nütrisyon',
  TPN: 'total parenteral nütrisyon',
  YDP: 'yeni donmuş plazma',
  ABO: 'ABO kan grubu sistemi',
  TXA: 'traneksamik asit',
  VKA: 'K vitamini antagonisti',
  ACE: 'anjiyotensin dönüştürücü enzim',
  TVS: 'toplam vücut suyu',
  TURP: 'transüretral prostat rezeksiyonu',
  PVC: 'prematür ventriküler kontraksiyon',
  MSS: 'merkezi sinir sistemi',
  USG: 'ultrasonografi',
  PAK: 'pulmoner arter kateteri',
  AVNRT: 'atrioventriküler nodal reentran taşikardi',
  ETT: 'endotrakeal tüp',
  BIS: 'bispektral indeks',
  AMI: 'akut miyokard infarktüsü',
  VSD: 'ventriküler septal defekt',
  SVT: 'supraventriküler taşikardi',
  EF: 'ejeksiyon fraksiyonu',
  VAD: 'ventriküler yardımcı cihaz',
  LMA: 'laringeal maske hava yolu',
  PSV: 'basınç destekli ventilasyon',
  DWI: 'difüzyon ağırlıklı görüntüleme',
  CVP: 'santral venöz basınç',
  AVM: 'arteriyovenöz malformasyon',
  DSA: 'dijital subtraksiyon anjiyografi',
  SGA: 'subjektif global değerlendirme',
  MNA: 'Mini Nütrisyonel Değerlendirme',
  PEG: 'perkütan endoskopik gastrostomi',
  TTP: 'trombotik trombositopenik purpura',
  HLA: 'insan lökosit antijeni',
  EBV: 'Epstein-Barr virüsü',
  ARB: 'anjiyotensin reseptör blokeri',
  GFH: 'glomerüler filtrasyon hızı',
  SLED: 'uzun süreli düşük verimli diyaliz',
  HES: 'hidroksietil nişasta',
  MODY: 'gençlerde başlayan erişkin tipi diyabet',
  ACTH: 'adrenokortikotropik hormon',
  NEWS: 'Ulusal Erken Uyarı Skoru',
  MEWS: 'Modifiye Erken Uyarı Skoru',
  ESBL: 'genişlemiş spektrumlu beta-laktamaz',
  DNC: 'dolaşım durması sonrası nörolojik ölçüt',
  PRİS: 'propofol infüzyon sendromu',
  GABA: 'gama-aminobütirik asit',
  CPAP: 'sürekli pozitif hava yolu basıncı',
  FRK: 'fonksiyonel rezidüel kapasite',
  MRG: 'manyetik rezonans görüntüleme',
  NRS: 'Nütrisyonel Risk Taraması',
  NUTRIC: 'Kritik Hastalarda Nütrisyon Riski Skoru',
  SAS: 'Sedasyon-Ajitasyon Skalası',
  CAM: 'Karışıklık Değerlendirme Yöntemi',
  LAP: 'sol atriyum basıncı',
  RAS: 'renin-anjiyotensin sistemi',
  MV: 'mekanik ventilasyon',
  SSD: 'spontan solunum denemesi',
  YBÜ: 'yoğun bakım ünitesi',
  İKB: 'kafa içi basınç',
  İABP: 'intraaortik balon pompası',
  İAB: 'intraabdominal basınç',
  IU: 'uluslararası birim',
  PPİ: 'proton pompa inhibitörü',
  NSAİİ: 'steroid olmayan antiinflamatuvar ilaç',
  TS: 'trombosit süspansiyonu',
  HTLV: 'insan T-hücreli lösemi virüsü',
  BD: 'beyin ölümü',
  VKİ: 'vücut kitle indeksi',
  UA: 'kararsız angina',
  CO: 'kardiyak debi',
  PS: 'basınç desteği'
}

const HARF = 'A-Za-zÇĞİÖŞÜçğıöşüâîû0-9'

function ilkSatir(md: string): [string, string] {
  const i = md.indexOf('\n\n')
  if (i > 0 && md.slice(0, i).includes('  \n')) return [md.slice(0, i + 2), md.slice(i + 2)]
  return ['', md]
}

export function kisaltmaAc(md: string): string {
  const [baslik, govde] = ilkSatir(md)
  let s = govde
  for (const [k, acilim] of Object.entries(ACILIM)) {
    const bos = new RegExp(`(?<![${HARF}-])${k}(?![${HARF}-])`)
    if (!bos.test(s)) continue
    if (new RegExp(`(?<![${HARF}])${k}(?:'[a-zçğıöşü]+)?\\*{0,2} \\(`).test(s)) continue
    if (new RegExp(`\\(${k}\\)`).test(s)) continue
    const re = new RegExp(`(?<![${HARF}-])(\\*{0,2})${k}(\\*{0,2})((?:'[a-zçğıöşü]+)?)(\\*{0,2})(?![${HARF}-])`)
    s = s.replace(re, (_m, a, b, ek, c) => `${a}${k}${b}${ek}${c} (${acilim})`)
  }
  return baslik + s
}

export function kisaltmaSoru(q: Question): Question {
  const metin = (t: { type: string; md?: string }) =>
    t.type === 'text' && typeof t.md === 'string' ? { ...t, md: kisaltmaAc(t.md) } : t
  const ham = {
    ...q,
    stem: { ...q.stem, md: kisaltmaAc(q.stem.md) },
    choices: q.choices?.map((c) => ({ ...c, md: kisaltmaAc(c.md) })),
    distractors: q.distractors
      ? Object.fromEntries(Object.entries(q.distractors).map(([a, v]) => [a, kisaltmaAc(v)]))
      : q.distractors,
    solution: q.solution.map((t) => metin(t as { type: string; md?: string })) as Question['solution'],
    anlatim: q.anlatim?.map((t) => metin(t as { type: string; md?: string })) as Question['anlatim']
  }
  return {
    ...ham,
    contentHash: sha256(
      canonical({
        stem: ham.stem,
        choices: ham.choices,
        correct: ham.correct,
        beklenenCevap: ham.beklenenCevap,
        solution: ham.solution
      })
    )
  }
}
