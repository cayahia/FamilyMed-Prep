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
      '1. Describe or upload a hand-drawn/PDF 3-generation Family Genogram for Kofi’s household using standard symbols (squares, circles, death, medical conditions, relational lines).\n2. Identify the current stage of Carter & McGoldrick’s Family Life Cycle and three psychosocial stressors affecting Kofi’s adherence.\n3. Propose a practical Family Circle / Family-Centred Care plan integrating his wife and extended family.',
    rubric: [
      {
        criterion: 'Genogram Symbols & 3-Generation Structure',
        maxMarks: 8,
        guidance: 'Accurate proband double-box, 3 generations, deceased mother (X), medical labels, household boundary.',
      },
      {
        criterion: 'Family Life Cycle & Systems Stressors',
        maxMarks: 8,
        guidance: 'Identifies launching/adolescent stage + sandwich generation caregiver burden + grief + financial strain.',
      },
      {
        criterion: 'Family-Centred Management Plan',
        maxMarks: 9,
        guidance: 'Family conference, shared dietary modification, task delegation, asthma/SCD counselling, realistic follow-up.',
      },
    ],
    modelAnswer:
      'A complete 3-generation genogram places Kofi (46, double square, T2DM/HTN) and wife (42, circle, pre-DM) linked by marriage line, children below (16F circle asthma, 12M square HbAS), parents above (70M prostate Ca, 68F deceased with X from stroke), and a dashed household boundary enclosing Kofi, wife, children, and father. Family Life Cycle: Family with Adolescents / Sandwich Generation. Stressors: grief from mother’s stroke death, caring for father with cancer, adolescent asthma flares, and sole breadwinner pressure. Care plan: invite wife to a brief Family Conference, align affordable West African household nutrition for both diabetes/hypertension and pre-diabetes, simplify once-daily fixed-dose medications, and connect with community support.',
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
      'Write a structured Family Medicine assessment addressing:\n1. Ethical principles (autonomy, non-maleficence, collusion) in handling the elder daughter’s request to withhold the diagnosis.\n2. Step-by-step SPIKES communication approach for a joint family meeting.\n3. Holistic palliative care plan (WHO analgesic step, ascites/symptom relief, spiritual & bereavement support).',
    rubric: [
      {
        criterion: 'Medical Ethics & Handling Collusion',
        maxMarks: 10,
        guidance: 'Addresses patient autonomy, exploring why the daughter seeks non-disclosure, gentle refusal to lie while respecting cultural sensitivity.',
      },
      {
        criterion: 'SPIKES Communication Framework',
        maxMarks: 10,
        guidance: 'Covers Setting, Perception, Invitation, Knowledge, Empathy, Strategy/Summary.',
      },
      {
        criterion: 'Comprehensive Palliative Symptom & Psychosocial Plan',
        maxMarks: 10,
        guidance: 'WHO Step 3 opioid cautiously titrated in hepatic impairment + laxative, therapeutic paracentesis/spironolactone, spiritual FICA, bereavement follow-up.',
      },
    ],
    modelAnswer:
      '1. Collusion: Gently explore the elder daughter’s fear (e.g., losing hope) without deceiving the patient; affirm Madam Akosua’s right to know if she wishes. 2. SPIKES: Arrange private room; ask Madam Akosua how much she wants to know; deliver clear, compassionate prognosis without jargon; validate emotions; align goals of comfort and dignity. 3. Palliative Care: Use cautious low-dose oral morphine or hydromorphone (avoiding NSAIDs due to cirrhosis/bleeding risk) with lactulose (treats both constipation and encephalopathy); palliative paracentesis for tense ascites; assess spiritual needs via FICA; schedule home visits and post-bereavement support.',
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
      'Outline your hour-by-hour emergency management plan covering:\n1. Diagnostic criteria confirming DKA and the probable precipitant.\n2. Fluid resuscitation regimen (choice, rate, and when to switch fluids).\n3. Insulin and potassium replacement protocol with monitoring parameters.\n4. Treating the precipitant and preventing recurrence on discharge.',
    rubric: [
      {
        criterion: 'Diagnosis & Precipitant Identification',
        maxMarks: 4,
        guidance: 'Identifies DKA triad (hyperglycaemia, ketonaemia/ketonuria, metabolic acidosis) triggered by UTI/pyelonephritis.',
      },
      {
        criterion: 'Fluid Resuscitation & Dextrose Switch',
        maxMarks: 6,
        guidance: '0.9% NaCl 1L in 1st hour, then 500 mL–1L/hr guided by haemodynamics; add 5% dextrose once glucose drops below 14 mmol/L.',
      },
      {
        criterion: 'Insulin & Potassium Protocol',
        maxMarks: 6,
        guidance: 'Fixed-rate IV regular insulin (0.1 U/kg/hr) + add 20–40 mmol KCl per litre since K+ is 3.3–5.2; hourly glucose, 2–4 hrly electrolytes.',
      },
      {
        criterion: 'Precipitant Treatment & Sick-Day Rules',
        maxMarks: 4,
        guidance: 'Urine/blood cultures + empiric IV antibiotics for urosepsis; educate on sick-day insulin rules before discharge.',
      },
    ],
    modelAnswer:
      'Diagnosis: Severe DKA precipitated by urinary tract infection/pyelonephritis. Resuscitation: Start 0.9% NaCl 1L over first hour, followed by 500 mL/hr depending on perfusion; when blood glucose falls to ~14 mmol/L (250 mg/dL), add 5% dextrose (or switch to 5% dextrose in 0.45% NaCl) while continuing insulin until ketosis clears. Since K+ is 3.6 mmol/L (between 3.3 and 5.2), add 20–30 mmol KCl per litre of IV fluid and start IV regular insulin at 0.1 units/kg/hr. Obtain blood/urine cultures and start empiric IV ceftriaxone. Teach sick-day rules (never omit basal insulin when ill).',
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
      '1. List the "4 Ts" of Postpartum Haemorrhage and state the primary cause in this patient.\n2. Detail your immediate team-based resuscitation and medical/mechanical steps in the first 15 minutes.\n3. Outline escalation options if bleeding persists despite first-line uterotonics (including surgical/referral measures).',
    rubric: [
      {
        criterion: '4 Ts & Aetiology Recognition',
        maxMarks: 5,
        guidance: 'Lists Tone, Tissue, Trauma, Thrombin; identifies uterine atony (Tone) due to grand multiparity, twin overdistension, and prolonged oxytocin.',
      },
      {
        criterion: 'First-15-Minute Resuscitation & Uterotonics',
        maxMarks: 12,
        guidance: 'Call for help, two 14–16G cannulae, crossmatch 4 units, warm crystalloids, bimanual uterine massage, IV oxytocin + ergometrine/misoprostol, IV tranexamic acid 1 g, catheterize bladder.',
      },
      {
        criterion: 'Second-Line Mechanical & Surgical Escalation',
        maxMarks: 8,
        guidance: 'Inspect cervix/vagina & cavity for retained tissue/trauma; intrauterine balloon tamponade (Bakri/condom catheter), NASG, B-Lynch suture, uterine artery ligation, or hysterectomy.',
      },
    ],
    modelAnswer:
      '4 Ts: Tone (uterine atony — primary cause here due to twins, multiparity, prolonged oxytocin), Tissue, Trauma, Thrombin. Immediate steps: Shout for help; elevate legs; 2 wide-bore IV lines, blood for FBC/GXM/clotting; warmed Ringer’s lactate; empty bladder via Foley; rub up uterine contraction / bimanual compression; IV oxytocin 10 IU + infusion (40 IU in 500 mL), IM ergometrine 0.5 mg (if normotensive) or rectal/SL misoprostol 800 mcg, plus IV Tranexamic acid 1 g within 3 hours. If refractory: exclude genital tract tears/retained lobes under anaesthesia, insert intrauterine condom/Bakri balloon tamponade, apply non-pneumatic anti-shock garment (NASG), and proceed to B-Lynch compression suture or hysterectomy.',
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
      '1. Classify his nutritional status and list three immediate life-threatening complications present or imminent.\n2. Outline the WHO Phase 1 stabilization priorities for the first 24–48 hours (glucose, hypothermia, infection, feeding, fluids).\n3. Explain two interventions that MUST be avoided during initial stabilization and why.',
    rubric: [
      {
        criterion: 'Classification & Immediate Complications',
        maxMarks: 6,
        guidance: 'Oedematous Severe Acute Malnutrition (Kwashiorkor); hypoglycaemia (<3.0 mmol/L in SAM), sepsis/pneumonia, severe anaemia, hypothermia risk.',
      },
      {
        criterion: 'WHO Stabilization Protocol',
        maxMarks: 10,
        guidance: 'Immediate 10% glucose (5 mL/kg IV or 50 mL 10% oral/NG), warmth, empiric IV ampicillin + gentamicin, F-75 2-hourly feeds, ReSoMal only if dehydrated.',
      },
      {
        criterion: 'Contraindicated Interventions',
        maxMarks: 4,
        guidance: 'Avoid diuretics (worsen shock), avoid iron supplementation in Phase 1 (promotes bacterial growth/free radicals), avoid routine IV fluids unless in decompensated shock.',
      },
    ],
    modelAnswer:
      'Diagnosis: Complicated Severe Acute Malnutrition (Kwashiorkor: MUAC <11.5 cm + bilateral oedema) with Hypoglycaemia (<3.0 mmol/L threshold in SAM) and suspected Pneumonia/Sepsis. Stabilization: Give 5 mL/kg 10% dextrose IV immediately (or 50 mL oral/NG if conscious) and start 2-hourly F-75 feeds (130 mL/kg/day). Treat presumed sepsis with IV ampicillin + gentamicin even without fever. Keep warm (kangaroo/blankets). Avoid: (1) Furosemide/diuretics for oedema (precipitates hypovolaemic shock), (2) Iron tablets in Phase 1 (wait until rehabilitation/appetite returns, as free iron feeds pathogens), (3) Rapid IV saline boluses unless frank shock.',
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
      '1. Conduct a structured ATLS ABCDE Primary Survey, stating exact life-saving interventions at each letter.\n2. Identify the two most likely causes of his haemorrhagic shock here.\n3. Draft a concise, high-impact SBAR Referral Letter to the Regional Trauma Surgeon prior to ambulance transfer.',
    rubric: [
      {
        criterion: 'ABCDE Primary Survey & Immediate Interventions',
        maxMarks: 12,
        guidance: 'A: Suction + jaw thrust + cervical spine immobilization + definitive airway readiness; B: High-flow O2 + left chest tube for haemothorax; C: 2 IV lines, warmed crystalloid/blood, tranexamic acid, pelvic/femur splinting + sterile dressing/antibiotics for open fracture; D: GCS/pupils/glucose; E: Exposure + prevent hypothermia.',
      },
      {
        criterion: 'Sources of Haemorrhagic Shock',
        maxMarks: 5,
        guidance: 'Left haemothorax ("chest"), intra-abdominal bleeding ("abdomen"), and open femoral shaft fracture ("long bone").',
      },
      {
        criterion: 'Structured SBAR Referral Letter',
        maxMarks: 8,
        guidance: 'Situation, Background, Assessment (vitals, injuries, interventions done), Recommendation (urgent surgical/ICU bed, blood availability).',
      },
    ],
    modelAnswer:
      'ABCDE: (A) Suction airway, jaw thrust with manual inline C-spine stabilization, prepare ETT (GCS 9/gurgling). (B) High-flow O2; left tube thoracostomy (5th ICS anterior axillary) for probable massive haemothorax. (C) Two 14G IVs, crossmatch blood, balanced resuscitation + IV Tranexamic acid 1 g; sterile moist dressing + IV cefuroxime/tetanus + traction splint for open femur. (D) Check pupils and capillary glucose. (E) Log-roll check back, warm blankets. Shock sources: chest (haemothorax), abdomen (splenic/hepatic injury), and femur fracture. SBAR referral clearly states mechanism, baseline/post-intervention vitals, chest tube output, fluids/blood given, and need for emergency trauma laparotomy/orthopaedic theatre.',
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
      '1. State the probable diagnosis and immediate case-management triage (Plan C vs Plan B) plus antimicrobial indication.\n2. Outline the 6 key steps of investigating and controlling this community outbreak alongside the District Health Management Team (DHMT).\n3. Describe specific infection-prevention, water/sanitation, and HMIS reporting actions.',
    rubric: [
      {
        criterion: 'Clinical Triage & Cholera Case Management',
        maxMarks: 7,
        guidance: 'Cholera; isolate in cholera treatment corner/beds, IV Ringer’s lactate 100 mL/kg (Plan C) for severe shock, ORS for mild/moderate, single-dose doxycycline/azithromycin for severe cases, zinc in children.',
      },
      {
        criterion: 'Outbreak Investigation & DHMT Coordination',
        maxMarks: 7,
        guidance: 'Verify diagnosis (stool culture/RDT), define case definition, line-list cases by time/place/person, spot-map water sources, active case finding.',
      },
      {
        criterion: 'WASH, Safe Burial & HMIS Notification',
        maxMarks: 6,
        guidance: 'Immediate IDSR/HMIS notification within 24h, chlorination of water/latrines, chlorine disinfection of excreta, community hygiene education.',
      },
    ],
    modelAnswer:
      'Suspected Cholera outbreak. Clinical: Isolate patients in dedicated Cholera Treatment Unit; severely dehydrated shock cases get WHO Plan C IV Ringer’s lactate (100 mL/kg: 30 mL/kg rapid then 70 mL/kg) plus single-dose doxycycline 300 mg (or azithromycin in pregnancy/children). Outbreak steps: Notify DHMT/IDSR immediately (<24h); collect stool/rectal swab in Cary-Blair medium for Vibrio cholerae; create case definition and line list; spot-map households to trace contaminated well/vendor; distribute water purification tablets/chlorine; educate community on handwashing, boiling water, and safe disposal of vomitus/stools.',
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
      '1. Detail the components of Triple Assessment and explain why each component is essential.\n2. List the key staging investigations once invasive ductal carcinoma is confirmed on core biopsy.\n3. Address how you counsel her empathetically regarding fear of mastectomy and coordinate multidisciplinary care.',
    rubric: [
      {
        criterion: 'Triple Assessment Components',
        maxMarks: 7,
        guidance: 'Clinical breast/axilla exam, Bilateral mammogram + targeted breast/axilla US, Core needle biopsy (ER/PR/HER2).',
      },
      {
        criterion: 'Staging & Referral Workup',
        maxMarks: 6,
        guidance: 'FBC, LFTs, renal function, Chest X-ray/CT chest-abdomen, bone scan if symptomatic; TNM staging.',
      },
      {
        criterion: 'Empathetic Counselling & Continuity',
        maxMarks: 7,
        guidance: 'Validates fear, explains breast-conserving surgery vs neoadjuvant/adjuvant options, involves family support as desired, maintains continuity.',
      },
    ],
    modelAnswer:
      'Triple Assessment combines Clinical Examination, Imaging (bilateral mammography + breast/axillary ultrasound), and Core Needle Biopsy (yields histological grade and ER/PR/HER2 receptor status). Staging: baseline FBC, LFTs, RFTs, alkaline phosphatase, CXR/abdominal ultrasound or CT to exclude lung/liver/bone metastases. Counselling: listen actively to her fears about body image and survival, clarify that early modern multimodal therapy (neoadjuvant chemotherapy, breast-conserving surgery or reconstruction, endocrine therapy) improves outcomes, and remain her continuous care coordinator.',
  },
];
