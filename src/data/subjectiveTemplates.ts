import { RubricCriterion, SubjectiveAssignment } from '../types';

export interface DiseaseSubjectiveTemplate {
  moduleId: string;
  diseaseTag: string;
  title: string;
  defaultType: SubjectiveAssignment['type'];
  curriculumRef: string;
  estimatedMinutes: number;
  maxMarks: number;
  clinicalScenario: string;
  prompt: string;
  rubric: RubricCriterion[];
  modelAnswer: string;
}

export const DISEASE_SUBJECTIVE_BANK: DiseaseSubjectiveTemplate[] = [
  // 5.1 Principles I
  {
    moduleId: 'fm-1',
    diseaseTag: 'Adolescent Sickle Cell & Caregiver Strain',
    title: 'Family Genogram & Systems Care: Adolescent HbSS & Caregiver Burnout',
    defaultType: 'Family Genogram',
    curriculumRef: '5.1 Principles of Family Medicine I (#5, #6, #7, #8)',
    estimatedMinutes: 35,
    maxMarks: 25,
    clinicalScenario:
      'Ama, a 15-year-old girl with homozygous Sickle Cell Disease (HbSS), is admitted for her third vaso-occlusive pain crisis in 5 months after stopping daily folic acid and hydroxyurea. She lives with her widowed mother (41, petty trader with uncontrolled hypertension BP 166/100 mmHg), her 19-year-old brother (HbAS, recently unemployed), and her 72-year-old maternal grandmother who has bilateral knee osteoarthritis and believes Ama’s crises are spiritual rather than medical. Her father died 4 years ago from stroke.',
    prompt:
      '1. Describe or upload a 3-generation Family Genogram for Ama’s household using standard symbols (proband, deceased father, genotypes, medical conditions, household boundary). (8 marks)\n2. Identify the Carter & McGoldrick Family Life Cycle stage and three systemic barriers driving Ama’s recurrent crises. (8 marks)\n3. Formulate a Family Conference & Family-Centred Care plan engaging her mother, grandmother, and brother. (9 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: 3-Generation Genogram & Standard Symbols',
        maxMarks: 8,
        guidance: 'Double circle proband Ama (15F, HbSS), 3 generations including deceased father (X, stroke) and grandmother (72F, OA), brother (19M, HbAS), dashed household line.',
        keyPoints: [
          'Marks Ama (15F) as proband with double circle and labels HbSS',
          'Draws 3 generations: grandmother (72F OA) above, mother (41F HTN) and deceased father (X, stroke), brother (19M HbAS)',
          'Applies dashed household boundary enclosing Ama, mother, brother, and grandmother with relational lines',
        ],
        avoidErrors: [
          'male circle or female square',
          'omits deceased father symbol',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Life Cycle Stage & Systemic Barriers',
        maxMarks: 8,
        guidance: 'Family with Adolescents + single-parent dislocation; financial hardship, spiritual health beliefs delaying medication, maternal hypertension burnout.',
        keyPoints: [
          'Identifies Family with Adolescents / single-parent dislocation following father’s death',
          'Identifies medication cost / brother unemployment financial strain',
          'Identifies grandmother’s spiritual illness attribution and mother’s caregiver burnout / untreated HTN',
        ],
        avoidErrors: [
          'blame adolescent noncompliance without family context',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Family Conference & Holistic Plan',
        maxMarks: 9,
        guidance: 'Respectful family conference bridging health beliefs, restarting hydroxyurea/folic acid/hydration/malaria prophylaxis, treating mother’s HTN simultaneously.',
        keyPoints: [
          'Convenes respectful Family Conference acknowledging grandmother’s influence while educating on HbSS pathophysiology',
          'Restarts hydroxyurea, folic acid, hydration/pain crisis action plan, and penicillin/malaria prophylaxis',
          'Concurrently manages mother’s hypertension and links family to NHIS / social support',
        ],
        avoidErrors: [
          'dismiss grandmother disrespectfully',
          'stop hydroxyurea indefinitely',
        ],
      },
    ],
    modelAnswer:
      '1. Genogram: Ama (15F double circle proband, HbSS), brother (19M square, HbAS), mother (41F circle, HTN), deceased father (square with X, stroke), maternal grandmother (72F circle, knee OA), enclosed by dashed household boundary. 2. Life Cycle & Barriers: Family with Adolescents experiencing single-parent grief/dislocation; financial pressure (lost father, unemployed brother), grandmother’s spiritual explanatory model discouraging hydroxyurea, and maternal caregiver exhaustion. 3. Family Plan: Hold a non-judgmental Family Conference including grandmother to align shared medical & cultural understanding, reinstate hydroxyurea + folic acid + hydration plan, treat mother’s BP concurrently, and enrol/renew NHIS coverage.',
  },
  {
    moduleId: 'fm-1',
    diseaseTag: 'Alcohol Use Disorder & Marital Strain',
    title: 'Family Systems Analysis: Uncontrolled Hypertension & Hidden Alcohol Misuse',
    defaultType: 'Longitudinal Case Study',
    curriculumRef: '5.1 Principles of Family Medicine I (#2, #3, #8, #10)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'Mr. Mensah, a 52-year-old commercial driver, presents repeatedly with BP 174/104 mmHg despite taking triple antihypertensive therapy (amlodipine 10 mg, lisinopril 20 mg, bendroflumethiazide 2.5 mg). Today his wife quietly reveals he drinks 5–6 tot measures of local spirit daily since losing his transport union route 8 months ago, and his 10-year-old son has begun missing school.',
    prompt:
      '1. Explain how applying the Biopsychosocial Model (Engel) reframes Mr. Mensah’s "resistant hypertension". (6 marks)\n2. Outline your non-judgmental consultation approach (CAGE / motivational interviewing) to explore alcohol use safely. (7 marks)\n3. Design a coordinated family and community intervention addressing his BP, occupational stress, and his son’s school absenteeism. (7 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Biopsychosocial Reframing',
        maxMarks: 6,
        guidance: 'Links biological secondary/alcohol-induced HTN + psychological job loss grief + social marital/child school impact.',
        keyPoints: [
          'Biological: identifies heavy alcohol intake as a reversible driver of resistant hypertension (and potential non-adherence)',
          'Psychological & Social: links transport job loss/depression to marital tension and son’s school absenteeism',
        ],
        avoidErrors: [
          'immediately add a 4th antihypertensive without addressing alcohol',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: CAGE & Motivational Interviewing',
        maxMarks: 7,
        guidance: 'Confidentiality, non-shaming open questions, CAGE/AUDIT screening, assessing readiness to change.',
        keyPoints: [
          'Maintains confidentiality and asks open, non-judgmental permission to discuss alcohol use',
          'Applies CAGE or AUDIT screening and motivational interviewing (explores pros/cons and readiness to cut down)',
        ],
        avoidErrors: [
          'confront or scold patient using wife’s confidential remark aggressively',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Coordinated Family & Community Plan',
        maxMarks: 7,
        guidance: 'Safe alcohol reduction/thiamine, liver/renal baseline, couple counselling, school social support, road-safety advice.',
        keyPoints: [
          'Checks LFTs/GGT/renal panel and counsels safe alcohol cessation (watching for withdrawal) + commercial driving fitness',
          'Offers joint couple support (with consent) and connects family to community/school welfare support for his son',
        ],
        avoidErrors: [
          'ignore commercial driving road-safety implications',
        ],
      },
    ],
    modelAnswer:
      '1. Biopsychosocial view connects heavy alcohol use (biological cause of resistant HTN) with job-loss depression (psychological) and household instability/son’s truancy (social). 2. Use respectful confidentiality, ask permission to screen with CAGE/AUDIT, and apply motivational interviewing rather than confrontation. 3. Check LFTs/RFTs, guide safe reduction/detoxification if dependent (plus thiamine), advise safely regarding commercial driving while impaired/uncontrolled, arrange consented couple support, and link his son with school guidance.',
  },

  // 5.2 Principles II
  {
    moduleId: 'fm-2',
    diseaseTag: 'End-Stage Heart Failure & Alternate Medicine',
    title: 'Longitudinal Case: Advanced Heart Failure & Traditional Herbal Use',
    defaultType: 'Longitudinal Case Study',
    curriculumRef: '5.2 Principles of Family Medicine II (#12, #13, #17, #19)',
    estimatedMinutes: 35,
    maxMarks: 25,
    clinicalScenario:
      'Uncle Yaw, a 69-year-old retired catechist with NYHA Class IV ischaemic cardiomyopathy (EF 22%), has had three admissions in 4 months for acute pulmonary oedema. His serum creatinine has risen to 238 micromol/L and K+ is 5.5 mmol/L. You discover he stopped his bisoprolol and spironolactone two weeks ago after a relative bought expensive unregulated herbal mixtures promising a "permanent cure for heart swelling".',
    prompt:
      '1. Explain how to explore and reconcile his use of alternate/herbal medicine respectfully without breaking therapeutic trust. (8 marks)\n2. Address the ethical and clinical medication adjustments needed given his hyperkalaemia (K+ 5.5 mmol/L) and renal decline. (8 marks)\n3. Outline a compassionate Goals-of-Care and Home Palliative Heart Failure plan incorporating his spiritual beliefs. (9 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Cultural Competence & Alternate Medicine Negotiation',
        maxMarks: 8,
        guidance: 'Non-judgmental inquiry (Kleinman explanatory model), validates hope, explains nephrotoxicity/fluid risk of unregulated herbs gently.',
        keyPoints: [
          'Explores patient’s beliefs non-judgmentally (e.g., Kleinman’s explanatory model) without ridiculing traditional healing',
          'Explains clearly how unknown herbal compounds can worsen kidney function and fluid retention alongside prescribed drugs',
          'Negotiates stopping nephrotoxic oral herbs while respecting safe spiritual/cultural practices',
        ],
        avoidErrors: [
          'scold patient or threaten to discharge him from clinic for taking herbs',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Medication & Electrolyte Safety Adjustment',
        maxMarks: 8,
        guidance: 'Hold spironolactone/ACEi due to K+ 5.5 + rising creatinine, check ECG, cautious loop diuretic optimization.',
        keyPoints: [
          'Withholds potassium-sparing spironolactone (and reviews ACEi/ARB) immediately because K+ is 5.5 mmol/L with rising creatinine 238',
          'Performs 12-lead ECG to rule out hyperkalaemic changes and repeats U&Es promptly',
          'Titrated loop diuretic (furosemide) for congestion once haemodynamics/renal trend assessed',
        ],
        avoidErrors: [
          'restart full-dose spironolactone immediately with K+ 5.5 mmol/L',
          'give potassium supplements',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Palliative Heart Failure & Spiritual Care',
        maxMarks: 9,
        guidance: 'Clarify goals of care/advance wishes, low-dose opioid/nitrates for refractory dyspnoea, FICA spiritual history, home-visit follow-up.',
        keyPoints: [
          'Facilitates empathetic Goals-of-Care discussion (balancing quality of life vs repeated ICU admissions)',
          'Provides symptom relief plan for breathlessness (diuretic plan, low-dose morphine/oxygen if needed) and daily weight diary',
          'Integrates FICA spiritual assessment (involving church/pastoral support as desired) and scheduled home continuity visits',
        ],
        avoidErrors: [
          'ignore advance care planning in NYHA Class IV HF',
        ],
      },
    ],
    modelAnswer:
      '1. Ask respectfully what Uncle Yaw hoped the herbal mixture would achieve; validate his wish for relief while gently explaining the link between unregulated oral herbs, kidney stress, and fluid overload so trust stays intact. 2. Hold spironolactone (and review ACEi) urgently given K+ 5.5 mmol/L and creatinine 238; check ECG for hyperkalaemia, repeat U&Es, and carefully titrate furosemide. 3. Conduct an unhurried Goals-of-Care conversation, treat refractory dyspnoea safely, conduct FICA spiritual inquiry respecting his faith as a catechist, and schedule home continuity follow-up.',
  },

  // 5.3 Adult Medicine
  {
    moduleId: 'adult-med',
    diseaseTag: 'Thyroid Storm (Thyrotoxic Crisis)',
    title: 'MEQ: Thyroid Storm & Multi-System Stabilization',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.3 Adult Medicine (#68 Thyroid Disorders)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'A 36-year-old woman with poorly controlled Graves disease presents 2 days after an acute febrile gastroenteritis with agitation, delirium, temperature 40.1°C, HR 158/min (irregularly irregular — atrial fibrillation), BP 104/60 mmHg, diffuse goitre with bruit, and warm sweaty palms.',
    prompt:
      '1. State the probable diagnosis and key clinical criteria supporting it over uncomplicated hyperthyroidism. (4 marks)\n2. Detail the exact sequence and classes of emergency medical therapy (rate control, antithyroid synthesis block, iodine timing, steroids, cooling). (8 marks)\n3. Identify two dangerous drug choices/errors to avoid here and explain why. (4 marks)\n4. Outline follow-up monitoring and definitive thyroid planning after stabilization. (4 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Burch-Wartofsky Criteria',
        maxMarks: 4,
        guidance: 'Thyroid storm (thyrotoxic crisis) precipitated by infection; hyperpyrexia 40.1°C, tachycardia 158 AF, CNS delirium.',
        keyPoints: [
          'Diagnoses Thyroid Storm (Thyrotoxic Crisis) triggered by febrile illness in Graves disease',
          'Cites decompensated features: hyperpyrexia (40.1°C), severe tachycardia/AF (158/min), and CNS delirium/agitation',
        ],
        avoidErrors: [
          'simple uncomplicated anxiety',
          'myxoedema coma',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Sequenced Emergency Therapy',
        maxMarks: 8,
        guidance: 'Propranolol (blocks adrenergic surge + T4->T3), PTU (blocks synthesis + T4->T3) BEFORE Lugol iodine (>=1 hr after PTU), IV hydrocortisone, external cooling/IV fluids.',
        keyPoints: [
          'Rate/adrenergic control: IV or oral propranolol (non-selective beta-blocker, also reduces peripheral T4-to-T3 conversion)',
          'Antithyroid drug FIRST: Propylthiouracil (PTU) loading dose (preferred in storm as it inhibits T4-to-T3 conversion) or high-dose carbimazole',
          'Lugol’s iodine / potassium iodide given AT LEAST 1 hour AFTER PTU (Wolff-Chaikoff block of hormone release)',
          'IV hydrocortisone 100 mg q8h (blocks T4->T3 conversion + covers relative adrenal insufficiency) plus paracetamol, cooling, and IV fluids',
        ],
        avoidErrors: [
          'give Lugol iodine BEFORE propylthiouracil/antithyroid drug',
          'omit beta-blocker or hydrocortisone',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Critical Drug Errors to Avoid',
        maxMarks: 4,
        guidance: 'Avoid aspirin (displaces T4 from binding proteins, worsening free T4); avoid giving iodine before thionamide (fuels more hormone synthesis).',
        keyPoints: [
          'Avoids aspirin/salicylates for fever because they displace T4/T3 from thyroxine-binding globulin and worsen thyrotoxicosis',
          'Avoids giving iodine before antithyroid blockade (Jod-Basedow effect fuels further thyroid hormone synthesis)',
        ],
        avoidErrors: [
          'prescribe high-dose aspirin for fever control',
        ],
      },
      {
        questionNumber: 4,
        criterion: 'Q4: Post-Crisis Monitoring & Definitive Care',
        maxMarks: 4,
        guidance: 'Treat precipitant infection, monitor FBC/LFTs on thionamides, plan definitive radioiodine or thyroidectomy once euthyroid.',
        keyPoints: [
          'Treats underlying gastroenteritis/infection and monitors FBC (agranulocytosis) and LFTs',
          'Transitions to maintenance therapy and plans definitive treatment (radioiodine or subtotal thyroidectomy) once euthyroid',
        ],
        avoidErrors: [
          'send for immediate thyroid surgery while thyrotoxic',
        ],
      },
    ],
    modelAnswer:
      '1. Thyroid Storm (hyperpyrexia 40.1°C, AF 158/min, delirium) triggered by infection. 2. Emergency sequence: Propranolol to control HR and peripheral T4->T3 conversion; Propylthiouracil (PTU) FIRST to block new synthesis; wait >=1 hour then give Lugol’s iodine to block hormone release; give IV hydrocortisone 100 mg q8h; cool externally + give paracetamol and IV fluids. 3. Avoid aspirin (displaces T4 from TBG, worsening storm) and never give iodine before PTU (fuels hormone synthesis). 4. Treat infection, monitor FBC/LFTs, and arrange definitive radioiodine/surgery once euthyroid.',
  },
  {
    moduleId: 'adult-med',
    diseaseTag: 'Acute ST-Elevation Myocardial Infarction (STEMI)',
    title: 'MEQ: Acute Anterior STEMI & Post-MI Secondary Prevention',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.3 Adult Medicine (#28 Ischaemic Heart Disease & ECG)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'A 58-year-old male accountant with Type 2 diabetes and a 25-pack-year smoking history presents 45 minutes after sudden crushing central chest pain radiating to his left arm, with diaphoresis and nausea. BP 108/70 mmHg, HR 104/min, SpO2 93%. 12-lead ECG shows 4 mm ST-segment elevation in leads V1–V4.',
    prompt:
      '1. State the exact diagnosis and anatomical coronary territory involved. (4 marks)\n2. Outline immediate emergency pharmacological and reperfusion management within the first 30–90 minutes. (8 marks)\n3. List two early post-MI mechanical or arrhythmic complications to monitor for in the first 72 hours. (4 marks)\n4. Specify the evidence-based secondary prevention medications and lifestyle plan on discharge. (4 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Coronary Territory',
        maxMarks: 4,
        guidance: 'Acute Anterior STEMI; Left Anterior Descending (LAD) coronary artery occlusion.',
        keyPoints: [
          'Diagnoses Acute Anterior ST-Elevation Myocardial Infarction (STEMI)',
          'Identifies Left Anterior Descending (LAD) coronary artery territory (V1–V4)',
        ],
        avoidErrors: [
          'inferior STEMI',
          'GERD or musculoskeletal pain',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Immediate Antiplatelet & Reperfusion Plan',
        maxMarks: 8,
        guidance: 'Chewable aspirin 300 mg + P2Y12 inhibitor (clopidogrel/ticagrelor), GTN/morphine if normotensive, primary PCI (<90–120m) or thrombolysis (streptokinase/tenecteplase <30m if PCI unavailable), anticoagulation (enoxaparin/UFH).',
        keyPoints: [
          'Immediate dual antiplatelet therapy: chewable aspirin 300 mg + P2Y12 inhibitor (clopidogrel 300–600 mg or ticagrelor 180 mg)',
          'Analgesia/nitrates cautiously (IV morphine + sublingual/IV GTN checking BP/excluding RV infarct) and O2 only if hypoxic (<90–94%)',
          'Urgent reperfusion: transfer for Primary PCI (<120 min) OR immediate fibrinolysis/thrombolysis (tenecteplase/alteplase/streptokinase) if PCI unavailable + parenteral anticoagulant',
        ],
        avoidErrors: [
          'discharge for outpatient echo next week',
          'withhold aspirin awaiting troponin',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Early Post-MI Complications',
        maxMarks: 4,
        guidance: 'Ventricular fibrillation/VT arrhythmias, cardiogenic shock/acute LVF, papillary muscle rupture, free wall/septal rupture, pericarditis.',
        keyPoints: [
          'Malignant ventricular arrhythmias (VF/VT) or high-degree heart block',
          'Acute left ventricular failure / cardiogenic shock or mechanical complications (septal/free-wall/papillary rupture)',
        ],
        avoidErrors: [
          'no monitoring required after chest pain settles',
        ],
      },
      {
        questionNumber: 4,
        criterion: 'Q4: Secondary Prevention Plan',
        maxMarks: 4,
        guidance: 'DAPT (12 months), high-intensity statin (atorvastatin 80 mg), beta-blocker, ACEi/ARB, smoking cessation, cardiac rehab/DM control.',
        keyPoints: [
          'Prescribes lifelong aspirin + 12-month P2Y12 (DAPT), high-intensity statin (atorvastatin 80 mg), beta-blocker, and ACE inhibitor',
          'Counsels strict smoking cessation, diabetes/BP targets, and graded cardiac rehabilitation',
        ],
        avoidErrors: [
          'stop dual antiplatelet therapy at discharge',
        ],
      },
    ],
    modelAnswer:
      '1. Acute Anterior STEMI caused by Left Anterior Descending (LAD) artery occlusion (V1–V4). 2. Give chewable aspirin 300 mg + clopidogrel/ticagrelor, IV morphine/GTN as BP allows, heparin/enoxaparin, and arrange immediate Primary PCI (or fibrinolysis within 30 min if PCI >120 min away); reserve O2 for SpO2 <94%. 3. Monitor continuous telemetry for VF/VT arrhythmias, cardiogenic shock/LVF, and mechanical rupture. 4. Discharge on DAPT (aspirin + P2Y12 for 12m), atorvastatin 80 mg, beta-blocker, ACE inhibitor, smoking cessation, and glycaemic control.',
  },

  // 5.4 Geriatrics
  {
    moduleId: 'geriatrics',
    diseaseTag: 'Recurrent Falls, Delirium & Polypharmacy',
    title: 'Comprehensive Geriatric Assessment: Recurrent Falls & Polypharmacy',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.4 Geriatric Medicine (#85, #91, #98 Falls & Polypharmacy)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'A 79-year-old retired teacher living alone is brought in after two falls at home over 10 days. She reports dizziness when standing up at night to void. Medications: glibenclamide 10 mg daily, nifedipine SR 40 mg BD, diazepam 5 mg nocte for insomnia, amitriptyline 50 mg nocte for knee pain, and furosemide 40 mg daily. Supine BP is 142/82 mmHg; standing BP 102/64 mmHg; capillary glucose 3.6 mmol/L; urine dipstick normal.',
    prompt:
      '1. Identify four reversible iatrogenic/medication causes of her falls using Beers / STOPP principles. (6 marks)\n2. Outline your targeted Comprehensive Geriatric Assessment (CGA) physical and functional checks. (6 marks)\n3. Propose a safe deprescribing and non-pharmacological falls-prevention plan. (8 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Medication / Beers Criteria Culprits',
        maxMarks: 6,
        guidance: 'Diazepam (benzodiazepine ataxia/sedation), Amitriptyline (anticholinergic confusion/orthostasis), Glibenclamide (prolonged hypoglycaemia 3.6), Nifedipine+Furosemide (orthostatic hypotension + nocturia).',
        keyPoints: [
          'Flags Diazepam (long-acting benzodiazepine causing sedation/falls) and Amitriptyline (strong anticholinergic + postural hypotension)',
          'Flags Glibenclamide (long-acting sulfonylurea causing nocturnal hypoglycaemia — glucose 3.6 mmol/L)',
          'Flags Nifedipine/Furosemide causing severe orthostatic hypotension (142/82 -> 102/64 mmHg) and nocturia rush',
        ],
        avoidErrors: [
          'add another sleeping tablet such as zolpidem',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Targeted CGA & Falls Workup',
        maxMarks: 6,
        guidance: 'Postural BP, Timed Up and Go / gait, visual acuity, cognition (MMSE/6-CIT), footwear/home hazard check, electrolytes/ECG/Hb.',
        keyPoints: [
          'Assesses Timed Up and Go / gait-balance, visual acuity, peripheral neuropathy, and cognition',
          'Checks electrolytes/renal function (diuretic hyponatraemia/hypokalaemia), Hb, HbA1c, and ECG/cardiac rhythm',
        ],
        avoidErrors: [
          'ignore postural blood pressure drop',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Deprescribing & Home Safety Plan',
        maxMarks: 8,
        guidance: 'Taper diazepam/amitriptyline, switch glibenclamide to metformin/safer option if needed, review antihypertensive/diuretic timing, strength physio, home lighting/grab rails.',
        keyPoints: [
          'Tapers diazepam gradually (avoiding abrupt withdrawal) and replaces amitriptyline with safer osteoarthritis analgesia + sleep hygiene',
          'Stops glibenclamide (re-evaluates glycaemic target safely for 79y) and reduces/adjusts nifedipine & morning-only diuretic',
          'Implements physiotherapy/balance training, night-lights, clutter/rug removal, grab rails, and HelpAge/family support',
        ],
        avoidErrors: [
          'stop chronic diazepam abruptly without tapering',
        ],
      },
    ],
    modelAnswer:
      '1. Iatrogenic culprits: Diazepam (sedation/ataxia), Amitriptyline (anticholinergic/orthostasis), Glibenclamide (hypoglycaemia 3.6 mmol/L), and Furosemide + Nifedipine (40 mmHg systolic postural drop + nocturia). 2. CGA workup: Gait/Timed-Up-and-Go test, vision, footwear, cognitive screen, ECG, FBC, electrolytes/renal function, and HbA1c. 3. Plan: Gradually taper diazepam/amitriptyline (switch to sleep hygiene + paracetamol/topical NSAID), discontinue glibenclamide (relax HbA1c target ~7.5–8%), adjust antihypertensives/give diuretic in morning, refer for balance physiotherapy, and remove home trip hazards/add night lighting.',
  },

  // 5.5 Urology
  {
    moduleId: 'urology',
    diseaseTag: 'Acute Urinary Retention (BPH) & Post-Obstructive Diuresis',
    title: 'MEQ: Acute Urinary Retention & Catheterization Complications',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.5 Urology (#101, #102, #105, #109)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'A 68-year-old man presents in severe suprapubic pain unable to pass urine for 16 hours after taking over-the-counter chlorpheniramine for a cold. He has a 2-year history of poor urinary stream and nocturia. Abdomen shows a tender, dull suprapubic mass up to the umbilicus; DRE reveals a smooth, firm, enlarged prostate. Creatinine is 186 micromol/L.',
    prompt:
      '1. State the diagnosis, underlying condition, and acute pharmacological trigger. (4 marks)\n2. Outline the safe step-by-step bladder decompression procedure and what to do if urethral catheterization fails. (8 marks)\n3. Explain post-obstructive diuresis monitoring and definitive medical/surgical BPH management. (8 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Trigger',
        maxMarks: 4,
        guidance: 'Acute urinary retention secondary to Benign Prostatic Hyperplasia precipitated by anticholinergic antihistamine (chlorpheniramine).',
        keyPoints: [
          'Diagnoses Acute Urinary Retention (AUR) secondary to Benign Prostatic Hyperplasia (BPH)',
          'Identifies anticholinergic chlorpheniramine as the acute pharmacological precipitant',
        ],
        avoidErrors: [
          'diagnose prostate cancer solely from smooth firm prostate',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Catheterization & Escalation',
        maxMarks: 8,
        guidance: 'Aseptic Foley (16–18F) with lignocaine gel, measure residual volume; if urethral stricture/failure -> suprapubic cystotomy (never force catheter).',
        keyPoints: [
          'Performs aseptic urethral Foley catheterization (16–18F) using generous lignocaine anaesthetic gel and records residual urine volume',
          'Never forces a blocked catheter; if urethral passage fails (e.g., stricture/false passage), performs ultrasound/landmark-guided suprapubic cystotomy',
        ],
        avoidErrors: [
          'force a rigid metal sound or stiff catheter forcefully past resistance',
          'clamp catheter intermittently when unnecessary',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Post-Obstructive Diuresis & BPH Care',
        maxMarks: 8,
        guidance: 'Monitor urine output (>200 mL/hr x2h) + U&Es/renal recovery; start alpha-blocker (tamsulosin) before TWOC, add 5-alpha reductase inhibitor if large, urology referral if refractory/renal impairment.',
        keyPoints: [
          'Monitors hourly urine output for post-obstructive diuresis (>200 mL/hr for >2 hours) and tracks serum creatinine/electrolytes',
          'Starts selective alpha-1 blocker (tamsulosin 0.4 mg daily) for at least 48–72 hours prior to Trial Without Catheter (TWOC) +/- finasteride',
          'Stops offending anticholinergic drugs and refers for TURP/urology review if TWOC fails or persistent obstructive nephropathy',
        ],
        avoidErrors: [
          'send patient home immediately without checking urine output or renal recovery',
        ],
      },
    ],
    modelAnswer:
      '1. Acute Urinary Retention (AUR) on background BPH triggered by anticholinergic chlorpheniramine. 2. Perform aseptic Foley catheterization (16–18F) with lignocaine gel and record residual volume; never force against resistance—proceed to suprapubic cystotomy if urethral passage fails. 3. Monitor hourly urine output for post-obstructive diuresis (>200 mL/hr) and check renal function/electrolytes; initiate tamsulosin 0.4 mg before TWOC (plus finasteride if large prostate), discontinue anticholinergics, and refer to urology if TWOC fails.',
  },

  // 5.6 General Surgery
  {
    moduleId: 'general-surgery',
    diseaseTag: 'Strangulated Inguinal Hernia & Intestinal Obstruction',
    title: 'MEQ: Strangulated Inguinal Hernia & Acute Abdomen',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.6 General Surgery (#112, #116, #145)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'A 62-year-old farmer presents with 18 hours of severe colicky abdominal pain, bilious vomiting, absolute constipation, and an irreducible, tense, tender, erythematous swelling in the right groin extending into the scrotum with absent cough impulse. BP 94/60 mmHg, HR 118/min, temp 38.0°C.',
    prompt:
      '1. State the exact surgical diagnosis and explain why taxis (manual reduction) is strictly contraindicated. (5 marks)\n2. Outline the preoperative "Drip and Suck" resuscitation and antimicrobial bundle. (8 marks)\n3. Describe definitive surgical priorities and SBAR referral to the surgical team. (7 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Contraindication to Taxis',
        maxMarks: 5,
        guidance: 'Strangulated right inguinoscrotal hernia with mechanical small bowel obstruction; taxis risks returning necrotic/perforated bowel into abdomen.',
        keyPoints: [
          'Diagnoses Strangulated Right Inguinal/Inguinoscrotal Hernia with mechanical intestinal obstruction',
          'Explains manual reduction (taxis) is contraindicated because it can reduce gangrenous/necrotic bowel causing fatal peritonitis',
        ],
        avoidErrors: [
          'attempt manual reduction or taxis under sedation',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Preoperative Resuscitation ("Drip & Suck")',
        maxMarks: 8,
        guidance: 'NBM, 2 IV lines + warmed Ringer’s lactate/saline, nasogastric tube decompression, Foley catheter urine output, broad-spectrum IV antibiotics (ceftriaxone + metronidazole), analgesia, FBC/U&E/GXM.',
        keyPoints: [
          'Nil by mouth (NBM), passes wide-bore Nasogastric (NG) tube for gastric decompression',
          'Inserts 2 IV cannulae for warmed crystalloid resuscitation (Ringer’s lactate) + Foley catheter to monitor urine output >=0.5 mL/kg/hr',
          'Gives empiric IV broad-spectrum antibiotics covering gut flora (e.g., ceftriaxone + metronidazole) and checks FBC/U&Es/crossmatch',
        ],
        avoidErrors: [
          'give oral fluids or laxatives',
          'withhold analgesia',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Operative Priorities & SBAR Referral',
        maxMarks: 7,
        guidance: 'Urgent emergency surgical exploration (check bowel viability; resection + anastomosis if gangrenous; avoid mesh if contaminated), clear SBAR summary.',
        keyPoints: [
          'Arranges immediate emergency theatre exploration to release constriction, inspect bowel viability, and resect gangrenous gut if non-viable',
          'Notes avoiding prosthetic mesh in contaminated/resected strangulated field (tissue repair instead) + structured SBAR handoff',
        ],
        avoidErrors: [
          'schedule elective outpatient hernia repair next month',
        ],
      },
    ],
    modelAnswer:
      '1. Strangulated right inguinoscrotal hernia causing mechanical bowel obstruction. Taxis is strictly contraindicated because forcing ischaemic/gangrenous bowel back into the peritoneal cavity risks perforation and faecal peritonitis. 2. Pre-op resuscitation: NBM, NG tube suction, IV crystalloids (Ringer’s lactate), Foley catheter for urine output, IV ceftriaxone + metronidazole, analgesia, and bloods/GXM. 3. Urgent surgical exploration via SBAR to relieve obstruction, assess viability (resect if necrotic; perform tissue repair without mesh if infected), and transfer immediately.',
  },

  // 5.7 Neurosurgery
  {
    moduleId: 'neurosurgery',
    diseaseTag: 'Acute Epidural Haematoma & Raised ICP',
    title: 'MEQ: Head Trauma with Lucid Interval & Raised Intracranial Pressure',
    defaultType: 'Referral & Care Plan',
    curriculumRef: '5.7 Neurosurgery (#148, #152 Head Injury & Neuro-Imaging)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'A 24-year-old motorcyclist without a helmet was struck in the left temple by a metal bar. He lost consciousness for 2 minutes, walked into your clinic talking normally, then 45 minutes later becomes drowsy (GCS drops from 15 to 9), develops a dilated sluggish left pupil, right-sided weakness, BP 178/100 mmHg, and HR 48/min.',
    prompt:
      '1. Identify the classic clinical triad/syndrome, probable intracranial lesion, and responsible vessel. (6 marks)\n2. Outline immediate neuroprotective stabilization steps prior to urgent neurosurgical evacuation. (8 marks)\n3. Specify the diagnostic imaging finding expected and write a concise SBAR transfer alert. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Lesion, Vessel & Cushing Reflex',
        maxMarks: 6,
        guidance: 'Left acute epidural (extradural) haematoma from middle meningeal artery tear; classic lucid interval + Cushing reflex (hypertension + bradycardia) + uncal herniation (left dilated pupil, right hemiparesis).',
        keyPoints: [
          'Diagnoses Left Acute Epidural (Extradural) Haematoma from Middle Meningeal Artery tear (pterion fracture)',
          'Identifies classic lucid interval, uncal herniation (ipsilateral blown left pupil, contralateral right weakness), and Cushing’s reflex (BP 178/100, HR 48)',
        ],
        avoidErrors: [
          'diagnose benign concussion and discharge home',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Neuroprotective Stabilization',
        maxMarks: 8,
        guidance: 'ABCDE + C-spine protection + early ETT intubation (GCS 9), maintain SpO2 >=95% and normocapnia, elevate head 30 deg, osmotic therapy (IV mannitol or hypertonic saline), avoid hypotension/hypoxia/hypotonic fluids.',
        keyPoints: [
          'Secures airway with inline C-spine protection (GCS 9 -> prepare RSI intubation) and maintains normoxia + normocapnia',
          'Elevates head of bed 30° (once C-spine/BP stable) and maintains cerebral perfusion pressure (isotonic 0.9% NaCl; avoid hypotonic/5% dextrose)',
          'Administers osmotic therapy (IV mannitol 0.5–1 g/kg or 3% hypertonic saline) in discussion with neurosurgery',
        ],
        avoidErrors: [
          'perform lumbar puncture',
          'give large-volume 5% dextrose fluids',
          'give sedatives without securing airway',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: CT Finding & SBAR Transfer',
        maxMarks: 6,
        guidance: 'Non-contrast CT head shows biconvex/lentiform hyperdense lesion not crossing suture lines; urgent SBAR transfer for craniotomy/burr hole evacuation.',
        keyPoints: [
          'Describes non-contrast CT head showing biconvex (lentiform) hyperdensity respecting cranial suture lines',
          'Delivers focused SBAR requesting immediate emergency craniotomy / haematoma evacuation',
        ],
        avoidErrors: [
          'crescent-shaped haematoma crossing sutures',
        ],
      },
    ],
    modelAnswer:
      '1. Left Acute Epidural Haematoma (middle meningeal artery rupture after temporal blow) presenting with a lucid interval, left CN III uncal compression, right hemiparesis, and Cushing’s reflex (HTN + bradycardia). 2. Stabilize ABCDE with C-spine control, secure airway/intubation (GCS <=8–9), maintain oxygenation/normocapnia, elevate head 30°, infuse isotonic saline (avoid 5% dextrose & NEVER perform lumbar puncture), and give IV mannitol or hypertonic saline for herniation signs. 3. Urgent non-contrast CT shows a biconvex/lentiform hyperdense bleed; send SBAR alert for emergency craniotomy.',
  },

  // 5.8 Anaesthesia
  {
    moduleId: 'anaesthesia',
    diseaseTag: 'High Spinal Block & Local Anaesthetic Toxicity',
    title: 'MEQ: Spinal Anaesthesia Hypotension & High Spinal Emergency',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.8 Anaesthesia (#155b, #155c Spinal Anaesthesia & Life Support)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'Five minutes after receiving intrathecal 0.5% heavy bupivacaine for an elective Caesarean section, a 28-year-old woman complains of tingling in her fingers, severe breathlessness, and weak hand grip. BP drops to 68/40 mmHg, HR 44/min, SpO2 89%, and she becomes barely responsive.',
    prompt:
      '1. State the acute complication and explain its physiological mechanism. (4 marks)\n2. Detail your immediate ABCDE and pharmacological resuscitation steps. (10 marks)\n3. Outline preventive measures that reduce risk of high spinal block in obstetric anaesthesia. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: High / Total Spinal Diagnosis',
        maxMarks: 4,
        guidance: 'High/Total Spinal Anaesthesia causing sympathetic blockade (vasodilation/hypotension), cardioaccelerator block (T1–T4 bradycardia), and phrenic/intercostal respiratory paralysis.',
        keyPoints: [
          'Diagnoses High / Total Spinal Block',
          'Explains sympathetic blockade (BP 68/40), T1–T4 cardiac accelerator block (HR 44), and C3–C5 phrenic/respiratory weakness (finger tingling + dyspnoea)',
        ],
        avoidErrors: [
          'amniotic fluid embolism as sole explanation ignoring finger tingling',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Immediate Resuscitation',
        maxMarks: 10,
        guidance: 'Call for help, 100% O2 + bag-mask ventilation -> immediate RSI intubation, left uterine displacement (15° tilt), rapid IV crystalloid, IV vasopressor (ephedrine/phenylephrine/adrenaline) + IV atropine for bradycardia.',
        keyPoints: [
          'Calls for senior anaesthetic help, gives 100% oxygen, assists ventilation immediately and intubates airway promptly',
          'Applies 15° left lateral uterine tilt (relieves aortocaval compression) and rapid IV crystalloid bolus',
          'Administers IV vasopressor (ephedrine / phenylephrine / adrenaline if refractory) AND IV atropine 0.5–0.6 mg for severe bradycardia',
        ],
        avoidErrors: [
          'place patient head-down Trendelenburg with hyperbaric bupivacaine immediately before fixation',
          'withhold intubation while apnoeic',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Prevention & Safe Obstetric Block',
        maxMarks: 6,
        guidance: 'Dose adjustment for pregnancy/short stature, check CSF flow, avoid excessive head-down tilt after heavy bupivacaine, preload/co-load fluids + prepared vasopressors + continuous monitoring.',
        keyPoints: [
          'Reduces intrathecal local anaesthetic dose appropriately in pregnancy and checks sensory block height early (cold/pinprick)',
          'Pre-loads/co-loads IV fluids, keeps prepared vasopressors/airway trolley ready, and avoids steep Trendelenburg with hyperbaric solution',
        ],
        avoidErrors: [
          'start spinal without checking resuscitation equipment',
        ],
      },
    ],
    modelAnswer:
      '1. High/Total Spinal Block causing extensive sympathetic vasodilation, T1–T4 cardioaccelerator blockade (bradycardia), and cervical motor/phrenic paralysis (tingling fingers, dyspnoea). 2. Call for help, apply 100% O2 + assisted ventilation and intubate promptly, maintain 15° left uterine tilt, give rapid IV crystalloid bolus, IV vasopressor (ephedrine/phenylephrine or adrenaline if severe), and IV atropine for HR 44. 3. Prevention: reduce obstetric spinal dose, verify airway/vasopressors before block, co-load crystalloids, monitor sensory level every minute, and avoid excessive Trendelenburg tilt.',
  },

  // 5.9 Emergency & Trauma
  {
    moduleId: 'emergency-trauma',
    diseaseTag: 'Tension Pneumothorax & Anaphylactic Shock',
    title: 'MEQ: Anaphylactic Shock Following Parenteral Antibiotic',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.9 Traumatology / Emergency Medicine (#157b Anaphylaxis)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'Four minutes after receiving an IV dose of ceftriaxone in the outpatient treatment room, a 26-year-old man (weight 70 kg) develops generalized urticaria, hoarse voice, inspiratory stridor, audible wheeze, BP 72/44 mmHg, HR 136/min, and SpO2 88%.',
    prompt:
      '1. State the diagnosis and highlight the specific airway/circulatory red flags present. (4 marks)\n2. Detail your exact immediate drug of choice (dose, concentration, route, site) and second-line supportive measures. (10 marks)\n3. Outline minimum observation duration, discharge safety-netting, and allergy documentation. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Anaphylaxis Recognition & Red Flags',
        maxMarks: 4,
        guidance: 'Acute life-threatening Anaphylaxis; airway oedema (hoarseness/stridor), bronchospasm (wheeze/hypoxia), distributive shock (BP 72/44).',
        keyPoints: [
          'Diagnoses Severe Anaphylaxis (acute multisystem A, B, C compromise after ceftriaxone)',
          'Highlights red flags: laryngeal oedema (hoarse voice, stridor), bronchospasm (wheeze, SpO2 88%), and shock (BP 72/44)',
        ],
        avoidErrors: [
          'simple mild urticaria',
          'vasovagal syncope',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: First-Line IM Adrenaline & Resuscitation',
        maxMarks: 10,
        guidance: 'Stop ceftriaxone immediately; IM Adrenaline (Epinephrine) 0.5 mg (0.5 mL of 1:1000) into anterolateral mid-thigh repeated q5min prn; high-flow O2; lie flat + elevate legs; rapid IV 0.9% NaCl 500–1000 mL; adjuncts (chlorphenamine + hydrocortisone + nebulized salbutamol) AFTER adrenaline.',
        keyPoints: [
          'Stops offending drug immediately, lays patient supine with legs elevated, and calls for airway/resuscitation team',
          'Gives FIRST-LINE Intramuscular (IM) Adrenaline 0.5 mg (0.5 mL of 1:1000) into anterolateral thigh; repeats every 5 min if no improvement',
          'Administers high-flow oxygen + rapid IV 0.9% normal saline (500–1000 mL bolus)',
          'Gives second-line adjuncts AFTER adrenaline: nebulized salbutamol for wheeze, IV chlorphenamine, and IV hydrocortisone 200 mg',
        ],
        avoidErrors: [
          'give oral antihistamine or IV hydrocortisone FIRST instead of IM adrenaline',
          'give undiluted 1:1000 adrenaline by rapid IV bolus',
          'sit the hypotensive patient upright',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Biphasic Observation & Prevention',
        maxMarks: 6,
        guidance: 'Observe 6–12h for biphasic reaction, prescribe adrenaline auto-injector/action plan if available, allergy alert band/EMR flag + avoid beta-lactams/cephalosporins.',
        keyPoints: [
          'Monitors in facility for at least 6–12 hours for biphasic anaphylactic recurrence',
          'Documents severe beta-lactam/cephalosporin allergy clearly in chart/wristband and provides emergency action plan / auto-injector counselling',
        ],
        avoidErrors: [
          'discharge immediately once wheeze settles in 15 minutes',
        ],
      },
    ],
    modelAnswer:
      '1. Life-threatening Anaphylaxis (laryngeal stridor/hoarseness, bronchospasm, shock BP 72/44). 2. Stop ceftriaxone, lay flat with legs raised, give high-flow O2, and inject FIRST-LINE IM Adrenaline 0.5 mg (0.5 mL of 1:1000) into anterolateral thigh (repeat every 5 min as needed; never give IV 1:1000 bolus); give rapid IV 0.9% saline 500–1000 mL, then adjuncts (nebulized salbutamol, chlorphenamine, hydrocortisone 200 mg). 3. Observe 6–12 hours for biphasic reaction, record prominent allergy alert, and educate on allergen avoidance and emergency return.',
  },

  // 5.10 Community Health
  {
    moduleId: 'community-health',
    diseaseTag: 'Measles Cluster & EPI Cold-Chain Breach',
    title: 'Community Outbreak & EPI Audit: Measles Cluster Investigation',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.10 Community Health (#164, #169, #171 Immunization & Surveillance)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'Within 10 days, 11 children aged 10 months to 4 years from a fishing settlement present with high fever, cough, coryza, conjunctivitis, Koplik spots, and a descending maculopapular rash. Nine of the 11 children had received their 9-month measles vaccine at the local outreach post 4 months ago; clinic fridge logs show power outages peaking at +14°C.',
    prompt:
      '1. Identify the clinical diagnosis and explain why vaccinated children contracted the illness (cold-chain failure). (6 marks)\n2. Outline individual clinical management (including Vitamin A dosing and complication surveillance). (7 marks)\n3. Detail the community EPI outbreak control, catch-up vaccination, and IDSR/DHMT actions. (7 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Measles Diagnosis & Cold-Chain Root Cause',
        maxMarks: 6,
        guidance: 'Measles (3 Cs + Koplik spots + descending rash); live-attenuated measles vaccine inactivated by heat (>8°C, +14°C fridge failure).',
        keyPoints: [
          'Diagnoses Measles outbreak (fever, 3 Cs: cough/coryza/conjunctivitis, Koplik spots, maculopapular rash)',
          'Links breakthrough cases in vaccinated children to heat inactivation of live-attenuated vaccine (>2–8°C storage breached at +14°C)',
        ],
        avoidErrors: [
          'diagnose rubella or roseola',
          'freeze measles vaccine diluents without checking VVM',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Clinical Case Management & Vitamin A',
        maxMarks: 7,
        guidance: 'Isolation, age-specific Vitamin A on Days 1 & 2 (100,000 IU if 6–11m; 200,000 IU if >=12m), hydration/nutrition, screen & treat pneumonia/otitis/diarrhoea/corneal ulcer.',
        keyPoints: [
          'Gives oral Vitamin A on Days 1 and 2 (100,000 IU for 6–11 months; 200,000 IU for >=12 months)',
          'Maintains hydration/nutrition, isolates infectious cases, and screens for pneumonia, otitis media, diarrhoea, and keratomalacia',
        ],
        avoidErrors: [
          'omit Vitamin A therapy',
          'give routine antibiotics for uncomplicated viral prodrome without secondary infection',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Outbreak Control & EPI Cold-Chain Fix',
        maxMarks: 7,
        guidance: 'Immediate IDSR (<24h), serum IgM confirmation, quarantine damaged stock/check VVM, ring/mass catch-up immunization (6m–5y), repair solar/fridge + daily temp monitoring.',
        keyPoints: [
          'Notifies DHMT/IDSR within 24 hours and collects blood/swab specimens (measles IgM) from initial cases',
          'Audits VVM (vaccine vial monitors), discards compromised vials, restores +2°C to +8°C cold chain, and runs catch-up/outbreak vaccination campaign',
        ],
        avoidErrors: [
          'continue using heat-exposed vials with changed VVM',
        ],
      },
    ],
    modelAnswer:
      '1. Measles (3 Cs, Koplik spots, descending rash); cold-chain breakdown (+14°C) inactivated the heat-sensitive live vaccine. 2. Isolate cases, give oral Vitamin A on Days 1 and 2 (100,000 IU 6–11m; 200,000 IU >=12m), ensure fluids/nutrition, and treat secondary bacterial pneumonia/otitis/eye complications. 3. Notify IDSR <24h, confirm IgM, inspect VVMs and quarantine spoiled vials, repair clinic cold chain (+2 to +8°C), and conduct community mop-up vaccination.',
  },

  // 5.11 Child Health
  {
    moduleId: 'child-health',
    diseaseTag: 'Severe Cerebral Malaria & Febrile Status',
    title: 'MEQ: Severe Paediatric Cerebral Malaria & Convulsions',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.11 Child Health (#177, #189 Severe Malaria & Seizures)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'A 4-year-old girl (weight 15 kg) is brought in unconscious after two generalized tonic-clonic convulsions at home following 3 days of fever. On arrival: Blantyre Coma Score 2/5, temp 39.6°C, pale conjunctivae, SpO2 94%, capillary glucose 1.9 mmol/L, and positive malaria RDT (high parasitaemia on blood film); Hb 4.8 g/dL.',
    prompt:
      '1. Identify the primary diagnosis and three life-threatening severe malaria complications present. (5 marks)\n2. Calculate and prescribe exact weight-based emergency therapy for hypoglycaemia, malaria, and anaemia. (9 marks)\n3. Outline seizure control, differential exclusions (meningitis), and monitoring parameters. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Severe Malaria Diagnosis & Complications',
        maxMarks: 5,
        guidance: 'Severe P. falciparum malaria complicated by cerebral malaria (BCS 2/5 + convulsions), hypoglycaemia (1.9 mmol/L), and severe malarial anaemia (Hb 4.8 g/dL).',
        keyPoints: [
          'Diagnoses Severe Plasmodium falciparum Malaria (Cerebral Malaria: BCS 2/5 + multiple seizures)',
          'Identifies Hypoglycaemia (1.9 mmol/L < 2.2 mmol/L) and Severe Malarial Anaemia (Hb 4.8 g/dL <= 5 g/dL)',
        ],
        avoidErrors: [
          'diagnose uncomplicated malaria and prescribe oral AL',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Weight-Based Artesunate, Glucose & Transfusion',
        maxMarks: 9,
        guidance: '10% dextrose 5 mL/kg (75 mL) IV slowly; IV Artesunate 3.0 mg/kg (45 mg for <20kg!) at 0h, 12h, 24h then daily; urgent packed RBC transfusion 10 mL/kg (150 mL) or whole blood 20 mL/kg.',
        keyPoints: [
          'Immediate 10% dextrose 5 mL/kg IV (75 mL slow push) + maintenance dextrose infusion',
          'First-line IV Artesunate 3.0 mg/kg for children <20 kg (45 mg IV at 0, 12, 24 hours, then once daily until oral tolerance)',
          'Urgent crossmatched blood transfusion (10 mL/kg packed cells or 20 mL/kg whole blood over 3–4h) for Hb 4.8 g/dL',
        ],
        avoidErrors: [
          'give oral artemether-lumefantrine while comatose',
          'use 2.4 mg/kg artesunate instead of 3.0 mg/kg in a 15 kg child',
          'withhold dextrose bolus',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Seizure Control, Meningitis Coverage & Monitoring',
        maxMarks: 6,
        guidance: 'IV/PR diazepam (or buccal/IV midazolam) for active seizures; empiric IV ceftriaxone until bacterial meningitis excluded (LP when safe); monitor BCS, glucose, urine output, Hb.',
        keyPoints: [
          'Controls acute seizures with IV/rectal diazepam (or midazolam) + phenobarbital if refractory',
          'Starts empiric IV ceftriaxone alongside artesunate until meningitis is excluded (LP only if no contraindication/raised ICP)',
          'Monitors Blantyre Coma Score, glucose 4-hourly, temperature, fluid balance/urine output, and post-transfusion Hb',
        ],
        avoidErrors: [
          'do immediate LP despite signs of raised ICP / active convulsions',
        ],
      },
    ],
    modelAnswer:
      '1. Severe Malaria with Cerebral Malaria (BCS 2/5, multiple seizures), Hypoglycaemia (1.9 mmol/L), and Severe Malarial Anaemia (Hb 4.8 g/dL). 2. Give 10% dextrose 5 mL/kg (75 mL IV); start IV Artesunate 3.0 mg/kg (45 mg for 15 kg child <20 kg) at 0, 12, 24 hours then daily (>=24h before switching to full 3-day oral ACT); transfuse 10 mL/kg packed RBCs (150 mL) or 20 mL/kg whole blood. 3. Abort active fits with IV/PR diazepam, add empiric IV ceftriaxone to cover meningitis until safe for LP, and monitor BCS/glucose/urine output closely.',
  },

  // 5.12 Women's Health
  {
    moduleId: 'womens-health',
    diseaseTag: 'Eclampsia & Severe Pre-Eclampsia',
    title: 'MEQ: Intrapartum Eclampsia & Magnesium Sulfate Protocol',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.12 Women’s Health (#190b PET & Eclampsia)',
    estimatedMinutes: 30,
    maxMarks: 25,
    clinicalScenario:
      'A 20-year-old primigravida at 36 weeks gestation is rushed into the maternity ward after having two generalized seizures at home. On arrival she is post-ictal, BP 178/116 mmHg, HR 110/min, SpO2 93%, brisk patellar reflexes with 3 beats of clonus, and 3+ urine protein.',
    prompt:
      '1. State the diagnosis and immediate ABC maternal positioning/airway steps. (5 marks)\n2. Prescribe the full Pritchard or Zuspan Magnesium Sulfate regimen AND monitoring checks for toxicity (plus the antidote). (12 marks)\n3. Outline acute antihypertensive therapy and definitive obstetric delivery timing. (8 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Airway/Positioning',
        maxMarks: 5,
        guidance: 'Antepartum/Intrapartum Eclampsia; left lateral recovery position, suction airway, high-flow O2, wide-bore IV access.',
        keyPoints: [
          'Diagnoses Eclampsia (seizures + severe hypertension 178/116 + 3+ proteinuria at 36 weeks)',
          'Places patient in left lateral position (aortocaval relief + aspiration prevention), suctions airway, gives high-flow O2, inserts IV cannula',
        ],
        avoidErrors: [
          'place supine flat on back',
          'force tongue depressor into mouth during seizure',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Magnesium Sulfate Regimen & Toxicity Monitoring',
        maxMarks: 12,
        guidance: 'Pritchard: 4 g IV over 5–15 min + 10 g IM (5 g each buttock), then 5 g IM q4h alternating buttocks (or Zuspan 4 g IV + 1 g/hr IV); monitor RR >=16/min, patellar reflexes present, urine output >=30 mL/hr; antidote 10% Calcium Gluconate 10 mL IV.',
        keyPoints: [
          'Prescribes MgSO4 loading dose correctly (e.g., Pritchard: 4 g IV slowly + 10 g IM [5 g each buttock], OR Zuspan: 4 g IV + 1 g/hr infusion)',
          'Prescribes MgSO4 maintenance (5 g IM q4h alternating buttocks or 1 g/hr IV for 24h after last fit/delivery)',
          'Monitors all 3 clinical toxicity checks before every dose: Respiratory rate (>=16/min), Patellar reflexes (present), Urine output (>=30 mL/hr or >=100 mL/4h)',
          'Names exact antidote for MgSO4 toxicity: 10 mL of 10% Calcium Gluconate IV slowly',
        ],
        avoidErrors: [
          'use diazepam or phenytoin as first-line instead of magnesium sulfate',
          'forget calcium gluconate antidote',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Antihypertensives & Delivery Timing',
        maxMarks: 8,
        guidance: 'IV labetalol or IV hydralazine (or oral nifedipine if no IV) targeting SBP <160 / DBP <110; stabilize mother first then deliver expeditiously (induction/vaginal or C-section).',
        keyPoints: [
          'Controls severe hypertension (>=160/110) with IV labetalol, IV hydralazine, or oral nifedipine (avoiding ACE inhibitors and sudden hypotension)',
          'Stabilizes mother first (airway, MgSO4, BP), assesses fetal/cervical status, and plans expeditious delivery (within hours; never delay beyond stabilization)',
        ],
        avoidErrors: [
          'use ACE inhibitors (enalapril/lisinopril) or atenolol in pregnancy',
          'rush to theatre before stabilizing airway, MgSO4, and BP',
        ],
      },
    ],
    modelAnswer:
      '1. Eclampsia. Place in left lateral position, protect/suction airway, give high-flow O2, establish wide-bore IV access. 2. First-line Magnesium Sulfate (Pritchard: 4 g IV over 5–15 min + 10 g deep IM [5 g each buttock], then 5 g IM q4h; or Zuspan: 4 g IV + 1 g/hr IV) for 24h post-delivery/last fit. Check before each dose: RR >=16/min, patellar reflexes present, urine output >=30 mL/hr; antidote is 10 mL of 10% Calcium Gluconate IV. 3. Lower BP safely below 160/110 with IV labetalol or hydralazine (avoid ACEi), then deliver once mother stabilized.',
  },

  // 5.13 Dermatology
  {
    moduleId: 'dermatology',
    diseaseTag: 'Leprosy (Hansen Disease) vs Superficial Dermatomycosis',
    title: 'Primary Care Dermatology: Hypopigmented Anaesthetic Patch Workup',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.13 Dermatology (#Early Recognition of Leprosy)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'A 31-year-old carpenter presents with a 9-month history of two well-demarcated hypopigmented plaques on his left forearm and back that failed to improve after 6 weeks of topical clotrimazole cream bought from a pharmacy. On examination, the lesions are dry, hairless, and show loss of pinprick and thermal sensation; the left ulnar nerve feels thickened.',
    prompt:
      '1. State the probable diagnosis, its two cardinal clinical signs present here, and two key differentials. (6 marks)\n2. List the diagnostic confirmation test and WHO operational classification (PB vs MB). (6 marks)\n3. Outline WHO multidrug therapy (MDT) regimen, nerve protection education, and contact tracing. (8 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Cardinal Signs & Differentials',
        maxMarks: 6,
        guidance: 'Leprosy (Hansen disease); definite loss of sensation in hypopigmented patch + thickened peripheral ulnar nerve; differentials: tinea versicolor/corporis, vitiligo.',
        keyPoints: [
          'Diagnoses Leprosy (Hansen disease — Mycobacterium leprae)',
          'Cites cardinal signs: sensory loss in hypopigmented/erythematous lesion and palpably enlarged peripheral nerve (left ulnar)',
          'Lists relevant differentials (e.g., tinea corporis/versicolor, vitiligo, pityriasis alba)',
        ],
        avoidErrors: [
          'continue topical steroids or clotrimazole without nerve/sensory exam',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Confirmation & WHO Classification',
        maxMarks: 6,
        guidance: 'Slit-skin smear (Ziehl-Neelsen AFB) +/- skin biopsy; WHO Paucibacillary (1–5 lesions, smear negative) vs Multibacillary (>5 lesions or positive smear).',
        keyPoints: [
          'Requests Slit-Skin Smear for acid-fast bacilli (AFB / Ziehl-Neelsen) +/- skin biopsy',
          'Applies WHO operational classification: Paucibacillary (PB: <=5 skin patches, smear negative) vs Multibacillary (MB: >5 patches or smear positive)',
        ],
        avoidErrors: [
          'KOH skin scraping alone confirms leprosy',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: WHO MDT & Disability Prevention',
        maxMarks: 8,
        guidance: 'PB (6m) or standard 3-drug WHO MDT (Rifampicin + Dapsone + Clofazimine; 6m PB / 12m MB), self-care for anaesthetic limbs/ulnar protection, treat lepra reactions early (prednisolone), stigma reduction & household screening.',
        keyPoints: [
          'Prescribes WHO Multidrug Therapy (Rifampicin + Dapsone + Clofazimine: 6 months PB / 12 months MB — never monotherapy)',
          'Educates on protecting anaesthetic skin/hands from burns/trauma and early reporting of Type 1/Type 2 lepra reactions (corticosteroids)',
          'Counsels against stigma, reassures curability/non-infectiousness once MDT starts, and examines household contacts',
        ],
        avoidErrors: [
          'prescribe dapsone monotherapy alone',
          'quarantine or isolate the patient socially',
        ],
      },
    ],
    modelAnswer:
      '1. Leprosy (cardinal signs: definite sensory loss in hypopigmented patch + thickened ulnar nerve; differentials: tinea, vitiligo). 2. Confirm with slit-skin smear (AFB); classify as PB (1–5 lesions, negative smear) vs MB (>5 lesions or smear positive). 3. Start WHO MDT (Rifampicin + Dapsone + Clofazimine for 6m PB / 12m MB; never dapsone alone), teach hand/burn protection for sensory loss, treat nerve reactions early, screen household contacts, and combat stigma.',
  },

  // 5.14 ENT
  {
    moduleId: 'ent',
    diseaseTag: 'Acute Epistaxis & Posterior Bleed Risk',
    title: 'ENT Primary Care MEQ: Anterior vs Posterior Epistaxis Management',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.14 ENT (#193 Nose & Epistaxis)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'A 66-year-old man on aspirin 75 mg and poorly controlled hypertension presents with profuse right-sided nasal bleeding and spitting of bright red blood for 40 minutes. BP is 194/106 mmHg, HR 108/min. Despite pinching his nose, blood continues trickling down his posterior pharynx.',
    prompt:
      '1. Contrast Little’s area (Kiesselbach plexus) anterior epistaxis with Woodruff’s plexus posterior epistaxis. (5 marks)\n2. Outline immediate first-aid positioning, resuscitation, and local/anterior nasal packing steps. (9 marks)\n3. Specify red flags/indications for posterior balloon tamponade and urgent ENT referral. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Anterior vs Posterior Anatomy',
        maxMarks: 5,
        guidance: 'Little’s area (anterior septum, young/local) vs Woodruff’s plexus (posterior inferior meatus/sphenopalatine, elderly/HTN/anticoagulants).',
        keyPoints: [
          'Identifies Little’s area (Kiesselbach plexus) on anterior nasal septum for typical anterior bleeds',
          'Identifies Woodruff’s plexus (sphenopalatine branches) for posterior bleeds associated with older age, hypertension, and antiplatelets',
        ],
        avoidErrors: [
          'confuse Little area with posterior pharynx',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: First-Aid Positioning & Local Control',
        maxMarks: 9,
        guidance: 'Lean forward (never tilt head back), pinch soft cartilaginous nose 15–20 min; ABC/IV access/GXM if shocked; topical vasoconstrictor (oxymetazoline/lignocaine-adrenaline) + cautery (AgNO3) or anterior Vaseline/Merocel pack.',
        keyPoints: [
          'Positions sitting upright leaning FORWARD (Trotter method — prevents blood aspiration/swallowing) and pinches soft lower nose 15–20 min',
          'Secures IV access, checks FBC/coagulation/GXM, and controls extreme HTN safely without abrupt drop',
          'Clears clots, inspects with headlight/speculum, applies topical vasoconstrictor + silver nitrate cautery (if visible point) or lubricated anterior nasal pack',
        ],
        avoidErrors: [
          'tilt head backward',
          'pinch hard bony nasal bridge instead of soft cartilage',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Posterior Tamponade & ENT Escalation',
        maxMarks: 6,
        guidance: 'Ongoing posterior pharyngeal bleeding despite anterior pack -> Foley/double-balloon posterior tamponade, prophylactic antibiotics while packed, admit/refer ENT.',
        keyPoints: [
          'Recognizes posterior bleeding refractory to anterior packing and places posterior Foley catheter / epistaxis balloon tamponade',
          'Admits / refers urgently to ENT, covers packed nose with oral antibiotics (toxic shock prevention), and reviews aspirin/BP risk',
        ],
        avoidErrors: [
          'discharge elderly anticoagulated patient with active posterior trickle',
        ],
      },
    ],
    modelAnswer:
      '1. Anterior bleeds arise from Little’s area (Kiesselbach plexus); posterior bleeds arise from Woodruff’s/sphenopalatine vessels in older hypertensive/antiplatelet patients. 2. Sit upright leaning forward (never tilt head back), pinch soft lower nose 15–20 min, gain IV access/FBC/GXM, clear clots, apply topical vasoconstrictor + AgNO3 cautery or anterior nasal pack. 3. If bleeding continues posteriorly down throat, insert posterior Foley/epistaxis balloon tamponade, give prophylactic antibiotics while packed, stabilize BP, and refer urgently to ENT.',
  },

  // 5.15 Ophthalmology
  {
    moduleId: 'ophthalmology',
    diseaseTag: 'Acute Angle-Closure Glaucoma',
    title: 'Ophthalmology Emergency: Acute Painful Red Eye',
    defaultType: 'Referral & Care Plan',
    curriculumRef: '5.15 Ophthalmology (#196c Glaucoma & Red Eye Differential)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'A 61-year-old hypermetropic woman presents in the evening with sudden severe right eye pain, frontal headache, nausea/vomiting, and seeing rainbow haloes around bulbs for 4 hours. Examination: Visual acuity right eye 6/60, ciliary injection, hazy cornea, shallow anterior chamber, fixed mid-dilated right pupil (6 mm), and rock-hard globe on gentle digital palpation.',
    prompt:
      '1. State the diagnosis and list four key clinical signs distinguishing it from acute conjunctivitis or iritis. (6 marks)\n2. Outline immediate pressure-lowering medical therapy to initiate before urgent ophthalmology transfer. (8 marks)\n3. Identify contraindicated eye drops/drugs here and outline SBAR referral priorities. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Distinguishing Signs',
        maxMarks: 6,
        guidance: 'Acute Angle-Closure Glaucoma; hazy cornea, fixed mid-dilated pupil, shallow AC, rock-hard IOP, reduced VA + vomiting/haloes.',
        keyPoints: [
          'Diagnoses Acute Angle-Closure Glaucoma (right eye)',
          'Cites distinguishing signs: fixed mid-dilated pupil, hazy/oedematous cornea, shallow anterior chamber, rock-hard globe, reduced acuity 6/60 + haloes/vomiting',
        ],
        avoidErrors: [
          'diagnose simple bacterial or allergic conjunctivitis',
          'give topical chloramphenicol and send home',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Emergency IOP-Lowering Protocol',
        maxMarks: 8,
        guidance: 'Lie supine, IV/oral acetazolamide 500 mg, topical timolol 0.5% (+/- apraclonidine/latanoprost), topical pilocarpine 2% (once IOP starts falling), IV mannitol if refractory + antiemetic/analgesia.',
        keyPoints: [
          'Gives immediate systemic carbonic anhydrase inhibitor: IV/oral Acetazolamide 500 mg',
          'Instils topical timolol 0.5% (unless asthma/heart block) + pilocarpine 2% (miotic to open angle)',
          'Adds IV mannitol (if refractory), IV antiemetic + analgesia, and lays patient supine',
        ],
        avoidErrors: [
          'wait until morning clinic before lowering IOP',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Contraindicated Drops & Urgent Referral',
        maxMarks: 6,
        guidance: 'STRICTLY avoid mydriatics (tropicamide/atropine/cyclopentolate) and anticholinergics; urgent SBAR transfer to ophthalmology for laser peripheral iridotomy (both eyes).',
        keyPoints: [
          'Strictly avoids pupillary dilators/mydriatics (atropine, tropicamide, cyclopentolate) which worsen angle closure',
          'Refers via urgent SBAR to Ophthalmology for definitive bilateral Laser Peripheral Iridotomy (LPI)',
        ],
        avoidErrors: [
          'instil atropine or tropicamide to examine fundus',
        ],
      },
    ],
    modelAnswer:
      '1. Acute Angle-Closure Glaucoma (fixed mid-dilated pupil, hazy cornea, shallow AC, rock-hard globe, VA 6/60, haloes/vomiting — unlike conjunctivitis or small-pupil iritis). 2. Start IV/oral acetazolamide 500 mg immediately, topical timolol 0.5%, pilocarpine 2%, analgesia/antiemetic, and IV mannitol if refractory while laying supine. 3. Never instil mydriatics (atropine/tropicamide); arrange immediate SBAR ophthalmology transfer for bilateral Laser Peripheral Iridotomy.',
  },

  // 5.16 Mental Health & Radiology
  {
    moduleId: 'mental-health',
    diseaseTag: 'Major Depressive Disorder with Suicidal Ideation',
    title: 'Mental Health Assessment: Postpartum/Adult Depression & Suicide Risk',
    defaultType: 'Longitudinal Case Study',
    curriculumRef: '5.16 Mental Health (#206, #217, #218 Depression & Suicide Prevention)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'A 33-year-old married teacher presents with 6 weeks of persistent low mood, early morning awakening, poor appetite (4 kg weight loss), loss of interest in teaching, and feelings of worthlessness following miscarriage. When gently asked, she admits she has written a farewell letter and thought about taking insecticide stored in the shed.',
    prompt:
      '1. State the diagnosis and conduct a structured Suicide Risk Stratification based on the vignette. (6 marks)\n2. Outline immediate safety, hospitalization/supervision, and family engagement steps (including legal/ethical duty). (8 marks)\n3. Specify evidence-based pharmacological and psychological treatment plus follow-up monitoring. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & High Suicide Risk',
        maxMarks: 6,
        guidance: 'Severe Major Depressive Episode; HIGH imminent suicide risk (written farewell note, specific lethal plan/access to insecticide, biological vegetative symptoms).',
        keyPoints: [
          'Diagnoses Severe Major Depressive Disorder (anhedonia, weight loss, early morning waking, worthlessness >=2 weeks)',
          'Stratifies as HIGH imminent suicide risk (farewell letter + specific lethal method + means access in shed)',
        ],
        avoidErrors: [
          'classify as low risk or simple grief needing no follow-up',
          'avoid asking directly about suicide',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Immediate Safety & Confidentiality Duty',
        maxMarks: 8,
        guidance: 'Do not leave alone; remove lethal means (insecticide); urgent psychiatric admission / 24h family supervision; justifiable confidentiality breach for life safety.',
        keyPoints: [
          'Never leaves patient unattended; arranges immediate safe containment / urgent psychiatric admission or continuous 1-to-1 supervision',
          'Engages trusted spouse/family immediately (ethically overriding confidentiality if needed to save life) and ensures removal of insecticide/lethal means',
        ],
        avoidErrors: [
          'send patient home alone with 1 month of tricyclic antidepressants',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Safe Pharmacotherapy & CBT',
        maxMarks: 6,
        guidance: 'First-line SSRI (sertraline/fluoxetine — avoid toxic-in-overdose TCAs like amitriptyline!), weekly early activation check, CBT / bereavement psychotherapy.',
        keyPoints: [
          'Chooses safe-in-overdose SSRI (e.g., sertraline or fluoxetine) and avoids lethal-in-overdose tricyclic antidepressants (amitriptyline)',
          'Combines with Cognitive Behavioural Therapy (CBT) / grief support and close weekly monitoring during initial SSRI weeks',
        ],
        avoidErrors: [
          'prescribe large supply of amitriptyline to suicidal patient',
        ],
      },
    ],
    modelAnswer:
      '1. Severe Major Depressive Disorder with HIGH acute suicide risk (farewell letter + specific access to lethal insecticide). 2. Keep patient under continuous supervision, arrange urgent psychiatric inpatient stabilization, involve trusted family (ethical duty to protect life) to remove all insecticides/lethal means immediately. 3. Initiate safe SSRI (sertraline/fluoxetine — NEVER a large supply of overdose-lethal TCAs like amitriptyline) plus CBT/grief psychotherapy with close follow-up.',
  },

  // 5.17 Dentistry
  {
    moduleId: 'dentistry',
    diseaseTag: 'Ludwig’s Angina & Odontogenic Sepsis',
    title: 'Oral & Dental Emergency: Floor-of-Mouth Cellulitis (Ludwig’s Angina)',
    defaultType: 'Referral & Care Plan',
    curriculumRef: '5.17 Dentistry (#223b Dental Abscess & Ludwig’s Angina)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'A 38-year-old man with an untreated carious lower left third molar presents with 3 days of worsening jaw pain, fever 38.9°C, trismus, drooling, a hot "potato" voice, and brawny bilateral board-like swelling under the chin elevating his tongue.',
    prompt:
      '1. State the exact diagnosis and anatomical origin/pathways involved. (5 marks)\n2. Identify the immediate life-threatening hazard and detail urgent ABC / airway & IV antimicrobial stabilization. (9 marks)\n3. Outline definitive surgical/dental drainage and preventive oral-health education. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Anatomical Spaces',
        maxMarks: 5,
        guidance: 'Ludwig’s Angina — rapidly spreading bilateral cellulitis of submandibular, sublingual, and submental spaces from lower molar.',
        keyPoints: [
          'Diagnoses Ludwig’s Angina (odontogenic bilateral cellulitis)',
          'Names bilateral submandibular, sublingual, and submental fascial spaces from mandibular molar infection',
        ],
        avoidErrors: [
          'simple localized gum boil',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Airway Hazard & IV Antibiotics',
        maxMarks: 9,
        guidance: 'Airway asphyxiation from posterior tongue elevation; sit upright, call senior anaesthesia/ENT early (awake fibreoptic intubation / tracheostomy readiness), IV broad-spectrum antibiotics covering anaerobes + streptococci (penicillin/ceftriaxone + metronidazole or co-amoxiclav), IV fluids/dexamethasone.',
        keyPoints: [
          'Identifies impending acute airway obstruction as #1 cause of death (tongue elevation, drooling, trismus, hot-potato voice)',
          'Keeps upright, calls anaesthesia/ENT urgently for secured airway (awake fibreoptic intubation or surgical tracheostomy readiness — avoid blind oral RSI)',
          'Starts immediate IV broad-spectrum aerobic + anaerobic antibiotics (e.g., IV ceftriaxone/penicillin + metronidazole or IV co-amoxiclav) and IV fluids',
        ],
        avoidErrors: [
          'send home on oral amoxicillin and paracetamol',
          'lay patient flat in supine position',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Surgical Decompression & Prevention',
        maxMarks: 6,
        guidance: 'Urgent OMFS/ENT surgical decompression + extraction of offending carious molar; preventive dental hygiene/early caries care.',
        keyPoints: [
          'Urgent surgical decompression/drainage (even before fluctuance) + removal of offending carious molar once airway safe',
          'Counsels preventive oral hygiene (twice-daily fluoride brushing, low-sugar diet, early dental check-ups)',
        ],
        avoidErrors: [
          'wait for fluctuant pus before referring',
        ],
      },
    ],
    modelAnswer:
      '1. Ludwig’s Angina (bilateral cellulitis of submandibular, sublingual, and submental spaces from infected lower molar). 2. Primary threat is rapid airway obstruction; sit upright, alert ENT/anaesthesia immediately for awake fibreoptic intubation or tracheostomy readiness, start IV ceftriaxone + metronidazole (or IV co-amoxiclav) + fluids. 3. Refer urgently for surgical decompression/extraction and educate on early caries care and fluoride hygiene.',
  },

  // 5.18 Laboratory Medicine
  {
    moduleId: 'lab-medicine',
    diseaseTag: 'Acute Haemolytic Transfusion Reaction & Iron-Deficiency Workup',
    title: 'Laboratory & Transfusion MEQ: Acute Transfusion Reaction',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.18 Laboratory Medicine (#227 Blood Transfusion Complications)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'Ten minutes after starting a unit of packed red cells on a 40-year-old woman with postpartum anaemia, she develops rigors, loin/back pain, chest tightness, temp 39.2°C, BP 80/46 mmHg, HR 132/min, and dark red urine in her catheter bag.',
    prompt:
      '1. State the most likely emergency diagnosis and its immunological mechanism. (5 marks)\n2. Detail your immediate bedside steps, resuscitation, and laboratory/blood-bank investigation checklist. (10 marks)\n3. Outline preventive transfusion-safety checks that avert this error. (5 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Acute Haemolytic Transfusion Reaction',
        maxMarks: 5,
        guidance: 'ABO-incompatible Acute Haemolytic Transfusion Reaction; IgM-mediated intravascular complement haemolysis causing shock, haemoglobinuria, and DIC/AKI risk.',
        keyPoints: [
          'Diagnoses Acute Haemolytic Transfusion Reaction (likely ABO incompatibility)',
          'Explains IgM/complement-mediated intravascular haemolysis causing haemoglobinuria, shock, AKI, and DIC risk',
        ],
        avoidErrors: [
          'simple mild febrile non-haemolytic reaction — slow infusion and continue',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Stop Transfusion, Resuscitate & Lab Audit',
        maxMarks: 10,
        guidance: 'STOP transfusion immediately & disconnect giving set (keep IV line open with new saline tubing); aggressive IV 0.9% NaCl to protect renal perfusion (urine output >=1 mL/kg/hr); return blood bag + tubing + fresh patient blood/urine to Blood Bank (repeat GXM, DAT, FBC, coagulation/DIC, U&E).',
        keyPoints: [
          'STOPS blood transfusion immediately and keeps IV vein open with fresh 0.9% normal saline line (never flush blood left in old tubing)',
          'Resuscitates shock aggressively with IV 0.9% NaCl to maintain urine output (>=1 mL/kg/hr) and prevent acute kidney injury',
          'Performs clerical re-check at bedside and sends remaining blood bag + tubing + fresh patient blood & urine to Blood Bank for DAT, repeat crossmatch, FBC, U&E, and coagulation/DIC screen',
        ],
        avoidErrors: [
          'slow transfusion rate and give paracetamol/chlorphenamine while continuing blood',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Preventive Haemovigilance Checks',
        maxMarks: 5,
        guidance: 'Two-person bedside verification of patient ID wristband vs blood bag tag/group/unit number, baseline & 15-min vitals.',
        keyPoints: [
          'Two-person independent bedside verification of patient full name/ID wristband against blood bag label and crossmatch form',
          'Baseline observations before start + mandatory 15-minute observation and avoiding unlabelled samples',
        ],
        avoidErrors: [
          'label sample tubes at nursing desk away from bedside',
        ],
      },
    ],
    modelAnswer:
      '1. ABO-incompatible Acute Haemolytic Transfusion Reaction (IgM complement-mediated intravascular haemolysis -> haemoglobinuria, shock, AKI/DIC). 2. STOP transfusion immediately, disconnect blood/tubing (never flush tubing), infuse rapid IV 0.9% normal saline via new line to maintain urine output >=1 mL/kg/hr, re-check patient/bag IDs, and send bag + fresh blood/urine to Blood Bank (DAT, repeat GXM, FBC, U&E, clotting/DIC). 3. Enforce strict two-person bedside ID check and 15-min vitals monitoring.',
  },

  // 5.19 Microbiology, Pathology & HMIS
  {
    moduleId: 'microbiology',
    diseaseTag: 'ESBL Urosepsis & Maternal Death Audit / HMIS',
    title: 'Microbiology & HMIS MEQ: Antimicrobial Stewardship & Death Certification',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.19 Microbiology, Pathology & HMIS (#236, #239, #240)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'A 71-year-old man with an indwelling Foley catheter develops rigors, BP 86/52 mmHg, HR 124/min, temp 39.4°C, after receiving three courses of oral ciprofloxacin over 2 months. Preliminary blood/urine Gram stain shows Gram-negative rods; prior urine culture grew ESBL-producing E. coli.',
    prompt:
      '1. Explain why empiric ciprofloxacin/ceftriaxone will fail here and choose the appropriate empiric IV antibiotic + source control. (7 marks)\n2. Outline blood/urine specimen collection timing and five antimicrobial stewardship rules for your district hospital. (7 marks)\n3. If sepsis led to death despite care, state how the Medical Certificate of Cause of Death (Part I a, b, c & Part II) is properly completed for HMIS. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: ESBL Stewardship & Source Control',
        maxMarks: 7,
        guidance: 'ESBL hydrolyses penicillins/3rd-gen cephalosporins (ceftriaxone) + recent fluoroquinolone resistance; start IV carbapenem (meropenem/ertapenem) + sepsis fluid resuscitation + change/remove indwelling catheter.',
        keyPoints: [
          'Explains ESBL enzymes inactivate cephalosporins (ceftriaxone) and prior ciprofloxacin exposure drives resistance',
          'Prescribes IV carbapenem (e.g., meropenem) + sepsis resuscitation (IV crystalloids) and removes/replaces infected Foley catheter (source control)',
        ],
        avoidErrors: [
          'continue oral ciprofloxacin or IV ceftriaxone',
          'leave old infected catheter in place',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Cultures & Stewardship Rules',
        maxMarks: 7,
        guidance: 'Take >=2 blood culture sets + fresh catheter urine BEFORE antibiotics (without delaying sepsis treatment); de-escalate on sensitivity, stop IV when stable, shortest effective duration, avoid unnecessary catheters.',
        keyPoints: [
          'Obtains paired blood cultures + clean fresh urine sample BEFORE first antibiotic dose (without delaying septic shock resuscitation)',
          'Applies stewardship: narrow/de-escalate based on sensitivities, review at 48–72h, use shortest effective course, and remove catheters promptly',
        ],
        avoidErrors: [
          'keep broad carbapenem unchanged even if sensitive to narrow oral option',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Death Certificate & HMIS Accuracy',
        maxMarks: 6,
        guidance: 'Part Ia: Septic shock (immediate), Part Ib: Catheter-associated ESBL urosepsis / pyelonephritis (antecedent/underlying), Part II: Benign prostatic hyperplasia / diabetes; NEVER write "cardiac arrest" as cause of death.',
        keyPoints: [
          'Structures Part I causally (Ia: Septic shock, Ib: ESBL E. coli urinary tract infection / pyelonephritis) and Part II (contributory comorbidities e.g. BPH)',
          'Avoids non-specific modes of dying like "cardiac arrest" or "cardiorespiratory failure" and submits to HMIS/DHMT',
        ],
        avoidErrors: [
          'write cardiac arrest or respiratory failure as Part Ia final cause',
        ],
      },
    ],
    modelAnswer:
      '1. ESBL-producing E. coli resists ceftriaxone/penicillins and recent ciprofloxacin selects fluoroquinolone resistance; resuscitate septic shock with IV crystalloids, start empiric IV meropenem, and remove/replace the colonised Foley catheter. 2. Take paired blood cultures + fresh urine before antibiotics, then de-escalate at 48–72h per culture sensitivities, shorten duration, and prevent unnecessary catheterisation. 3. Death Certificate: Part Ia Septic shock, Part Ib ESBL E. coli urosepsis, Part II contributing comorbidities (e.g., BPH); never write "cardiac arrest" as cause of death.',
  },
  // Additional disease variants for high-traffic modules
  {
    moduleId: 'fm-2',
    diseaseTag: 'Advanced Hepatocellular Carcinoma & SPIKES',
    title: 'Palliative Communication: Breaking Bad News & Family Collusion',
    defaultType: 'Referral & Care Plan',
    curriculumRef: '5.2 Principles of Family Medicine II (#11, #14, #17)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'Mr. Kofi Mensah, a 54-year-old cocoa farmer with chronic Hepatitis B, has ultrasound and AFP (>1,200 ng/mL) confirming multifocal unresectable hepatocellular carcinoma with tense ascites and severe RUQ pain. Before you enter the ward, his eldest son pulls you aside in the corridor and begs: "Doctor, please do not tell my father he has cancer—it will kill him faster."',
    prompt:
      '1. Explain how to address the son’s request for collusion ethically and legally while respecting family culture. (6 marks)\n2. Outline how you will apply the SPIKES protocol step-by-step with Mr. Mensah. (8 marks)\n3. Design a practical palliative symptom-control plan (pain, ascites, constipation prophylaxis, bereavement prep). (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Navigating Family Collusion Ethically',
        maxMarks: 6,
        guidance: 'Validates son’s love/fear, explores reasons behind secrecy, upholds patient autonomy & right to know if he wishes without lying.',
        keyPoints: [
          'Acknowledges the son’s protective love empathetically without scolding or making false promises to lie',
          'Explains that the adult patient has primary autonomy and asks Mr. Mensah privately how much information he wants',
        ],
        avoidErrors: [
          'promise the son to tell the father it is only simple ulcer',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: SPIKES Protocol Execution',
        maxMarks: 8,
        guidance: 'Setting, Perception, Invitation, Knowledge (warning shot, jargon-free), Empathy/Emotion, Strategy & Summary.',
        keyPoints: [
          'Setting & Perception: arranges private unhurried seating and checks what Mr. Mensah already understands',
          'Invitation & Knowledge: asks how much he wants to know, delivers warning shot + clear non-jargon diagnosis',
          'Empathy & Strategy: validates emotional response silently/warmly and agrees on a supportive next-step plan',
        ],
        avoidErrors: [
          'bluntly tell patient he has 2 weeks to live in an open busy corridor',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Palliative Symptom Control Plan',
        maxMarks: 6,
        guidance: 'WHO analgesic ladder (oral morphine titrated carefully for hepatic impairment + prophylactic laxative lactulose), therapeutic paracentesis + spironolactone, spiritual/family support.',
        keyPoints: [
          'Treats severe pain on WHO analgesic ladder (cautious low-dose opioid/morphine with wider dosing interval in liver disease + stimulant/osmotic laxative)',
          'Relieves tense ascites with therapeutic paracentesis (+/- albumin/diuretic) and links family to home palliative/spiritual care',
        ],
        avoidErrors: [
          'prescribe high-dose NSAIDs (diclofenac/ibuprofen) in cirrhotic ascites',
        ],
      },
    ],
    modelAnswer:
      '1. Validate the son’s concern gently, explain you cannot lie to an adult patient, and ask Mr. Mensah directly what he wants to know. 2. Follow SPIKES: private Setting, gauge Perception, obtain Invitation, deliver Knowledge clearly with a warning shot, respond with Empathy, and establish Strategy/Summary. 3. Manage pain using cautious WHO-ladder oral morphine (longer interval in hepatic dysfunction) plus prophylactic lactulose (avoid NSAIDs!), drain tense ascites via paracentesis, and involve palliative/spiritual support.',
  },
  {
    moduleId: 'general-surgery',
    diseaseTag: 'Perforated Peptic Ulcer & Generalized Peritonitis',
    title: 'Surgical MEQ: Perforated Peptic Ulcer & Pneumoperitoneum',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.6 General Surgery (#112, #119 Acute Abdomen)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'A 49-year-old mason taking daily diclofenac for chronic back pain experiences sudden-onset agonizing generalized abdominal pain 5 hours ago. He lies completely still on the trolley with board-like abdominal rigidity, absent bowel sounds, BP 90/58 mmHg, HR 122/min, temp 38.1°C, and air under the right hemidiaphragm on erect chest radiograph.',
    prompt:
      '1. State the definitive diagnosis, likely precipitating cause, and the pathognomonic X-ray sign. (4 marks)\n2. Outline urgent preoperative resuscitation and empirical antimicrobial therapy. (8 marks)\n3. Describe definitive surgical repair, Helicobacter pylori / NSAID prevention, and SBAR referral. (8 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Pneumoperitoneum',
        maxMarks: 4,
        guidance: 'Perforated peptic ulcer (generalized peritonitis) precipitated by chronic NSAID (diclofenac); erect CXR shows free air under the diaphragm (pneumoperitoneum).',
        keyPoints: [
          'Diagnoses Perforated Peptic Ulcer with generalized chemical/bacterial peritonitis',
          'Links to chronic NSAID (diclofenac) use and identifies free subdiaphragmatic air (pneumoperitoneum) on erect CXR',
        ],
        avoidErrors: [
          'diagnose uncomplicated gastritis and discharge on oral antacids',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Preoperative Resuscitation & IV Bundle',
        maxMarks: 8,
        guidance: 'NBM, NG decompression, 2 wide-bore IV lines + warmed Ringer’s lactate, Foley catheter urine output, IV PPI (omeprazole/pantoprazole), IV broad-spectrum antibiotics (ceftriaxone + metronidazole), IV analgesia, bloods/GXM.',
        keyPoints: [
          'Places NBM, passes NG tube for gastric decompression, and inserts Foley catheter for hourly urine output',
          'Resuscitates shock aggressively with warmed IV crystalloids (Ringer’s lactate) + IV analgesia + bloods/crossmatch',
          'Starts IV PPI (omeprazole/pantoprazole) and broad-spectrum IV antibiotics (e.g., ceftriaxone + metronidazole)',
        ],
        avoidErrors: [
          'give oral fluids or oral PPI tablets',
          'give IM/IV diclofenac for pain',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Operative Repair & Secondary Prevention',
        maxMarks: 8,
        guidance: 'Emergency laparotomy/laparoscopy (Graham omental patch repair + thorough peritoneal lavage); stop diclofenac permanently, test/eradicate H. pylori, maintain PPI, urgent SBAR handoff.',
        keyPoints: [
          'Refers via urgent SBAR for emergency laparotomy/laparoscopy: Graham omental patch closure + copious peritoneal lavage',
          'Stops NSAIDs permanently, prescribes H. pylori eradication / healing PPI course, and arranges follow-up gastroscopy if gastric ulcer',
        ],
        avoidErrors: [
          'schedule elective outpatient endoscopy before stabilizing or treating perforation',
        ],
      },
    ],
    modelAnswer:
      '1. Perforated peptic ulcer causing generalized peritonitis from chronic diclofenac use; erect CXR shows pneumoperitoneum (free air under the right hemidiaphragm). 2. Keep NBM, pass NG tube + Foley catheter, resuscitate with warmed IV Ringer’s lactate, give IV analgesia (avoid NSAIDs!), IV PPI, and IV ceftriaxone + metronidazole while grouping/crossmatching blood. 3. Urgent SBAR surgical referral for emergency Graham omental patch + peritoneal washout; stop NSAIDs permanently and eradicate H. pylori.',
  },
  {
    moduleId: 'emergency-trauma',
    diseaseTag: 'Tension Pneumothorax',
    title: 'Trauma Resuscitation MEQ: Tension Pneumothorax & Chest Drain',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.9 Traumatology / Emergency Medicine (#157, #161)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'A 29-year-old passenger from a road traffic crash arrives acutely breathless with severe right chest pain. Vital signs: BP 74/46 mmHg, HR 140/min, RR 36/min, SpO2 84%. Examination shows distended neck veins, trachea deviated to the left, absent breath sounds and hyper-resonance over the right hemithorax.',
    prompt:
      '1. State the life-threatening diagnosis and explain why you MUST NOT wait for a chest X-ray. (5 marks)\n2. Detail exact emergency needle/finger decompression landmarks and subsequent definitive chest tube insertion. (10 marks)\n3. List two chest-drain safety checks and ATLS trauma follow-up priorities. (5 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Clinical Diagnosis & Obstructive Shock',
        maxMarks: 5,
        guidance: 'Right-sided Tension Pneumothorax causing obstructive shock (hypotension, JVD, contralateral tracheal shift, absent breath sounds, hyper-resonance); purely clinical diagnosis—CXR delay is fatal.',
        keyPoints: [
          'Diagnoses Right Tension Pneumothorax causing obstructive shock',
          'States diagnosis is clinical and waiting for a chest X-ray is contraindicated because it causes fatal cardiac arrest',
        ],
        avoidErrors: [
          'order portable chest X-ray before decompressing chest',
          'diagnose massive haemothorax despite hyper-resonance',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Immediate Decompression & Chest Tube',
        maxMarks: 10,
        guidance: 'High-flow 100% O2 + immediate needle decompression (14G cannula at 4th/5th ICS anterior/mid-axillary line in adults or 2nd ICS MCL) or finger thoracostomy, followed immediately by right intercostal tube thoracostomy (5th ICS safe triangle, above rib) connected to underwater seal.',
        keyPoints: [
          'Gives 100% high-flow O2 and performs immediate needle decompression (14G cannula at 4th/5th ICS anterior-to-mid-axillary line or 2nd ICS MCL) / finger thoracostomy',
          'Follows immediately with definitive right intercostal chest drain in the Triangle of Safety (4th–5th ICS anterior/mid-axillary line, just ABOVE the lower rib)',
          'Connects chest tube to sterile underwater seal drainage system and confirms bubbling/swinging',
        ],
        avoidErrors: [
          'insert drain along inferior border of rib (neurovascular bundle injury)',
          'clamp a bubbling chest drain',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Chest Drain Safety & Trauma Secondary Survey',
        maxMarks: 5,
        guidance: 'Verify underwater seal bubbling/swinging & keep bottle below chest (never clamp bubbling drain); confirm lung re-expansion on post-procedure CXR; complete C-spine/ABCDE secondary survey + analgesia.',
        keyPoints: [
          'Keeps underwater-seal bottle below chest level, never clamps a bubbling drain, and checks post-insertion CXR for re-expansion',
          'Completes full ATLS ABCDE/C-spine trauma survey, IV analgesia, and serial vitals monitoring',
        ],
        avoidErrors: [
          'raise drainage bottle above chest height',
        ],
      },
    ],
    modelAnswer:
      '1. Right-sided Tension Pneumothorax (hyper-resonance, absent breath sounds, JVD, hypotension, tracheal shift left). It is a strictly clinical diagnosis—never delay for CXR. 2. Apply 100% O2 and perform immediate needle decompression (14G cannula 4th/5th ICS anterior/mid-axillary or 2nd ICS MCL) or finger thoracostomy, then insert definitive chest tube in the 5th ICS Triangle of Safety just above the rib, connected to an underwater seal drain. 3. Keep bottle below chest, never clamp bubbling tube, confirm re-expansion on CXR, and complete ATLS trauma survey.',
  },
  {
    moduleId: 'community-health',
    diseaseTag: 'Cholera Outbreak & WASH Response',
    title: 'Community Outbreak MEQ: Acute Rice-Water Diarrhoea Cluster',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.10 Community Health (#165, #171 Epidemic Control & WASH)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'Over 24 hours, 18 adults and children from a riverside settlement present with sudden profuse painless "rice-water" diarrhoea and vomiting. A 34-year-old man (60 kg) arrives lethargic with sunken eyes, dry mouth, absent radial pulse, BP 70/40 mmHg, and skin pinch returning in >3 seconds.',
    prompt:
      '1. State the probable epidemic diagnosis and classify the 34-year-old man’s dehydration severity (WHO Plan). (4 marks)\n2. Calculate and prescribe exact initial IV fluid resuscitation and indicated antibiotic + zinc adjuncts. (8 marks)\n3. Outline urgent community outbreak control, IDSR reporting, and WASH prevention steps. (8 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Cholera Diagnosis & Plan C Classification',
        maxMarks: 4,
        guidance: 'Suspected Cholera outbreak (Vibrio cholerae); Severe Dehydration (lethargic, absent pulse, skin pinch >3s) requiring WHO Plan C.',
        keyPoints: [
          'Diagnoses Suspected Cholera (acute painless rice-water diarrhoea outbreak)',
          'Classifies 34-year-old as Severe Dehydration requiring WHO Treatment Plan C',
        ],
        avoidErrors: [
          'treat absent radial pulse with Plan A oral fluids only',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Plan C Ringers Lactate & Antimicrobials',
        maxMarks: 8,
        guidance: 'IV Ringer’s Lactate 100 mL/kg (6,000 mL for 60 kg): 30 mL/kg (1,800 mL) rapidly in 30 min, then 70 mL/kg (4,200 mL) over 2.5 hours; transition to ORS once drinking; single-dose doxycycline 300 mg (or azithromycin 1 g) in severe cholera.',
        keyPoints: [
          'Prescribes WHO Plan C IV Ringer’s Lactate 100 mL/kg total (6 L): 30 mL/kg (1,800 mL) in first 30 min, then 70 mL/kg (4,200 mL) over 2.5 hours',
          'Reassesses pulse/perfusion frequently and adds ORS as soon as patient can drink (plus zinc 20 mg/day x10–14d in children)',
          'Prescribes single-dose doxycycline 300 mg (or azithromycin) once vomiting controlled to shorten diarrhoea/shedding in severe cholera',
        ],
        avoidErrors: [
          'use 5% dextrose plain water for cholera resuscitation',
          'withhold rapid IV bolus in absent radial pulse',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: IDSR Notification & WASH Interventions',
        maxMarks: 8,
        guidance: 'Immediate IDSR alert (<24h), stool/rectal swab in Cary-Blair medium, Cholera Treatment Centre (CTC) isolation + disinfection (0.05–2% chlorine), safe chlorinated water, latrine/handwashing, safe burial/OCV consideration.',
        keyPoints: [
          'Reports immediately (<24h) via IDSR to DHMT and sends initial stool/rectal swabs in Cary-Blair transport medium for confirmation',
          'Establishes Cholera Treatment Centre isolation, chlorine disinfection of excreta/vomit, and safe corpse handling',
          'Implements WASH: water chlorination/boiling, safe sanitation/latrines, soap handwashing, and community education',
        ],
        avoidErrors: [
          'delay outbreak notification waiting for 50 cases',
        ],
      },
    ],
    modelAnswer:
      '1. Cholera outbreak; patient has Severe Dehydration (WHO Plan C). 2. Infuse IV Ringer’s Lactate 100 mL/kg (6,000 mL): 30 mL/kg (1,800 mL) within 30 min, then 70 mL/kg (4,200 mL) over 2.5 hours; add ORS when able to drink and single-dose doxycycline 300 mg (or azithromycin). 3. Notify IDSR immediately (<24h), send Cary-Blair rectal swabs, isolate in Cholera Treatment Centre with chlorine disinfection, and deploy safe water chlorination and sanitation (WASH).',
  },
  {
    moduleId: 'child-health',
    diseaseTag: 'Acute Bacterial Meningitis in Infant',
    title: 'Paediatric Emergency MEQ: Infant Acute Bacterial Meningitis',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.11 Child Health (#183, #186 Paediatric Meningitis)',
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario:
      'An 8-month-old boy (weight 8 kg) presents with 2 days of high fever (39.5°C), persistent inconsolable crying, poor feeding, two focal convulsions, a bulging tense anterior fontanelle, and neck stiffness. Capillary glucose is 2.1 mmol/L.',
    prompt:
      '1. State the probable diagnosis, likely causative organisms at 8 months, and why immediate lumbar puncture should be deferred right now. (6 marks)\n2. Prescribe immediate emergency stabilization, empiric IV antimicrobials (with weight-based dosing), and steroid consideration. (8 marks)\n3. List two acute/long-term complications to monitor and preventive immunization measures. (6 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis, Pathogens & LP Contraindication',
        maxMarks: 6,
        guidance: 'Acute bacterial meningitis (S. pneumoniae, N. meningitidis, H. influenzae b); defer LP due to focal seizures + tense bulging fontanelle (raised ICP / herniation risk).',
        keyPoints: [
          'Diagnoses Acute Bacterial Meningitis (naming S. pneumoniae, N. meningitidis, Hib)',
          'Defers immediate lumbar puncture because focal seizures + bulging fontanelle indicate raised ICP / herniation risk (do NOT delay antibiotics)',
        ],
        avoidErrors: [
          'perform immediate lumbar puncture despite raised ICP / focal fits',
          'withhold antibiotics waiting for LP',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Stabilization & Weight-Based IV Therapy',
        maxMarks: 8,
        guidance: 'Correct hypoglycaemia (10% dextrose 2–5 mL/kg IV), abort seizures (IV diazepam/midazolam), IV ceftriaxone 80–100 mg/kg/day (640–800 mg/day) or cefotaxime immediately, dexamethasone before/with first dose if Hib/pneumococcal.',
        keyPoints: [
          'Stabilizes ABCs, corrects hypoglycaemia (2.1 mmol/L with IV 10% dextrose 2–5 mL/kg), and controls seizures',
          'Starts immediate high-dose IV Ceftriaxone (80–100 mg/kg/day = ~640–800 mg/day) + IV Dexamethasone (0.15 mg/kg q6h with/before first dose)',
        ],
        avoidErrors: [
          'give oral antibiotics',
          'give low-dose ceftriaxone 20 mg/kg',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Complications & Immunization Prevention',
        maxMarks: 6,
        guidance: 'Monitor head circumference (subdural effusion/hydrocephalus), SIADH/hyponatraemia, sensorineural hearing loss (audiology before discharge), neurodevelopmental delay; EPI PCV, Pentavalent (Hib), MenA/C vaccines.',
        keyPoints: [
          'Monitors daily head circumference (hydrocephalus/subdural effusion), electrolytes (SIADH), and arranges formal hearing/audiology testing before discharge',
          'Verifies/updates EPI childhood immunizations (PCV, Hib/Pentavalent, Meningococcal vaccines) and chemoprophylaxis if N. meningitidis',
        ],
        avoidErrors: [
          'discharge without hearing screening or neuro follow-up',
        ],
      },
    ],
    modelAnswer:
      '1. Acute Bacterial Meningitis (S. pneumoniae, N. meningitidis, Hib); defer LP immediately due to raised ICP/focal seizures without delaying antibiotics. 2. Stabilize ABC, give 10% dextrose 2–5 mL/kg IV for glucose 2.1 mmol/L, abort seizures, start high-dose IV Ceftriaxone 80–100 mg/kg/day immediately + IV Dexamethasone 0.15 mg/kg before/with first antibiotic dose. 3. Track head circumference, electrolytes/SIADH, screen hearing/audiology pre-discharge, and verify PCV/Hib/Meningococcal vaccinations.',
  },
  {
    moduleId: 'womens-health',
    diseaseTag: 'Ruptured Ectopic Pregnancy',
    title: 'Obstetric/Gynae Emergency: Ruptured Ectopic Pregnancy & Shock',
    defaultType: 'Modified Essay (MEQ)',
    curriculumRef: '5.12 Women’s Health (#190c Early Pregnancy Bleeding)',
    estimatedMinutes: 25,
    maxMarks: 20,
    clinicalScenario:
      'A 26-year-old woman with 7 weeks of amenorrhoea presents after collapsing at home with sudden sharp lower abdominal pain and right shoulder-tip pain. She is pale, clammy, BP 76/44 mmHg, HR 134/min, tender lower abdomen with rebound/guarding, and marked cervical motion tenderness. Urine pregnancy test is positive.',
    prompt:
      '1. State the exact diagnosis and explain the anatomical cause of her right shoulder-tip pain. (4 marks)\n2. Outline immediate resuscitation and bedside confirmation steps (without delaying theatre). (8 marks)\n3. Detail definitive surgical management, Rh-negative prophylaxis, and future fertility/recurrence counselling. (8 marks)',
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Diagnosis & Referred Shoulder Pain',
        maxMarks: 4,
        guidance: 'Ruptured Ectopic Pregnancy with haemorrhagic shock; haemoperitoneum irritating the diaphragm via the phrenic nerve (C3–C5 Kehr sign).',
        keyPoints: [
          'Diagnoses Ruptured Ectopic Pregnancy with hypovolaemic/haemorrhagic shock',
          'Explains shoulder-tip pain (Kehr sign) from blood irritating the diaphragm (C3–C5 phrenic nerve referral)',
        ],
        avoidErrors: [
          'diagnose pelvic inflammatory disease or threatened miscarriage and discharge',
        ],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Resuscitation & Bedside Confirmation',
        maxMarks: 8,
        guidance: '2 wide-bore IV cannulae, rapid warmed crystalloids + urgent blood GXM (crossmatch >=2–4 units), bedside FAST/pelvic ultrasound showing empty uterus + free peritoneal fluid (never wait for formal outpatient beta-hCG/radiology), Foley catheter.',
        keyPoints: [
          'Inserts 2 wide-bore IV lines, takes FBC/GXM (crossmatches blood urgently), and gives rapid warmed crystalloid / blood resuscitation + O2',
          'Confirms empty uterine cavity + free fluid/haemoperitoneum via immediate bedside ultrasound (without delaying emergency surgery)',
        ],
        avoidErrors: [
          'wait 48 hours for serial serum beta-hCG in unstable shock',
          'give methotrexate to haemodynamically unstable ruptured ectopic',
        ],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Emergency Surgery, Anti-D & Counselling',
        maxMarks: 8,
        guidance: 'Urgent laparotomy/laparoscopic salpingectomy (or salpingotomy if contralateral tube damaged), check Rh status & give Anti-D immunoglobulin if Rh-negative, counsel 10–15% recurrence risk & early ultrasound at 5–6w in next pregnancy.',
        keyPoints: [
          'Arranges immediate emergency theatre for laparotomy/laparoscopy (salpingectomy/control of bleeding tubal vessels)',
          'Checks Rhesus blood group and administers Anti-D immunoglobulin if Rh-negative',
          'Counsels empathetically on miscarriage/loss, recurrence risk (~10–15%), STI prevention, and early TVUS scan at 5–6 weeks in future pregnancy',
        ],
        avoidErrors: [
          'forget Rhesus typing / Anti-D prophylaxis',
        ],
      },
    ],
    modelAnswer:
      '1. Ruptured Ectopic Pregnancy with haemorrhagic shock; shoulder-tip pain (Kehr sign) reflects haemoperitoneum irritating the diaphragm (C3–C5 phrenic nerve). 2. Establish 2 large-bore IV lines, crossmatch blood + resuscitate with warmed crystalloids/blood, insert Foley catheter, and perform rapid bedside scan (empty uterus + haemoperitoneum) — NEVER give methotrexate or wait for serial hCG in shock. 3. Immediate emergency salpingectomy/laparotomy, give Anti-D if Rh-negative, and counsel on recurrence risk plus early 5–6w scan in next pregnancy.',
  },
];

/**
 * Helper to generate a clean fallback template for any of the 19 modules not explicitly matched above,
 * or rotate across templates so repeated auto-generation yields varied diseases.
 */
export function getSubjectiveTemplateForModule(
  moduleId: string,
  preferredFormat?: SubjectiveAssignment['type'],
  excludeTitles: string[] = []
): DiseaseSubjectiveTemplate | null {
  const exactPool = DISEASE_SUBJECTIVE_BANK.filter((t) => t.moduleId === moduleId);
  if (exactPool.length === 0) return null;

  const excludedSet = new Set(excludeTitles.map((s) => s.trim().toLowerCase()));
  const freshPool = exactPool.filter((t) => !excludedSet.has(t.title.trim().toLowerCase()));
  const pool = freshPool.length > 0 ? freshPool : exactPool;

  if (preferredFormat) {
    const formatMatch = pool.find((t) => t.defaultType === preferredFormat);
    if (formatMatch) return formatMatch;
  }

  return pool[Math.floor(Math.random() * pool.length)];
}
