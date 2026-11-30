import { ExamPaper } from '../types';
import { ALL_QUESTIONS } from './questions';

const pick = (ids: string[]) => ALL_QUESTIONS.filter((q) => ids.includes(q.id));

export const BOARD_EXAMS: ExamPaper[] = [
  {
    id: 'exam-gcps-2024',
    title: 'Membership Theory Papers I & II — Integrated Core Board Exam',
    yearLabel: '2024 Past Board Pattern',
    boardBody: 'Faculty of Family Medicine · Membership Programme',
    description:
      'Official dual-format Membership mock combining Single-Best-Answer MCQs (Paper 1, 75% weight) and Modified Essay Questions (Paper 2, 25% weight) across Family Medicine Principles, Adult Medicine, Emergencies, Paediatrics, and Obstetrics.',
    durationMinutes: 60,
    passMarkPercent: 50,
    objectiveQuestions: pick([
      'q-fm1-01',
      'q-fm1-03',
      'q-fm2-01',
      'q-fm2-03',
      'q-am-01',
      'q-am-02',
      'q-am-04',
      'q-ger-01',
      'q-uro-01',
      'q-surg-01',
      'q-ns-01',
      'q-anes-01',
      'q-em-01',
      'q-ch-01',
      'q-ped-01',
      'q-ped-02',
      'q-wh-01',
      'q-wh-02',
      'q-oph-01',
      'q-mh-01',
    ]),
    subjectiveQuestions: [
      {
        id: 'ex-gcps-24-meq1',
        moduleId: 'adult-med',
        title: 'MEQ 1: Hypertensive Emergency vs Urgency in Primary Care',
        maxMarks: 15,
        scenario:
          'A 55-year-old man with poorly controlled hypertension presents with severe headache, blurred vision, BP 228/134 mmHg, grade III hypertensive retinopathy (flame haemorrhages, cotton-wool spots), and serum creatinine 215 micromol/L.',
        prompt:
          '1. Distinguish hypertensive emergency from urgency in this patient. (5 marks)\n2. State your target blood pressure reduction over the first 1–2 hours and preferred IV agents (and why rapid normalization to 120/80 mmHg is dangerous). (6 marks)\n3. Outline long-term Family Medicine adherence strategies once stabilized. (4 marks)',
        rubric: [
          {
            questionNumber: 1,
            criterion: 'Q1: Differentiation & Target Organ Damage',
            maxMarks: 5,
            guidance: 'Identifies acute target-organ damage (retinopathy, acute kidney injury) defining Hypertensive Emergency.',
            keyPoints: [
              'Diagnoses Hypertensive Emergency (BP >180/120 mmHg WITH acute target-organ damage)',
              'Contrasts with Hypertensive Urgency (severe BP elevation WITHOUT acute organ damage)',
              'Cites specific organ damage here: grade III retinopathy (blurred vision, haemorrhages) and acute renal impairment (creatinine 215)',
            ],
            avoidErrors: [
              'diagnose hypertensive urgency because there is no chest pain',
              'treat purely with oral rest at home',
            ],
          },
          {
            questionNumber: 2,
            criterion: 'Q2: Controlled BP Reduction & IV Agents',
            maxMarks: 6,
            guidance: 'Reduce MAP by max 20–25% in first 1–2 hrs using IV labetalol/nicardipine/hydralazine; avoid precipitous drop causing cerebral/renal ischaemia.',
            keyPoints: [
              'Targets gradual MAP reduction of maximum 20–25% over first 1–2 hours',
              'Selects titratable IV agents (IV labetalol, nicardipine, or cautious IV hydralazine)',
              'Explains danger of rapid normalization to 120/80 mmHg: impaired cerebral/renal autoregulation causing watershed stroke or AKI',
            ],
            avoidErrors: [
              'give sublingual nifedipine',
              'normalize BP rapidly to 120/80 mmHg immediately',
            ],
          },
          {
            questionNumber: 3,
            criterion: 'Q3: Chronic Adherence & Lifestyle Follow-Up',
            maxMarks: 4,
            guidance: 'Addresses pill cost, side effects, home BP log, low-salt DASH diet, and family support.',
            keyPoints: [
              'Simplifies to affordable fixed-dose combination antihypertensives and checks side effects',
              'Implements low-salt DASH diet, home BP diary, family support, and scheduled clinic follow-up',
            ],
            avoidErrors: [
              'stop medications once BP improves',
            ],
          },
        ],
        modelAnswer:
          '1. Hypertensive Emergency is confirmed by BP >180/120 with acute target-organ damage (grade III retinopathy and acute renal impairment), whereas Urgency lacks acute organ damage. 2. Lower Mean Arterial Pressure carefully by no more than 20–25% in the first 1–2 hours using titratable IV labetalol or nicardipine; dropping BP precipitously to 120/80 (or using sublingual nifedipine) impairs cerebral autoregulation and causes watershed stroke/renal ischaemia. 3. Long-term: simplify to fixed-dose combination therapy, screen affordability/side effects, DASH low-salt diet, home BP monitoring, and family support.',
      },
      {
        id: 'ex-gcps-24-meq2',
        moduleId: 'womens-health',
        title: 'MEQ 2: Obstructed Labour & Partograph Decision-Making',
        maxMarks: 15,
        scenario:
          'A 22-year-old primigravida at 39 weeks has been in active labour for 10 hours. On review: cervix remains 6 cm dilated for 4 hours (crossed the Alert and Action lines on the partograph), 3+ moulding, caput succedaneum 3+, Bandl’s ring visible above the symphysis, and fetal heart rate decelerations to 96 bpm.',
        prompt:
          '1. State the diagnosis and list three physical warning signs of uterine rupture/obstruction in this vignette. (5 marks)\n2. Outline immediate resuscitation and definitive obstetric intervention. (7 marks)\n3. Note postnatal preventive counselling for future pregnancies. (3 marks)',
        rubric: [
          {
            questionNumber: 1,
            criterion: 'Q1: Diagnosis & Warning Signs',
            maxMarks: 5,
            guidance: 'Obstructed labour with impending uterine rupture (Action line crossed, 3+ moulding/caput, Bandl’s ring, fetal distress).',
            keyPoints: [
              'Diagnoses Obstructed Labour with impending uterine rupture',
              'Cites 3+ moulding / 3+ caput succedaneum and partograph Alert/Action line crossed',
              'Cites Bandl’s pathological retraction ring and fetal distress (FHR 96 bpm)',
            ],
            avoidErrors: [
              'normal latent phase labour',
              'uncomplicated slow progress',
            ],
          },
          {
            questionNumber: 2,
            criterion: 'Q2: Immediate Stabilization & Delivery',
            maxMarks: 7,
            guidance: 'Stop oxytocin if running, IV fluids, crossmatch blood, IV broad-spectrum antibiotics, catheterize bladder, emergency Caesarean section (never instrumental delivery in obstruction).',
            keyPoints: [
              'Stops oxytocin immediately if running, starts IV fluids + broad-spectrum IV antibiotics, and crossmatches blood',
              'Catheterizes bladder gently (checking for haematuria/pressure)',
              'Performs immediate Emergency Caesarean Section (strictly avoiding vacuum/forceps or oxytocin augmentation)',
            ],
            avoidErrors: [
              'augment with oxytocin',
              'perform vacuum or forceps instrumental delivery',
              'wait 4 more hours for vaginal delivery',
            ],
          },
          {
            questionNumber: 3,
            criterion: 'Q3: Postnatal & Future Pregnancy Plan',
            maxMarks: 3,
            guidance: 'Check for vesico-vaginal fistula (catheter drainage if prolonged obstruction), birth spacing, and elective hospital delivery.',
            keyPoints: [
              'Monitors for vesico-vaginal fistula (prolonged catheter drainage if needed) and PPH/sepsis',
              'Counsels on birth spacing / contraception and planned hospital delivery in future pregnancies',
            ],
            avoidErrors: [
              'home delivery for next pregnancy',
            ],
          },
        ],
        modelAnswer:
          '1. Diagnosis: Obstructed labour with impending uterine rupture (Bandl’s pathological retraction ring, 3+ moulding/caput, crossed Action line, fetal distress 96 bpm). 2. Immediate management: Stop any oxytocin, establish wide-bore IV access with fluids, GXM blood, give IV broad-spectrum antibiotics, insert Foley catheter (note haematuria), and proceed to immediate emergency Caesarean section (contraindicated to use vacuum/forceps or oxytocin). 3. Postnatally monitor for VVF/PPH and counsel on birth spacing and early hospital delivery.',
      },
    ],
  },
  {
    id: 'exam-acute-primary',
    title: 'Past Certification Mock — Acute Medicine, Surgery & Emergency Care',
    yearLabel: '2023 Board Mock',
    boardBody: 'Family Medicine Certification Prep',
    description:
      'High-yield acute-care board simulation testing Adult Medicine, General Surgery, Traumatology, Neurosurgery, Anaesthesia, Urology, and Emergency resuscitation (Objective + Subjective).',
    durationMinutes: 45,
    passMarkPercent: 50,
    objectiveQuestions: pick([
      'q-am-03',
      'q-am-05',
      'q-am-06',
      'q-uro-02',
      'q-uro-03',
      'q-surg-02',
      'q-surg-04',
      'q-surg-05',
      'q-ns-03',
      'q-ns-04',
      'q-ns-05',
      'q-anes-02',
      'q-anes-05',
      'q-em-02',
      'q-em-03',
      'q-em-04',
      'q-em-05',
      'q-lab-03',
    ]),
    subjectiveQuestions: [
      {
        id: 'ex-acute-meq1',
        moduleId: 'emergency-trauma',
        title: 'MEQ 1: Acute Severe Asthma Resuscitation',
        maxMarks: 15,
        scenario:
          'A 27-year-old asthmatic presents unable to complete sentences, RR 34/min, HR 126/min, SpO2 88%, silent chest on auscultation, and PEFR < 33% predicted.',
        prompt:
          '1. Classify the severity of this asthma attack based on the clinical features. (4 marks)\n2. Detail your immediate pharmacological and oxygen therapy. (7 marks)\n3. List three indicators requiring ICU / anaesthetic intubation escalation. (4 marks)',
        rubric: [
          {
            questionNumber: 1,
            criterion: 'Q1: Severity Classification',
            maxMarks: 4,
            guidance: 'Life-threatening asthma (silent chest, SpO2 <92%, PEFR <33%).',
            keyPoints: [
              'Classifies as Life-Threatening Acute Asthma',
              'Cites defining features: silent chest, SpO2 88% (<92%), and PEFR <33% predicted',
            ],
            avoidErrors: [
              'moderate asthma exacerbation',
              'mild intermittent asthma',
            ],
          },
          {
            questionNumber: 2,
            criterion: 'Q2: Immediate Bronchodilator, Steroid & Adjuncts',
            maxMarks: 7,
            guidance: 'High-flow O2 (target 94–98%), oxygen-driven nebulized salbutamol + ipratropium bromide, IV hydrocortisone 100 mg (or oral prednisolone), IV magnesium sulfate 2 g over 20 min.',
            keyPoints: [
              'Administers high-flow oxygen targeting SpO2 94–98%',
              'Gives oxygen-driven nebulized salbutamol 5 mg + ipratropium bromide 0.5 mg',
              'Gives systemic corticosteroid (IV hydrocortisone 100 mg or oral prednisolone 40–50 mg) AND IV magnesium sulfate 2 g over 20 min',
            ],
            avoidErrors: [
              'give sedatives or morphine',
              'give beta blocker',
              'discharge on inhaler alone',
            ],
          },
          {
            questionNumber: 3,
            criterion: 'Q3: ICU Escalation Triggers',
            maxMarks: 4,
            guidance: 'Rising/normal PaCO2, exhaustion/altered consciousness, persistent hypoxia, bradycardia/hypotension.',
            keyPoints: [
              'Exhaustion, confusion, or falling level of consciousness',
              'Normal or rising PaCO2 on ABG, persistent refractory hypoxia (SpO2 <92%), or bradycardia/hypotension',
            ],
            avoidErrors: [
              'wait for respiratory arrest before calling ICU',
            ],
          },
        ],
        modelAnswer:
          '1. Life-threatening acute asthma (silent chest, SpO2 88% <92%, PEFR <33%). 2. Give high-flow oxygen (target SpO2 94–98%), continuous/back-to-back oxygen-driven nebulized salbutamol 5 mg + ipratropium bromide 0.5 mg, IV hydrocortisone 100 mg (or oral prednisolone), and single-dose IV magnesium sulfate 2 g over 20 min (avoid sedatives). 3. Call ICU/anaesthesia urgently for exhaustion/confusion, rising or normal PaCO2, persistent hypoxia, or bradycardia/hypotension.',
      },
    ],
  },
  {
    id: 'exam-maternal-child-comm',
    title: 'Past Certification Mock — Maternal, Child, Geriatric & Community Health',
    yearLabel: '2022 Board Mock',
    boardBody: 'Family Medicine Certification Prep',
    description:
      'Population and life-stage assessment covering Child Health, Women’s Health, Community Health, Occupational Medicine, Geriatrics, and Mental Health.',
    durationMinutes: 45,
    passMarkPercent: 50,
    objectiveQuestions: pick([
      'q-ger-02',
      'q-ger-03',
      'q-ger-04',
      'q-ger-05',
      'q-ch-02',
      'q-ch-03',
      'q-ch-04',
      'q-ch-05',
      'q-ped-03',
      'q-ped-04',
      'q-ped-05',
      'q-wh-03',
      'q-wh-04',
      'q-wh-05',
      'q-mh-02',
      'q-mh-03',
      'q-mh-05',
    ]),
    subjectiveQuestions: [
      {
        id: 'ex-mcc-meq1',
        moduleId: 'child-health',
        title: 'MEQ 1: Neonatal Sepsis & Jaundice Emergency',
        maxMarks: 15,
        scenario:
          'A 36-hour-old term newborn delivered after prolonged rupture of membranes (28 hours) presents with poor feeding, temperature 35.6°C (hypothermia), grunting, and jaundice reaching the palms and soles.',
        prompt:
          '1. State the two primary urgent diagnoses. (4 marks)\n2. List the baseline investigations before initiating therapy. (5 marks)\n3. Outline immediate antimicrobial, thermal, glucose, and phototherapy management. (6 marks)',
        rubric: [
          {
            questionNumber: 1,
            criterion: 'Q1: Diagnosis Recognition',
            maxMarks: 4,
            guidance: 'Early-onset neonatal sepsis (PROM risk + hypothermia/grunting/poor feeding) + severe pathological neonatal jaundice.',
            keyPoints: [
              'Diagnoses Early-Onset Neonatal Sepsis (PROM 28h risk, hypothermia 35.6°C, grunting, poor feeding)',
              'Diagnoses Severe Pathological Neonatal Jaundice / hyperbilirubinaemia (palms & soles involvement, <48h risk of kernicterus)',
            ],
            avoidErrors: [
              'physiological jaundice',
              'benign breastmilk jaundice',
            ],
          },
          {
            questionNumber: 2,
            criterion: 'Q2: Diagnostic Workup',
            maxMarks: 5,
            guidance: 'Blood culture, FBC/CRP, blood glucose, serum total/conjugated bilirubin, blood group/DAT, LP if stable.',
            keyPoints: [
              'Immediate bedside capillary blood glucose + blood culture before antibiotics',
              'Serum total and conjugated bilirubin, FBC/CRP, maternal & baby blood group/DAT (Coombs), and LP when stable',
            ],
            avoidErrors: [
              'wait for culture results before starting antibiotics',
            ],
          },
          {
            questionNumber: 3,
            criterion: 'Q3: Immediate Management',
            maxMarks: 6,
            guidance: 'Thermal care (radiant warmer), check/correct glucose, IV ampicillin + gentamicin, intensive phototherapy (prepare for exchange transfusion).',
            keyPoints: [
              'Restores normothermia (radiant warmer / skin-to-skin) and corrects hypoglycaemia if present',
              'Starts empiric IV ampicillin + gentamicin immediately for neonatal sepsis',
              'Initiates intensive phototherapy immediately and crossmatches blood in case exchange transfusion is required',
            ],
            avoidErrors: [
              'place baby in sunlight at home instead of hospital phototherapy',
              'give oral amoxicillin alone',
            ],
          },
        ],
        modelAnswer:
          '1. Early-onset neonatal sepsis (PROM 28h, hypothermia 35.6°C, grunting, poor feeding) + severe pathological hyperbilirubinaemia (palms/soles involvement, kernicterus risk). 2. Workup: immediate blood glucose, blood culture, FBC/CRP, total/conjugated serum bilirubin, maternal/infant blood group & DAT, and LP when stable. 3. Immediate management: radiant warmer for thermal care, treat hypoglycaemia, start IV ampicillin + gentamicin immediately, and start intensive phototherapy while preparing crossmatched blood for possible exchange transfusion.',
      },
    ],
  },
  {
    id: 'exam-specialties-diagnostics',
    title: 'Specialties & Diagnostics Board Mock — Derm, ENT, Eye, Dental, Lab & Micro',
    yearLabel: '2021 Board Mock',
    boardBody: 'Family Medicine Certification Prep',
    description:
      'Focused outpatient & diagnostic board preparation covering Dermatology, ENT, Ophthalmology, Dentistry, Laboratory Medicine, Microbiology, and HMIS.',
    durationMinutes: 40,
    passMarkPercent: 50,
    objectiveQuestions: pick([
      'q-derm-01',
      'q-derm-02',
      'q-derm-03',
      'q-derm-04',
      'q-derm-05',
      'q-ent-01',
      'q-ent-02',
      'q-ent-03',
      'q-ent-04',
      'q-ent-05',
      'q-oph-02',
      'q-oph-03',
      'q-oph-04',
      'q-oph-05',
      'q-den-01',
      'q-den-02',
      'q-den-03',
      'q-lab-01',
      'q-lab-02',
      'q-mic-01',
      'q-mic-02',
      'q-mic-04',
    ]),
    subjectiveQuestions: [
      {
        id: 'ex-spec-meq1',
        moduleId: 'lab-medicine',
        title: 'MEQ 1: Pre-Marital Sickle Cell Counselling & Electrophoresis Interpretation',
        maxMarks: 15,
        scenario:
          'A young couple planning marriage comes for genetic counselling. The woman’s Hb electrophoresis shows HbAS (HbA 58%, HbS 39%, HbA2 3%). The man had a positive qualitative sickling test at a private lab and believes he is "free of sickle cell disease".',
        prompt:
          '1. Explain why a qualitative sickling test alone is insufficient for the man and what test is required. (5 marks)\n2. Assuming the man is also HbAS, state the exact genetic probabilities for each pregnancy. (5 marks)\n3. Outline respectful, non-directive Family Medicine counselling principles. (5 marks)',
        rubric: [
          {
            questionNumber: 1,
            criterion: 'Q1: Diagnostic Clarification',
            maxMarks: 5,
            guidance: 'Qualitative sickling test cannot differentiate HbAS trait from HbSS/HbSC disease; Hb electrophoresis/HPLC is mandatory.',
            keyPoints: [
              'Explains that qualitative sickling test only detects presence of HbS and cannot distinguish HbAS trait from HbSS/HbSC disease',
              'Specifies quantitative Haemoglobin Electrophoresis (or HPLC) is mandatory for definitive genotype',
            ],
            avoidErrors: [
              'qualitative sickling test rules out sickle cell disease',
              'repeat sickling test is sufficient',
            ],
          },
          {
            questionNumber: 2,
            criterion: 'Q2: Mendelian Risk Calculation',
            maxMarks: 5,
            guidance: '25% HbSS disease, 50% HbAS carrier, 25% HbAA per pregnancy.',
            keyPoints: [
              '25% (1 in 4) chance of Sickle Cell Disease (HbSS) per pregnancy',
              '50% (2 in 4) chance of Sickle Cell Trait (HbAS) and 25% (1 in 4) chance of HbAA per pregnancy',
            ],
            avoidErrors: [
              '50% chance of HbSS disease',
              '100% chance of HbSS',
              '0% risk because both are asymptomatic',
            ],
          },
          {
            questionNumber: 3,
            criterion: 'Q3: Non-Directive Counselling',
            maxMarks: 5,
            guidance: 'Clear visual explanation, non-judgmental support, discuss prenatal/newborn screening and reproductive choices without coercion.',
            keyPoints: [
              'Provides non-directive, non-judgmental counselling respecting couple’s autonomy without coercion',
              'Uses visual inheritance charts and discusses newborn screening, early penicillin/hydroxyurea care, or reproductive options',
            ],
            avoidErrors: [
              'forbid or tell the couple they must break off marriage',
            ],
          },
        ],
        modelAnswer:
          '1. A qualitative sickling test only shows HbS is present and cannot separate asymptomatic trait (HbAS) from HbSS or HbSC disease; the man needs quantitative Hb electrophoresis or HPLC. 2. If both are HbAS, each pregnancy carries 25% HbSS disease, 50% HbAS carrier, and 25% HbAA normal. 3. Use visual aids for non-directive, empathetic counselling supporting autonomous informed choice, discussing newborn screening and modern disease-modifying care (penicillin prophylaxis, hydroxyurea).',
      },
    ],
  },
];
