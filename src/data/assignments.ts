import { SubjectiveAssignment } from '../types';

export const SUBJECTIVE_ASSIGNMENTS: SubjectiveAssignment[] = [
  {
    id: 'assign-genogram-01',
    moduleId: 'fm-1',
    title: 'Three-Generation Family Genogram & Systems Analysis',
    type: 'Family Genogram',
    estimatedMinutes: 35,
    maxMarks: 25,
    curriculumRef: '5.1 Principles of Family Medicine I (#2, #6, #7)',
    clinicalScenario:
      'Kofi, a 46-year-old bank clerk with newly diagnosed Type 2 Diabetes (HbA1c 9.4%) and Stage 2 Hypertension (BP 162/98 mmHg), misses two follow-up visits. His 68-year-old mother recently died from stroke complications; his 70-year-old father has advanced prostate cancer and lives in the household. Kofi’s wife (42) works long market hours and has gestational-history pre-diabetes; their 16-year-old daughter has severe persistent asthma, and their 12-year-old son has sickle cell trait (HbAS). Kofi is the sole financial earner supporting his extended family.',
    prompt:
      '1. Describe or upload a hand-drawn/PDF 3-generation Family Genogram for Kofi’s household using standard symbols (squares, circles, death, medical conditions, relational lines). (8 marks)\n2. Identify the current stage of Carter & McGoldrick’s Family Life Cycle and three psychosocial stressors affecting Kofi’s adherence. (8 marks)\n3. Propose a practical Family Circle / Family-Centred Care plan integrating his wife and extended family. (9 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Genogram Symbols & 3-Generation Structure',
        maxMarks: 8,
        guidance: 'Accurate proband double-box, 3 generations, deceased mother (X), medical labels, household boundary.',
        keyPoints: [
          'Identifies Kofi (46M) as index patient/proband with double square and labels T2DM + HTN',
          'Includes 3 generations: parents above (70M prostate cancer, 68F deceased with X/stroke) and children below (16F asthma, 12M HbAS)',
          'Uses standard male square / female circle symbols and marriage/parent-child relational lines with wife (42F pre-diabetes)',
          'Draws dashed household boundary enclosing Kofi, wife, both children, and resident father',
        ],
        avoidErrors: [
          'circle for male or square for female',
          'two generations only without grandparents',
          'ignoring deceased mother symbol',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Family Life Cycle & Systems Stressors',
        maxMarks: 8,
        guidance: 'Identifies launching/adolescent stage + sandwich generation caregiver burden + grief + financial strain.',
        keyPoints: [
          'Identifies Carter & McGoldrick stage as Family with Adolescents (with sandwich-generation caregiver overlap)',
          'Cites grief/bereavement following mother’s recent stroke death',
          'Cites caregiver burden of father’s advanced prostate cancer and daughter’s severe asthma',
          'Cites sole breadwinner financial strain and wife’s long work hours affecting clinic attendance',
        ],
        avoidErrors: [
          'unattached young adult stage',
          'blaming patient laziness for missed visits',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Family-Centred Management Plan',
        maxMarks: 9,
        guidance: 'Family conference, shared dietary modification, task delegation, asthma/SCD counselling, realistic follow-up.',
        keyPoints: [
          'Convenes a brief Family Conference / Family Circle involving Kofi and his wife',
          'Aligns affordable household nutrition for T2DM, HTN, and wife’s pre-diabetes together',
          'Simplifies medications (once-daily fixed-dose regimens) and schedules realistic flexible follow-up',
          'Delegates caregiving / clinic reminders and addresses daughter’s asthma action plan and son’s HbAS genetic education',
        ],
        avoidErrors: [
          'stop diabetes medication if asymptomatic',
          'no follow-up required',
          'exclude wife from care plan',
        ],
      },
    ],
    modelAnswer:
      '1. A complete 3-generation genogram places Kofi (46, double square proband, T2DM/HTN) and wife (42, circle, pre-DM) linked by a marriage line, children below (16F circle severe asthma, 12M square HbAS), parents above (70M prostate Ca, 68F deceased with X from stroke), and a dashed household boundary enclosing Kofi, wife, children, and father. 2. Family Life Cycle: Family with Adolescents (overlapping with Sandwich Generation caregiving). Psychosocial stressors: bereavement/grief from mother’s stroke death, caring for father with cancer, adolescent asthma flares, and sole-breadwinner financial strain. 3. Care plan: invite wife to a Family Conference, align affordable West African household diet for T2DM/HTN and pre-diabetes, simplify to once-daily fixed-dose regimens, share caregiving tasks, provide asthma/HbAS counselling, and arrange flexible continuity follow-up.',
  },
  {
    id: 'assign-longitudinal-01',
    moduleId: 'fm-2',
    title: 'Longitudinal Family Case Study: Chronic Care & Palliative Transition',
    type: 'Longitudinal Case Study',
    estimatedMinutes: 40,
    maxMarks: 30,
    curriculumRef: '5.2 Principles of Family Medicine II (#12, #14, #16, #19)',
    clinicalScenario:
      'Madam Akosua, a 64-year-old widow whom you have followed for 14 months in continuity clinic, was initially managed for chronic hepatitis B cirrhosis. She has now developed biopsy-proven multifocal hepatocellular carcinoma with refractory ascites, bone pain (8/10), and mild hepatic encephalopathy. Her two adult daughters disagree fiercely: the elder wants aggressive overseas chemotherapy and asks you not to tell her mother she has cancer; the younger daughter wants home hospice care.',
    prompt:
      'Write a structured Family Medicine assessment addressing:\n1. Ethical principles (autonomy, non-maleficence, collusion) in handling the elder daughter’s request to withhold the diagnosis. (10 marks)\n2. Step-by-step SPIKES communication approach for a joint family meeting. (10 marks)\n3. Holistic palliative care plan (WHO analgesic step, ascites/symptom relief, spiritual & bereavement support). (10 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Medical Ethics & Handling Collusion',
        maxMarks: 10,
        guidance: 'Addresses patient autonomy, exploring why the daughter seeks non-disclosure, gentle refusal to lie while respecting cultural sensitivity.',
        keyPoints: [
          'Upholds patient autonomy and right to truthful disclosure / informed consent',
          'Explores the elder daughter’s underlying fear or desire to protect her mother (collusion)',
          'Gently declines to deceive/lie to the patient while maintaining cultural sensitivity',
          'Balances beneficence, non-maleficence, and mediates family conflict respectfully',
        ],
        avoidErrors: [
          'agree to withhold diagnosis from competent patient',
          'lie to the patient that she has no cancer',
          'give prognosis bluntly to patient without assessing readiness',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: SPIKES Communication Framework',
        maxMarks: 10,
        guidance: 'Covers Setting, Perception, Invitation, Knowledge, Empathy, Strategy/Summary.',
        keyPoints: [
          'S (Setting): private quiet room, adequate time, key family members present',
          'P & I (Perception & Invitation): check what Madam Akosua already understands and how much she wants to know',
          'K (Knowledge): warning shot and clear jargon-free explanation of HCC diagnosis/prognosis',
          'E & S (Empathy & Strategy/Summary): validate grief/emotions and co-create realistic comfort-focused goals',
        ],
        avoidErrors: [
          'use heavy medical jargon',
          'promise curative chemotherapy for multifocal HCC with cirrhosis',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Comprehensive Palliative Symptom & Psychosocial Plan',
        maxMarks: 10,
        guidance: 'WHO Step 3 opioid cautiously titrated in hepatic impairment + laxative, therapeutic paracentesis/spironolactone, spiritual FICA, bereavement follow-up.',
        keyPoints: [
          'WHO Step 3 opioid (low-dose oral morphine or hydromorphone cautiously titrated in cirrhosis) for 8/10 bone pain',
          'Prescribes lactulose to treat both opioid constipation and hepatic encephalopathy while avoiding NSAIDs',
          'Offers palliative therapeutic paracentesis (+/- spironolactone) for tense refractory ascites',
          'Provides spiritual assessment (FICA), home-based hospice/nursing visits, and post-bereavement family support',
        ],
        avoidErrors: [
          'prescribe high-dose NSAIDs ibuprofen or diclofenac for bone pain',
          'start aggressive systemic chemotherapy in decompensated cirrhosis',
          'discharge without pain control',
        ],
      },
    ],
    modelAnswer:
      '1. Collusion & Ethics: Affirm Madam Akosua’s autonomy and right to know; explore why the elder daughter fears disclosure (protecting hope) and gently refuse to lie while reassuring cultural sensitivity and non-maleficence. 2. SPIKES: Setting (private, unhurried room); Perception (ask what she knows); Invitation (ask how much detail she wants); Knowledge (warning shot, clear non-jargon truth); Empathy (acknowledge tears/conflict); Strategy (align realistic home palliative goals). 3. Palliative Care: WHO Step 3 low-dose cautious oral morphine/hydromorphone for severe bone pain (avoid NSAIDs in cirrhosis/bleeding risk), lactulose for constipation and encephalopathy, palliative paracentesis for tense ascites, spiritual support (FICA), home visits, and bereavement follow-up.',
  },
  {
    id: 'assign-adult-dka',
    moduleId: 'adult-med',
    title: 'MEQ: Diabetic Ketoacidosis & Precipitant Workup',
    type: 'Modified Essay (MEQ)',
    estimatedMinutes: 30,
    maxMarks: 20,
    curriculumRef: '5.3 Adult Medicine (#65 Diabetes Mellitus & DKA)',
    clinicalScenario:
      'A 29-year-old woman with Type 1 Diabetes is brought to the Emergency Unit drowsy, dehydrated, with fruity breath, Kussmaul respiration (RR 30/min), BP 92/58 mmHg, HR 122/min, temperature 38.4°C, and dysuria for 3 days. Bedside labs: Capillary glucose 31.2 mmol/L, urine ketones 4+, urine leukocytes 3+, Na+ 131 mmol/L, K+ 3.6 mmol/L, HCO3- 9 mmol/L.',
    prompt:
      'Outline your hour-by-hour emergency management plan covering:\n1. Diagnostic criteria confirming DKA and the probable precipitant. (4 marks)\n2. Fluid resuscitation regimen (choice, rate, and when to switch fluids). (6 marks)\n3. Insulin and potassium replacement protocol with monitoring parameters. (6 marks)\n4. Treating the precipitant and preventing recurrence on discharge. (4 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Precipitant Identification',
        maxMarks: 4,
        guidance: 'Identifies DKA triad (hyperglycaemia, ketonaemia/ketonuria, metabolic acidosis) triggered by UTI/pyelonephritis.',
        keyPoints: [
          'Identifies DKA biochemical triad: hyperglycaemia (31.2 mmol/L), ketonuria (4+), and severe metabolic acidosis (HCO3- 9 mmol/L, Kussmaul)',
          'Identifies urinary tract infection / acute pyelonephritis (dysuria, fever, urine leukocytes 3+) as precipitant',
        ],
        avoidErrors: [
          'diagnose hyperosmolar hyperglycaemic state HHS instead of DKA',
          'hypoglycaemic coma',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Fluid Resuscitation & Dextrose Switch',
        maxMarks: 6,
        guidance: '0.9% NaCl 1L in 1st hour, then 500 mL–1L/hr guided by haemodynamics; add 5% dextrose once glucose drops below 14 mmol/L.',
        keyPoints: [
          'Starts isotonic 0.9% normal saline 1 L over the 1st hour to restore intravascular volume',
          'Continues 0.9% NaCl at 500 mL–1 L/hr titrated to BP, urine output, and hydration',
          'Adds 5% (or 10%) dextrose infusion once blood glucose falls to ~14–15 mmol/L while continuing insulin',
        ],
        avoidErrors: [
          'start hypotonic 5% dextrose immediately at glucose 31 mmol/L',
          'give furosemide or fluid restriction',
          'stop insulin when glucose reaches 14 mmol/L',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Insulin & Potassium Protocol',
        maxMarks: 6,
        guidance: 'Fixed-rate IV regular insulin (0.1 U/kg/hr) + add 20–40 mmol KCl per litre since K+ is 3.3–5.2; hourly glucose, 2–4 hrly electrolytes.',
        keyPoints: [
          'Initiates fixed-rate IV regular (soluble) insulin infusion at 0.1 units/kg/hr',
          'Adds 20–40 mmol KCl per litre of IV fluid because serum K+ is 3.6 mmol/L (between 3.3 and 5.2 mmol/L)',
          'Monitors capillary blood glucose hourly and venous electrolytes/bicarbonate/ketones every 2–4 hours',
        ],
        avoidErrors: [
          'start oral metformin for DKA',
          'give insulin without checking or replacing potassium',
          'give potassium bolus undiluted',
        ],
      },
      {
        questionNumber: 4,
        criterion: 'Q4: Precipitant Treatment & Sick-Day Rules',
        maxMarks: 4,
        guidance: 'Urine/blood cultures + empiric IV antibiotics for urosepsis; educate on sick-day insulin rules before discharge.',
        keyPoints: [
          'Takes urine and blood cultures and starts empiric IV antibiotics (e.g., ceftriaxone) for pyelonephritis/urosepsis',
          'Educates patient on diabetes sick-day rules (never omit basal insulin when ill, check ketones early, hydrate)',
        ],
        avoidErrors: [
          'tell patient to skip insulin when sick or not eating',
          'withhold antibiotics for fever and pyuria',
        ],
      },
    ],
    modelAnswer:
      '1. Diagnosis: Severe DKA (hyperglycaemia 31.2 mmol/L, ketonuria 4+, acidosis HCO3- 9 mmol/L) precipitated by UTI/acute pyelonephritis (fever, dysuria, leukocytes 3+). 2. Resuscitation: Infuse 0.9% NaCl 1 L in the 1st hour, then 500 mL–1 L/hr per haemodynamics; add 5% dextrose once glucose drops below ~14 mmol/L while continuing insulin until ketosis resolves. 3. Insulin & K+: Start fixed-rate IV regular insulin 0.1 units/kg/hr; because K+ is 3.6 mmol/L (3.3–5.2), add 20–40 mmol KCl/L of IV fluid; monitor glucose hourly and electrolytes/HCO3- 2–4 hourly. 4. Precipitant & Discharge: Take urine/blood cultures + IV ceftriaxone; counsel on sick-day rules (never stop basal insulin during illness).',
  },
  {
    id: 'assign-womens-pph',
    moduleId: 'womens-health',
    title: 'MEQ: Primary Postpartum Haemorrhage & Maternal Stabilization',
    type: 'Modified Essay (MEQ)',
    estimatedMinutes: 30,
    maxMarks: 25,
    curriculumRef: '5.12 Women’s Health (#190b Post-partum haemorrhage)',
    clinicalScenario:
      'At a district hospital maternity unit, a 34-year-old G5P5 delivers twins vaginally after a 14-hour labour augmented with oxytocin. Ten minutes after delivery of the placentae, she begins bleeding heavily (>900 mL). BP falls to 82/50 mmHg, HR 128/min. On palpation, the uterine fundus is high and boggy.',
    prompt:
      '1. List the "4 Ts" of Postpartum Haemorrhage and state the primary cause in this patient. (5 marks)\n2. Detail your immediate team-based resuscitation and medical/mechanical steps in the first 15 minutes. (12 marks)\n3. Outline escalation options if bleeding persists despite first-line uterotonics (including surgical/referral measures). (8 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: 4 Ts & Aetiology Recognition',
        maxMarks: 5,
        guidance: 'Lists Tone, Tissue, Trauma, Thrombin; identifies uterine atony (Tone) due to grand multiparity, twin overdistension, and prolonged oxytocin.',
        keyPoints: [
          'Lists all 4 Ts: Tone, Tissue, Trauma, and Thrombin',
          'Identifies Uterine Atony (Tone) as the primary cause (high boggy fundus)',
          'Cites risk factors present: twin overdistension, grand multiparity (G5P5), and prolonged oxytocin augmentation',
        ],
        avoidErrors: [
          'placenta praevia as cause of primary PPH after delivery',
          'only listing 1 or 2 Ts',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: First-15-Minute Resuscitation & Uterotonics',
        maxMarks: 12,
        guidance: 'Call for help, two 14–16G cannulae, crossmatch 4 units, warm crystalloids, bimanual uterine massage, IV oxytocin + ergometrine/misoprostol, IV tranexamic acid 1 g, catheterize bladder.',
        keyPoints: [
          'Calls for senior help / emergency obstetric team, gives O2, elevates legs, and inserts 2 wide-bore (14–16G) IV cannulae',
          'Takes blood for FBC, clotting, and group & crossmatch (4 units) while infusing warmed crystalloids (Ringer’s lactate / saline)',
          'Performs immediate uterine fundal massage / bimanual compression and empties bladder via Foley catheter',
          'Administers first-line uterotonics (IV oxytocin bolus/infusion + IM ergometrine if normotensive or misoprostol 800 mcg) AND IV tranexamic acid 1 g',
        ],
        avoidErrors: [
          'give ergometrine to hypertensive or pre-eclamptic patient without checking BP',
          'wait for lab Hb before starting resuscitation',
          'skip tranexamic acid',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Second-Line Mechanical & Surgical Escalation',
        maxMarks: 8,
        guidance: 'Inspect cervix/vagina & cavity for retained tissue/trauma; intrauterine balloon tamponade (Bakri/condom catheter), NASG, B-Lynch suture, uterine artery ligation, or hysterectomy.',
        keyPoints: [
          'Explores genital tract / uterine cavity under analgesia/anaesthesia to exclude retained placental tissue or cervical/vaginal tears',
          'Inserts intrauterine balloon tamponade (Bakri balloon or condom catheter) and/or applies Non-Pneumatic Anti-Shock Garment (NASG)',
          'Escalates promptly to surgical haemostasis (B-Lynch brace suture, uterine/internal iliac artery ligation, or subtotal/total hysterectomy)',
        ],
        avoidErrors: [
          'pack the vagina with gauze alone instead of balloon tamponade',
          'observe conservatively while patient remains hypotensive',
        ],
      },
    ],
    modelAnswer:
      '1. 4 Ts: Tone, Tissue, Trauma, Thrombin. Primary cause here is Tone (uterine atony — high boggy fundus) driven by grand multiparity, twin uterine overdistension, and prolonged oxytocin labour. 2. Immediate resuscitation: Call for help; high-flow O2, elevate legs; 2 wide-bore 14–16G IV lines; send FBC/coagulation/crossmatch 4 units blood; infuse warmed Ringer’s lactate; empty bladder via Foley catheter; perform vigorous uterine massage / bimanual compression; give IV oxytocin (10 IU + 40 IU infusion), IM ergometrine 0.5 mg (normotensive) or SL/PR misoprostol 800 mcg, plus IV Tranexamic acid 1 g within 3 hours. 3. Escalation: Inspect cervix/vagina and cavity for trauma/retained tissue; insert Bakri/condom balloon tamponade + NASG; proceed to laparotomy for B-Lynch compression suture, artery ligation, or life-saving hysterectomy.',
  },
  {
    id: 'assign-peds-sam',
    moduleId: 'child-health',
    title: 'Subjective Case Management: Severe Acute Malnutrition & Sickle Cell Fever',
    type: 'Modified Essay (MEQ)',
    estimatedMinutes: 30,
    maxMarks: 20,
    curriculumRef: '5.11 Child Health (#178, #180 Malnutrition & Sickle Cell)',
    clinicalScenario:
      'A 3-year-old boy (weight 8.5 kg, MUAC 10.6 cm) presents with bilateral pitting pedal oedema up to the knees, apathy, temperature 39.1°C, cough, and capillary blood glucose 2.1 mmol/L. He has dermatosis over the thighs and pale palmar creases.',
    prompt:
      '1. Classify his nutritional status and list three immediate life-threatening complications present or imminent. (6 marks)\n2. Outline the WHO Phase 1 stabilization priorities for the first 24–48 hours (glucose, hypothermia, infection, feeding, fluids). (10 marks)\n3. Explain two interventions that MUST be avoided during initial stabilization and why. (4 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Classification & Immediate Complications',
        maxMarks: 6,
        guidance: 'Oedematous Severe Acute Malnutrition (Kwashiorkor); hypoglycaemia (<3.0 mmol/L in SAM), sepsis/pneumonia, severe anaemia, hypothermia risk.',
        keyPoints: [
          'Diagnoses complicated Severe Acute Malnutrition — Kwashiorkor (bilateral pitting oedema + MUAC 10.6 cm < 11.5 cm)',
          'Identifies Hypoglycaemia (<3.0 mmol/L threshold in SAM — glucose is 2.1 mmol/L)',
          'Identifies Sepsis / Pneumonia (fever 39.1°C, cough) and Severe Anaemia / Hypothermia risk',
        ],
        avoidErrors: [
          'classify as marasmus or moderate acute malnutrition',
          'state glucose 2.1 is normal in SAM',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: WHO Stabilization Protocol',
        maxMarks: 10,
        guidance: 'Immediate 10% glucose (5 mL/kg IV or 50 mL 10% oral/NG), warmth, empiric IV ampicillin + gentamicin, F-75 2-hourly feeds, ReSoMal only if dehydrated.',
        keyPoints: [
          'Treats hypoglycaemia immediately with 5 mL/kg 10% dextrose IV (or 50 mL 10% dextrose/sucrose oral/NG if alert)',
          'Prevents hypothermia via active warming / kangaroo care / blankets and temperature monitoring',
          'Starts empiric broad-spectrum antibiotics (IV ampicillin + gentamicin) immediately for presumed sepsis/pneumonia',
          'Initiates cautious 2-hourly F-75 therapeutic milk feeds (130 mL/kg/day; reduced to 100 mL/kg/day with severe oedema) and uses ReSoMal cautiously only if dehydrated',
        ],
        avoidErrors: [
          'start high-protein high-calorie F-100 or PlumpyNut immediately in Phase 1',
          'give standard high-sodium WHO ORS',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Contraindicated Interventions',
        maxMarks: 4,
        guidance: 'Avoid diuretics (worsen shock), avoid iron supplementation in Phase 1 (promotes bacterial growth/free radicals), avoid routine IV fluids unless in decompensated shock.',
        keyPoints: [
          'Avoids diuretics/furosemide for oedema because it precipitates hypovolaemic shock and electrolyte collapse',
          'Avoids iron supplementation in Phase 1 (until appetite/rehabilitation Phase 2) because free iron worsens infection/oxidative stress',
        ],
        avoidErrors: [
          'give furosemide or lasix to clear leg oedema',
          'start oral or IV iron immediately on day 1',
          'give rapid high-volume IV normal saline bolus without shock',
        ],
      },
    ],
    modelAnswer:
      '1. Classification: Complicated Severe Acute Malnutrition — Kwashiorkor (MUAC <11.5 cm + bilateral pitting oedema). Immediate complications: Hypoglycaemia (<3.0 mmol/L in SAM), Pneumonia/Sepsis, Severe Anaemia, and Hypothermia risk. 2. WHO Stabilization: Give 5 mL/kg 10% dextrose IV (or 50 mL oral/NG if alert); keep warm; start IV ampicillin + gentamicin immediately; feed cautious 2-hourly F-75 milk (avoiding salt/volume overload; use ReSoMal only if true dehydration). 3. Contraindications: (a) Never give furosemide/diuretics for nutritional oedema (causes fatal hypovolaemia/hypokalaemia); (b) Never give iron in Phase 1 (promotes bacterial proliferation and oxidative free-radical damage until stabilization succeeds); avoid routine IV saline unless frank decompensated shock.',
  },
  {
    id: 'assign-emerg-trauma',
    moduleId: 'emergency-trauma',
    title: 'ATLS Primary Survey & Emergency Referral Note',
    type: 'Referral & Care Plan',
    estimatedMinutes: 30,
    maxMarks: 25,
    curriculumRef: '5.9 Traumatology / Emergency Medicine (#157c Severe Multiple Trauma)',
    clinicalScenario:
      'A 32-year-old minibus passenger is brought to your district hospital 30 minutes after a high-speed head-on collision. On arrival: gurgling respirations, GCS 9 (E2V2M5), RR 30/min, SpO2 87%, absent breath sounds and dullness at the left lung base, BP 80/48 mmHg, HR 132/min, tender rigid abdomen, and deformed open right femur fracture.',
    prompt:
      '1. Conduct a structured ATLS ABCDE Primary Survey, stating exact life-saving interventions at each letter. (12 marks)\n2. Identify the two most likely causes of his haemorrhagic shock here. (5 marks)\n3. Draft a concise, high-impact SBAR Referral Letter to the Regional Trauma Surgeon prior to ambulance transfer. (8 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: ABCDE Primary Survey & Immediate Interventions',
        maxMarks: 12,
        guidance: 'A: Suction + jaw thrust + cervical spine immobilization + definitive airway readiness; B: High-flow O2 + left chest tube for haemothorax; C: 2 IV lines, warmed crystalloid/blood, tranexamic acid, pelvic/femur splinting + sterile dressing/antibiotics for open fracture; D: GCS/pupils/glucose; E: Exposure + prevent hypothermia.',
        keyPoints: [
          'A (Airway): Suction gurgling secretions, jaw thrust with manual inline cervical spine immobilization, prepare definitive airway/ETT (GCS 9)',
          'B (Breathing): High-flow oxygen AND immediate left tube thoracostomy (chest tube) for massive left haemothorax (dullness + absent breath sounds)',
          'C (Circulation): 2 wide-bore IVs, blood GXM/warmed resuscitation + IV tranexamic acid 1 g, splint right femur + sterile dressing/IV antibiotics/tetanus for open fracture',
          'D & E (Disability & Exposure): Reassess GCS, pupils, and blood glucose; full exposure for hidden injuries while actively warming against hypothermia',
        ],
        avoidErrors: [
          'head tilt chin lift without cervical spine protection',
          'send unstable shocked patient to CT before ABCDE stabilization',
          'leave open fracture un-dressed without antibiotics',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Sources of Haemorrhagic Shock',
        maxMarks: 5,
        guidance: 'Left haemothorax ("chest"), intra-abdominal bleeding ("abdomen"), and open femoral shaft fracture ("long bone").',
        keyPoints: [
          'Identifies Left Massive Haemothorax (chest cavity bleeding)',
          'Identifies Intra-abdominal Haemorrhage (e.g., splenic/hepatic rupture — rigid tender abdomen) and/or Open Right Femur Fracture',
        ],
        avoidErrors: [
          'cardiogenic shock as primary cause',
          'spinal shock as primary cause',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Structured SBAR Referral Letter',
        maxMarks: 8,
        guidance: 'Situation, Background, Assessment (vitals, injuries, interventions done), Recommendation (urgent surgical/ICU bed, blood availability).',
        keyPoints: [
          'S (Situation): Identifies patient, age, trauma emergency, and urgent request for trauma team transfer',
          'B (Background): Summarizes high-speed head-on RTC mechanism 30 minutes ago',
          'A (Assessment): Documents vitals, GCS 9, left haemothorax, rigid abdomen, open femur fracture, and stabilization done (chest tube output, IV fluids, TXA, splint)',
          'R (Recommendation): Requests theatre/trauma surgery readiness, crossmatched blood, and neuro/ortho review on arrival',
        ],
        avoidErrors: [
          'omit vital signs or interventions performed',
          'transfer without stabilizing airway/chest tube first',
        ],
      },
    ],
    modelAnswer:
      '1. ABCDE: (A) Suction airway, jaw thrust with inline C-spine immobilization, prepare ETT (GCS 9/gurgling). (B) High-flow O2 + left tube thoracostomy (5th ICS anterior axillary) for left haemothorax. (C) Two 14G IVs, GXM blood, balanced warmed resuscitation + IV Tranexamic acid 1 g within 3h; sterile moist dressing + IV cefuroxime/tetanus + traction splint for open femur. (D) Check pupils, GCS, capillary glucose. (E) Full log-roll exposure + warm blankets. 2. Shock sources: Chest (left haemothorax), Abdomen (rigid tender — splenic/liver laceration), and Open Femur Fracture. 3. SBAR: Situation (polytrauma transfer), Background (head-on collision), Assessment (vitals, injuries, chest tube output, TXA/fluids given), Recommendation (urgent laparotomy/orthopaedic theatre & blood products ready).',
  },
  {
    id: 'assign-community-outbreak',
    moduleId: 'community-health',
    title: 'Epidemic Investigation & Community-Oriented Primary Care Plan',
    type: 'Modified Essay (MEQ)',
    estimatedMinutes: 25,
    maxMarks: 20,
    curriculumRef: '5.10 Community Health (#169, #170, #171 Epidemic Control)',
    clinicalScenario:
      'Over the past 48 hours, 19 patients from a peri-urban community served by your district clinic presented with profuse effortless "rice-water" watery diarrhoea, vomiting, and severe dehydration. Three elderly patients presented in shock.',
    prompt:
      '1. State the probable diagnosis and immediate case-management triage (Plan C vs Plan B) plus antimicrobial indication. (7 marks)\n2. Outline the 6 key steps of investigating and controlling this community outbreak alongside the District Health Management Team (DHMT). (7 marks)\n3. Describe specific infection-prevention, water/sanitation, and HMIS reporting actions. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Clinical Triage & Cholera Case Management',
        maxMarks: 7,
        guidance: 'Cholera; isolate in cholera treatment corner/beds, IV Ringer’s lactate 100 mL/kg (Plan C) for severe shock, ORS for mild/moderate, single-dose doxycycline/azithromycin for severe cases, zinc in children.',
        keyPoints: [
          'Identifies Cholera (Vibrio cholerae — painless rice-water diarrhoea)',
          'Applies WHO Plan C IV Ringer’s lactate (100 mL/kg) for severe dehydration/shock and Plan B/A ORS for mild-moderate cases',
          'Gives single-dose doxycycline (300 mg) or azithromycin for severe dehydration (and zinc in children) in dedicated isolation corner',
        ],
        avoidErrors: [
          'prescribe antidiarrhoeal loperamide',
          'rehydrate shock with oral water only',
          'withhold rehydration until stool culture returns',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Outbreak Investigation & DHMT Coordination',
        maxMarks: 7,
        guidance: 'Verify diagnosis (stool culture/RDT), define case definition, line-list cases by time/place/person, spot-map water sources, active case finding.',
        keyPoints: [
          'Confirms/verifies outbreak via stool/rectal swab in Cary-Blair medium for culture or cholera RDT',
          'Establishes standard case definition, line-lists all cases, and describes epidemiology by Time, Place (spot-map), and Person',
          'Conducts environmental water-source tracing, active community case finding, and coordinated DHMT response',
        ],
        avoidErrors: [
          'wait weeks before notifying DHMT',
          'skip environmental water source investigation',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: WASH, Safe Burial & HMIS Notification',
        maxMarks: 6,
        guidance: 'Immediate IDSR/HMIS notification within 24h, chlorination of water/latrines, chlorine disinfection of excreta, community hygiene education.',
        keyPoints: [
          'Submits immediate IDSR / HMIS notifiable-disease alert within 24 hours',
          'Implements WASH measures: chlorination of water/wells, safe excreta/vomitus disinfection with chlorine, cholera cots',
          'Delivers community hygiene education (handwashing, boiling/treating water, safe food handling, safe burial practices)',
        ],
        avoidErrors: [
          'report only at monthly routine HMIS summary',
          'allow unsafe open dumping of cholera stools',
        ],
      },
    ],
    modelAnswer:
      '1. Diagnosis & Triage: Cholera outbreak. Isolate cases in a Cholera Treatment Unit/corner. Treat shocked/severely dehydrated patients via WHO Plan C IV Ringer’s lactate (100 mL/kg: 30 mL/kg rapid then 70 mL/kg); give ORS (Plan A/B) for mild/moderate dehydration; administer single-dose doxycycline 300 mg (or azithromycin) for severe dehydration and zinc in children. 2. Outbreak Investigation: Verify with Cary-Blair stool swabs/RDT, establish case definition, build line list, analyse Time/Place/Person with spot-mapping of contaminated water vendors/wells, and perform active case search with DHMT. 3. WASH & HMIS: Immediate IDSR/HMIS notification (<24h), chlorinate water supplies, disinfect stools/vomitus with chlorine, promote handwashing/boiled water, and enforce safe burial.',
  },
  {
    id: 'assign-surg-breast',
    moduleId: 'general-surgery',
    title: 'Surgical & Oncology Case Reflection: Breast Lump Evaluation',
    type: 'Logbook Reflection',
    estimatedMinutes: 25,
    maxMarks: 20,
    curriculumRef: '5.6 General Surgery (#120, #121) & 5.16 Imaging/Oncology (#220)',
    clinicalScenario:
      'A 43-year-old primary school teacher presents to your clinic with a 4-month history of a painless, hard 3.5 cm lump in her left upper outer breast. She noticed slight nipple retraction last week and delayed coming because she feared surgery. You perform a clinical exam and arrange Triple Assessment.',
    prompt:
      '1. Detail the components of Triple Assessment and explain why each component is essential. (7 marks)\n2. List the key staging investigations once invasive ductal carcinoma is confirmed on core biopsy. (6 marks)\n3. Address how you counsel her empathetically regarding fear of mastectomy and coordinate multidisciplinary care. (7 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Triple Assessment Components',
        maxMarks: 7,
        guidance: 'Clinical breast/axilla exam, Bilateral mammogram + targeted breast/axilla US, Core needle biopsy (ER/PR/HER2).',
        keyPoints: [
          'Clinical evaluation: systematic breast & regional axillary/supraclavicular lymph node examination',
          'Imaging: bilateral diagnostic mammography + targeted breast and axillary ultrasound',
          'Pathology: core needle biopsy (preferred over FNAC) providing histological grade and ER/PR/HER2 receptor status',
        ],
        avoidErrors: [
          'reassure without biopsy based on age',
          'perform immediate mastectomy before biopsy diagnosis',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Staging & Referral Workup',
        maxMarks: 6,
        guidance: 'FBC, LFTs, renal function, Chest X-ray/CT chest-abdomen, bone scan if symptomatic; TNM staging.',
        keyPoints: [
          'Baseline bloods: FBC, liver function tests (LFTs/ALP), and renal function (RFTs)',
          'Metastatic/TNM staging imaging: Chest X-ray + liver ultrasound or CT chest/abdomen (+/- bone scan if bone pain or elevated ALP)',
        ],
        avoidErrors: [
          'skip liver and lung evaluation',
          'no baseline blood work',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Empathetic Counselling & Continuity',
        maxMarks: 7,
        guidance: 'Validates fear, explains breast-conserving surgery vs neoadjuvant/adjuvant options, involves family support as desired, maintains continuity.',
        keyPoints: [
          'Validates her fear of surgery/body image empathetically without judgment',
          'Explains multidisciplinary options: neoadjuvant therapy, breast-conserving surgery vs mastectomy + reconstruction, endocrine/radiotherapy',
          'Maintains Family Medicine continuity, checks social/family support, and coordinates oncology MDT referral',
        ],
        avoidErrors: [
          'tell her mastectomy is the only option',
          'dismiss her fears or scold her for late presentation',
        ],
      },
    ],
    modelAnswer:
      '1. Triple Assessment: (a) Clinical exam of both breasts and axillary/supraclavicular nodes; (b) Imaging with bilateral mammography + breast/axilla ultrasound; (c) Core needle biopsy for histology and ER/PR/HER2 biomarkers (maximizes diagnostic sensitivity). 2. Staging: FBC, LFTs/ALP, renal function, CXR and abdominal ultrasound/CT (plus bone scan if symptomatic/high ALP) to establish TNM stage. 3. Counselling & Continuity: Validate her fears about mastectomy, explain modern MDT options (neoadjuvant chemotherapy to downstage, breast-conserving surgery, endocrine therapy), engage chosen family support, and preserve continuity care.',
  },
];

