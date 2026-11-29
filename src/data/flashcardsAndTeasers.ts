import { BrainTeaser, Flashcard } from '../types';

export const FLASHCARDS: Flashcard[] = [
  // 5.1 Principles I
  {
    id: 'fc-fm1-1',
    moduleId: 'fm-1',
    subtopic: 'Genogram Symbols',
    front: 'In a Family Genogram, how are (1) the index patient, (2) a deceased person, (3) divorce, and (4) household members drawn?',
    back: '1) Index patient: Double-outlined square/circle.\n2) Deceased: X inside the symbol.\n3) Divorce: Horizontal marital line crossed by two diagonal slashes (1 slash = separation).\n4) Household: Dashed boundary line enclosing all residents.',
    clinicalPearl: 'Always span at least 3 generations and record ages and chronic conditions inside/below symbols.',
    curriculumRef: '5.1 #7',
  },
  {
    id: 'fc-fm1-2',
    moduleId: 'fm-1',
    subtopic: 'Family APGAR',
    front: 'What do the 5 letters of Smilkstein’s Family APGAR score stand for?',
    back: 'Adaptation · Partnership · Growth · Affection · Resolve.\nScored 0–10 (7–10 = highly functional; 4–6 = moderately dysfunctional; 0–3 = severely dysfunctional).',
    clinicalPearl: 'Screen Family APGAR when chronic disease control fails despite adequate prescriptions.',
    curriculumRef: '5.1 #2, #8',
  },
  {
    id: 'fc-fm1-3',
    moduleId: 'fm-1',
    subtopic: 'Gateway Role',
    front: 'What are the 4 core pillars of Primary Care (Starfield) fulfilled by the Family Physician as Gateway Doctor?',
    back: 'First-Contact access · Longitudinal Continuity · Comprehensiveness (promotive, preventive, curative, rehabilitative, palliative) · Coordination across specialties.',
    clinicalPearl: 'Referrals are two-way: write clear clinical summaries and track consultant feedback.',
    curriculumRef: '5.1 #3, #10',
  },

  // 5.2 Principles II
  {
    id: 'fc-fm2-1',
    moduleId: 'fm-2',
    subtopic: 'Breaking Bad News',
    front: 'List the 6 steps of the SPIKES communication protocol.',
    back: 'S: Setting up privacy\nP: Assessing patient’s Perception\nI: Obtaining Invitation to share\nK: Giving Knowledge clearly\nE: Addressing Emotions with Empathy\nS: Strategy & Summary.',
    clinicalPearl: 'Never dump a diagnosis before checking Perception and Invitation.',
    curriculumRef: '5.2 #14',
  },
  {
    id: 'fc-fm2-2',
    moduleId: 'fm-2',
    subtopic: 'WHO Pain Ladder',
    front: 'What are the 3 steps of the WHO Analgesic Ladder for cancer/palliative pain, and what must accompany Step 2 & 3?',
    back: 'Step 1: Non-opioid (paracetamol/NSAID) ± adjuvant.\nStep 2: Weak opioid (tramadol/codeine) + non-opioid.\nStep 3: Strong opioid (oral morphine) + non-opioid.\nAlways co-prescribe a prophylactic laxative with opioids!',
    clinicalPearl: 'Patients never develop tolerance to opioid-induced constipation.',
    curriculumRef: '5.2 #16',
  },
  {
    id: 'fc-fm2-3',
    moduleId: 'fm-2',
    subtopic: 'Spiritual History',
    front: 'What does the FICA mnemonic stand for when taking a spiritual history?',
    back: 'F: Faith / Belief\nI: Importance & Influence in life/health\nC: Community (spiritual support)\nA: Address in care plan.',
    clinicalPearl: 'Unaddressed spiritual distress amplifies physical pain and depression in chronic/terminal care.',
    curriculumRef: '5.2 #13',
  },

  // 5.3 Adult Medicine
  {
    id: 'fc-am-1',
    moduleId: 'adult-med',
    subtopic: 'Acute Pulmonary Oedema',
    front: 'What is the immediate LMNOP emergency bundle for acute cardiogenic pulmonary oedema?',
    back: 'L: Loop diuretic (IV furosemide)\nM: Morphine (cautious small dose if severe distress)\nN: Nitrates (GTN sublingual/IV)\nO: Oxygen (or CPAP/NIV)\nP: Position upright with legs dependent.',
    clinicalPearl: 'Avoid beta-blockers and IV fluid boluses in acute pulmonary oedema.',
    curriculumRef: '5.3 #29',
  },
  {
    id: 'fc-am-2',
    moduleId: 'adult-med',
    subtopic: 'DKA Potassium Rule',
    front: 'What are the exact serum potassium thresholds guiding insulin and KCl replacement in DKA?',
    back: '• K+ < 3.3 mmol/L: HOLD insulin, give IV KCl + fluids until K+ >= 3.3.\n• K+ 3.3–5.2 mmol/L: Start insulin AND add 20–40 mmol KCl per litre of IV fluid.\n• K+ > 5.2 mmol/L: Start insulin without KCl and recheck K+ every 2 hours.',
    clinicalPearl: 'Total body potassium is depleted in DKA even when initial serum K+ appears normal or high.',
    curriculumRef: '5.3 #65',
  },
  {
    id: 'fc-am-3',
    moduleId: 'adult-med',
    subtopic: 'TB Regimen',
    front: 'What is the standard 6-month regimen for drug-susceptible pulmonary TB and key side effects of each drug?',
    back: '2HRZE / 4HR:\n• H (Isoniazid): Peripheral neuropathy (prevent with B6), hepatitis\n• R (Rifampicin): Orange body fluids, CYP450 inducer, hepatitis\n• Z (Pyrazinamide): Hyperuricaemia/gout, hepatitis\n• E (Ethambutol): Optic neuritis (red-green colour blindness).',
    clinicalPearl: 'Check visual acuity and colour vision before starting Ethambutol.',
    curriculumRef: '5.3 #25',
  },

  // 5.4 Geriatrics
  {
    id: 'fc-ger-1',
    moduleId: 'geriatrics',
    subtopic: 'Delirium vs Dementia',
    front: 'Give 4 clinical features that distinguish Acute Delirium from Alzheimer’s Dementia.',
    back: 'Delirium: (1) Acute onset (hours–days), (2) Fluctuating course (worse at night), (3) Impaired attention/alertness, (4) Reversible medical trigger (UTI, drugs, hypoxia).\nDementia has insidious onset and intact alertness early on.',
    clinicalPearl: 'Always rule out infection, urinary retention, faecal impaction, and new drugs in elderly confusion.',
    curriculumRef: '5.4 #88',
  },
  {
    id: 'fc-ger-2',
    moduleId: 'geriatrics',
    subtopic: 'Geriatric Giants',
    front: 'What are the classic "Geriatric Giants" (5 Is / Modern Giants) screened in Comprehensive Geriatric Assessment?',
    back: 'Immobility · Instability (Falls) · Incontinence · Intellectual impairment (Delirium/Dementia) · Iatrogenesis (Polypharmacy) + Sarcopenia/Frailty.',
    clinicalPearl: 'A TUG (Timed Up and Go) > 12 seconds predicts high fall risk.',
    curriculumRef: '5.4 #85, #98',
  },

  // 5.5 Urology
  {
    id: 'fc-uro-1',
    moduleId: 'urology',
    subtopic: 'Acute Retention',
    front: 'When urethral catheterization fails or blood is at the meatus after trauma, what is the immediate safe alternative?',
    back: 'Sterile Suprapubic Catheterization / Cystotomy (after confirming a distended palpable/ultrasound-confirmed bladder). Never force metal sounds blindly.',
    clinicalPearl: 'Watch for post-obstructive diuresis (>200 mL/hr for >2 hours) after relieving chronic retention.',
    curriculumRef: '5.5 #101, #109',
  },
  {
    id: 'fc-uro-2',
    moduleId: 'urology',
    subtopic: 'BPH vs Prostate Cancer',
    front: 'Compare DRE findings in Benign Prostatic Hyperplasia (BPH) versus Prostate Carcinoma.',
    back: 'BPH: Smooth, firm/rubbery, symmetrical enlargement, preserved median sulcus, mobile mucosa.\nCarcinoma: Hard/stony, asymmetrical nodules, obliterated median sulcus, fixed mucosa.',
    clinicalPearl: 'Finasteride lowers serum PSA by ~50% after 6 months—double the measured PSA when interpreting.',
    curriculumRef: '5.5 #104-106',
  },

  // 5.6 General Surgery
  {
    id: 'fc-surg-1',
    moduleId: 'general-surgery',
    subtopic: 'Testicular Torsion',
    front: 'State the classic physical signs of Spermatic Cord Torsion vs Acute Epididymo-orchitis.',
    back: 'Torsion: Sudden onset in adolescent, high-riding transverse testis, ABSENT cremasteric reflex, negative Prehn’s sign (elevation does NOT relieve pain). Emergency detorsion <6 hrs!\nEpididymitis: Gradual fever/dysuria, preserved cremasteric reflex.',
    clinicalPearl: 'Do not wait for Doppler ultrasound if clinical suspicion of torsion is high.',
    curriculumRef: '5.6 #117',
  },
  {
    id: 'fc-surg-2',
    moduleId: 'general-surgery',
    subtopic: 'Hernias',
    front: 'How do you differentiate an Inguinal Hernia from a Femoral Hernia anatomically?',
    back: 'Inguinal hernia emerges ABOVE and MEDIAL to the pubic tubercle.\nFemoral hernia emerges BELOW and LATERAL to the pubic tubercle (high strangulation risk—repair promptly).',
    clinicalPearl: 'Never attempt forceful reduction (taxis) on a red, hot, tender, or toxic strangulated hernia.',
    curriculumRef: '5.6 #116, #118',
  },

  // 5.7 Neurosurgery
  {
    id: 'fc-ns-1',
    moduleId: 'neurosurgery',
    subtopic: 'Epidural vs Subdural',
    front: 'Compare Epidural Haematoma vs Subdural Haematoma on vessel, CT shape, and sutures.',
    back: 'Epidural: Middle meningeal artery; biconvex (lens-shaped); stops at suture lines; lucid interval.\nSubdural: Bridging cortical veins; crescent-shaped; crosses suture lines; elderly/alcoholics.',
    clinicalPearl: 'Ipsilateral fixed dilated pupil after head trauma indicates uncal herniation compressing CN III.',
    curriculumRef: '5.7 #150',
  },
  {
    id: 'fc-ns-2',
    moduleId: 'neurosurgery',
    subtopic: 'Cauda Equina Red Flags',
    front: 'List the 4 cardinal red flags of Cauda Equina Syndrome.',
    back: '1) Saddle/perineal anaesthesia (S2–S4)\n2) New urinary retention or overflow incontinence\n3) Faecal incontinence / lax anal sphincter tone\n4) Bilateral progressive lower-limb motor weakness/sciatica.',
    clinicalPearl: 'Requires emergency MRI and surgical decompression within 24–48 hours.',
    curriculumRef: '5.7 #149, #151',
  },

  // 5.8 Anaesthesia
  {
    id: 'fc-anes-1',
    moduleId: 'anaesthesia',
    subtopic: 'Lidocaine Max Dose & LAST',
    front: 'What are the maximum safe doses of plain lidocaine vs lidocaine with adrenaline, and the antidote for systemic toxicity (LAST)?',
    back: 'Plain lidocaine: 3 mg/kg (max ~200 mg).\nWith adrenaline: 7 mg/kg (max ~500 mg).\nAntidote for severe LAST (seizures/cardiac arrest): 20% IV Lipid Emulsion (Intralipid).',
    clinicalPearl: 'Early LAST signs: metallic taste, circumoral numbness, tinnitus.',
    curriculumRef: '5.8 #155b',
  },
  {
    id: 'fc-anes-2',
    moduleId: 'anaesthesia',
    subtopic: 'Spinal Hypotension',
    front: 'How do you immediately treat maternal hypotension following spinal anaesthesia for Caesarean section?',
    back: '1) Left lateral uterine tilt (relieve aortocaval compression)\n2) Rapid IV crystalloid bolus\n3) IV vasopressor (ephedrine if bradycardic, phenylephrine if tachycardic).',
    clinicalPearl: 'Always pre-check resuscitation airway and suction equipment before siting a spinal.',
    curriculumRef: '5.8 #155c',
  },

  // 5.9 Emergency & Trauma
  {
    id: 'fc-em-1',
    moduleId: 'emergency-trauma',
    subtopic: 'Anaphylaxis Dose',
    front: 'What is the exact dose and route of Adrenaline in acute anaphylaxis across age groups?',
    back: 'IM into mid-anterolateral thigh (1:1,000 solution):\n• Adults & >12 yrs: 0.5 mg (0.5 mL)\n• 6–12 yrs: 0.3 mg (0.3 mL)\n• <6 yrs: 0.15 mg (0.15 mL)\nRepeat every 5 minutes if symptoms persist.',
    clinicalPearl: 'Never delay IM adrenaline to give antihistamines or hydrocortisone first.',
    curriculumRef: '5.9 #157c',
  },
  {
    id: 'fc-em-2',
    moduleId: 'emergency-trauma',
    subtopic: 'Tension Pneumothorax',
    front: 'What are the 5 clinical signs of Tension Pneumothorax and immediate action?',
    back: 'Shock + Distended neck veins + Contralateral tracheal deviation + Absent ipsilateral breath sounds + Hyperresonance.\nAction: Immediate needle/finger decompression (do NOT wait for CXR) -> chest tube.',
    clinicalPearl: 'In cardiac tamponade, breath sounds are equal and percussion is normal (Beck’s triad: hypotension, JVD, muffled heart sounds).',
    curriculumRef: '5.9 #157c',
  },

  // 5.10 Community Health
  {
    id: 'fc-ch-1',
    moduleId: 'community-health',
    subtopic: 'Sensitivity vs Specificity',
    front: 'Define Sensitivity, Specificity, PPV, and NPV in diagnostic test evaluation.',
    back: '• Sensitivity = TP / (TP + FN) -> SnNOut (rules OUT when negative)\n• Specificity = TN / (TN + FP) -> SpPIn (rules IN when positive)\n• PPV = TP / (TP + FP) (increases with prevalence)\n• NPV = TN / (TN + FN).',
    clinicalPearl: 'Sensitivity and specificity are intrinsic test properties; PPV and NPV depend on disease prevalence.',
    curriculumRef: '5.10 #167',
  },
  {
    id: 'fc-ch-2',
    moduleId: 'community-health',
    subtopic: 'EPI Schedule',
    front: 'Summarize the core infant EPI immunization ages from birth to 18 months.',
    back: '• Birth: BCG, OPV-0, Hep B\n• 6, 10, 14 wks: Pentavalent (DPT-HepB-Hib), OPV, PCV, Rotavirus (+ IPV at 14 wks)\n• 9 months: Measles-Rubella 1, Yellow Fever\n• 18 months: Measles-Rubella 2, MenA.',
    clinicalPearl: 'Never re-freeze reconstituted measles or yellow fever vaccine; discard after 6 hours.',
    curriculumRef: '5.10 #164',
  },

  // 5.11 Child Health
  {
    id: 'fc-ped-1',
    moduleId: 'child-health',
    subtopic: 'WHO Plan B vs Plan C',
    front: 'Compare fluid volumes for WHO Plan B (Some Dehydration) vs Plan C (Severe Dehydration) in children.',
    back: '• Plan B: 75 mL/kg low-osmolarity ORS orally over 4 hours + Zinc (20 mg/day × 10–14d).\n• Plan C: IV Ringer’s lactate 100 mL/kg total:\n  - Age <12 mo: 30 mL/kg in 1 hr, then 70 mL/kg in 5 hrs.\n  - Age >=12 mo: 30 mL/kg in 30 min, then 70 mL/kg in 2.5 hrs.',
    clinicalPearl: 'Switch to ReSoMal (never standard ORS/Plan C boluses unless cholera) in Severe Acute Malnutrition.',
    curriculumRef: '5.11 #177',
  },
  {
    id: 'fc-ped-2',
    moduleId: 'child-health',
    subtopic: 'Severe Malaria',
    front: 'What is the weight-based dose and schedule of IV Artesunate for Severe Malaria?',
    back: '• Children <20 kg: 3.0 mg/kg IV/IM\n• Patients >=20 kg: 2.4 mg/kg IV/IM\nGiven at 0, 12, and 24 hours, then once daily until able to take a full 3-day oral ACT course.',
    clinicalPearl: 'Monitor blood glucose and haemoglobin closely—beware post-artesunate delayed haemolysis at day 7–21.',
    curriculumRef: '5.11 #177',
  },

  // 5.12 Women's Health
  {
    id: 'fc-wh-1',
    moduleId: 'womens-health',
    subtopic: 'MgSO4 Monitoring',
    front: 'What 3 bedside parameters must be checked before EVERY maintenance dose of Magnesium Sulfate in eclampsia, and what is the antidote?',
    back: '1) Respiratory rate >= 16 breaths/min\n2) Urine output >= 30 mL/hour (over preceding 4 hours)\n3) Patellar (deep tendon) reflexes present.\nAntidote: 10% Calcium Gluconate 10 mL IV slowly over 10 minutes.',
    clinicalPearl: 'Loss of patellar reflex is the earliest clinical sign of magnesium toxicity.',
    curriculumRef: '5.12 #190b',
  },
  {
    id: 'fc-wh-2',
    moduleId: 'womens-health',
    subtopic: 'APH Differential',
    front: 'Differentiate Placenta Praevia vs Abruptio Placentae at presentation.',
    back: 'Placenta Praevia: Painless, bright-red bleeding, soft non-tender uterus, high presenting part, fetal heart usually normal.\nAbruptio Placentae: Painful dark bleeding (or concealed shock out of proportion), tense "woody-hard" tender uterus, fetal distress/demise.',
    clinicalPearl: 'NEVER perform a digital vaginal exam in APH before excluding placenta praevia via ultrasound.',
    curriculumRef: '5.12 #190b',
  },

  // 5.13 Dermatology
  {
    id: 'fc-derm-1',
    moduleId: 'dermatology',
    subtopic: 'Leprosy Cardinal Signs',
    front: 'What are the 3 WHO cardinal signs of Leprosy?',
    back: '1) Definite loss of sensation in a hypopigmented or erythematous skin patch.\n2) Thickened/enlarged peripheral nerve with loss of sensation/weakness.\n3) Acid-fast bacilli in a slit-skin smear.',
    clinicalPearl: 'Early MDT (Rifampicin + Dapsone ± Clofazimine) prevents irreversible claw-hand and foot-drop deformities.',
    curriculumRef: '5.13 / 5.3 #73',
  },
  {
    id: 'fc-derm-2',
    moduleId: 'dermatology',
    subtopic: 'Scabies vs Eczema',
    front: 'What clinical clues distinguish Scabies from Atopic Eczema in a child?',
    back: 'Scabies: Intense nocturnal pruritus, linear burrows in finger webs/wrists/genitalia, and affected household contacts.\nTreat patient + ALL close contacts simultaneously with 5% permethrin.',
    clinicalPearl: 'In infants <2 months, scabies can involve the palms, soles, and scalp—use precipitated sulfur or permethrin per local guide.',
    curriculumRef: '5.13 / 5.3 #70',
  },

  // 5.14 ENT
  {
    id: 'fc-ent-1',
    moduleId: 'ent',
    subtopic: 'Rinne & Weber',
    front: 'Summarize Rinne and Weber findings in Right Conductive vs Right Sensorineural hearing loss.',
    back: '• Right Conductive Loss: Weber lateralizes to RIGHT; Right Rinne is NEGATIVE (BC > AC).\n• Right Sensorineural Loss: Weber lateralizes to LEFT (better ear); Right Rinne is POSITIVE (AC > BC).',
    clinicalPearl: 'Use a 512 Hz tuning fork (256 Hz can vibrate tactilely; 1024 Hz decays too fast).',
    curriculumRef: '5.14 #192',
  },
  {
    id: 'fc-ent-2',
    moduleId: 'ent',
    subtopic: 'Epistaxis First Aid',
    front: 'What is the anatomical source of 90% of epistaxis and correct compression technique?',
    back: 'Kiesselbach’s plexus (Little’s area) on the anterior nasal septum.\nSit leaning FORWARD and pinch the soft cartilaginous alae firmly for 10–15 minutes continuously.',
    clinicalPearl: 'Posterior epistaxis (elderly, hypertensive) requires posterior balloon/Foley packing and inpatient admission.',
    curriculumRef: '5.14 #193',
  },

  // 5.15 Ophthalmology
  {
    id: 'fc-oph-1',
    moduleId: 'ophthalmology',
    subtopic: 'Red Eye Emergencies',
    front: 'Name 4 "Red Flag" features of a Red Eye requiring same-day specialist ophthalmology referral.',
    back: '1) Reduced visual acuity\n2) Severe deep ocular pain or photophobia (e.g., uveitis, keratitis, acute glaucoma)\n3) Corneal opacity/fluorescein staining ulcer or peaked pupil\n4) Fixed mid-dilated pupil with nausea/halos (acute angle-closure glaucoma).',
    clinicalPearl: 'NEVER prescribe topical steroid eye drops in primary care without slit-lamp exclusion of herpes simplex dendritic ulcer.',
    curriculumRef: '5.15 #196',
  },
  {
    id: 'fc-oph-2',
    moduleId: 'ophthalmology',
    subtopic: 'Ophthalmia Neonatorum',
    front: 'Differentiate timing and treatment of Gonococcal vs Chlamydial Ophthalmia Neonatorum.',
    back: '• Gonococcal (Days 2–5): Hyperacute profuse pus, lid oedema -> IM/IV ceftriaxone + saline irrigation.\n• Chlamydial (Days 5–14): Mucopurulent discharge -> Oral erythromycin/azithromycin for 14 days.\nAlways treat both parents!',
    clinicalPearl: 'Gonococcal conjunctivitis can cause corneal perforation within 24 hours.',
    curriculumRef: '5.15 / 5.11 #187',
  },

  // 5.16 Mental Health & Imaging
  {
    id: 'fc-mh-1',
    moduleId: 'mental-health',
    subtopic: 'Wernicke Prevention',
    front: 'Why must IV/IM Thiamine ALWAYS precede glucose infusion in malnourished or alcohol-dependent patients?',
    back: 'Glucose metabolism consumes thiamine (pyruvate dehydrogenase/transketolase cofactor); giving dextrose first depletes residual B1 and precipitates acute Wernicke’s Encephalopathy (confusion, ataxia, ophthalmoplegia).',
    clinicalPearl: 'Treat Wernicke’s aggressively with high-dose parenteral thiamine to prevent irreversible Korsakoff psychosis.',
    curriculumRef: '5.16 #209',
  },
  {
    id: 'fc-mh-2',
    moduleId: 'mental-health',
    subtopic: 'Chest X-Ray RIPE',
    front: 'What does RIPE check on a Chest X-ray, and how do you tell PA from AP?',
    back: 'Rotation · Inspiration (5–6 anterior / 9–10 posterior ribs) · Projection (PA vs AP) · Exposure.\nIn PA films, scapulae are rotated clear of lung fields and heart size is accurate; AP films magnify the heart.',
    clinicalPearl: 'Always check hidden areas on CXR: apices, behind the heart, hila, costophrenic angles, and below the diaphragm (free air).',
    curriculumRef: '5.16 #219',
  },

  // 5.17 Dentistry
  {
    id: 'fc-den-1',
    moduleId: 'dentistry',
    subtopic: 'Tooth Avulsion Rule',
    front: 'Compare emergency management of an avulsed PERMANENT tooth vs an avulsed PRIMARY (baby) tooth.',
    back: '• Permanent tooth: Hold by crown, rinse gently in saline/milk (no scrubbing), replant immediately or store in cold milk, and splint urgently.\n• Primary tooth: DO NOT replant (risks damaging permanent successor bud).',
    clinicalPearl: 'Dry storage >60 minutes drastically reduces periodontal ligament survival.',
    curriculumRef: '5.17 #223',
  },
  {
    id: 'fc-den-2',
    moduleId: 'dentistry',
    subtopic: 'Oral Cancer 3-Week Rule',
    front: 'When must a solitary oral ulcer be urgently biopsied?',
    back: 'Any unexplained oral ulcer, indurated lump, or red/white patch persisting > 3 weeks—especially on the lateral tongue or floor of mouth—must be biopsied to rule out Oral Squamous Cell Carcinoma.',
    clinicalPearl: 'Aphthous ulcers heal within 10–14 days; painless indurated persistent ulcers are red flags.',
    curriculumRef: '5.17 #223',
  },

  // 5.18 Laboratory Medicine
  {
    id: 'fc-lab-1',
    moduleId: 'lab-medicine',
    subtopic: 'Microcytic Anaemia',
    front: 'How do Iron Deficiency Anaemia and Beta-Thalassaemia Trait differ on Ferritin, RDW, and Mentzer Index?',
    back: '• Iron Deficiency: Low Ferritin, HIGH RDW, Mentzer Index (MCV/RBC) > 13.\n• Beta-Thal Trait: Normal/High Ferritin, Normal RDW, Mentzer Index < 13, elevated HbA2.',
    clinicalPearl: 'Never give long-term empirical iron to microcytic patients with normal ferritin without checking electrophoresis.',
    curriculumRef: '5.18 #226',
  },
  {
    id: 'fc-lab-2',
    moduleId: 'lab-medicine',
    subtopic: 'Sickling vs Electrophoresis',
    front: 'What is the limitation of a positive qualitative sickling test in pre-marital screening?',
    back: 'It is positive in BOTH HbAS (trait) and HbSS/HbSC (disease). Quantitative Hb electrophoresis or HPLC is essential to determine exact genotypes before genetic counselling.',
    clinicalPearl: 'HbAS × HbAS = 25% HbSS, 50% HbAS, 25% HbAA in every pregnancy.',
    curriculumRef: '5.18 #228',
  },

  // 5.19 Microbiology & Pathology
  {
    id: 'fc-mic-1',
    moduleId: 'microbiology',
    subtopic: 'Death Certificate Part I',
    front: 'How should lines 1a, 1b, and 1c be ordered in Part I of a Medical Certificate of Cause of Death?',
    back: '1a: Immediate terminal disease/complication (e.g., Aspiration pneumonia)\n1b: Antecedent condition (e.g., Ischaemic stroke)\n1c: Underlying initiating disease (e.g., Essential hypertension).\nNever list "cardiac arrest" as a cause.',
    clinicalPearl: 'Part II records other significant conditions contributing to death but not part of the main causal sequence (e.g., Diabetes Mellitus).',
    curriculumRef: '5.19 #239',
  },
  {
    id: 'fc-mic-2',
    moduleId: 'microbiology',
    subtopic: 'Anaerobic Coverage',
    front: 'Which antibiotic class is completely ineffective against obligate anaerobes, and why?',
    back: 'Aminoglycosides (e.g., gentamicin, amikacin)—they require oxygen-dependent active transport across the bacterial inner membrane. Use metronidazole, clindamycin, or beta-lactam/beta-lactamase inhibitors for anaerobes.',
    clinicalPearl: 'Add metronidazole to ceftriaxone/gentamicin in perforated intra-abdominal sepsis or diabetic foot abscesses.',
    curriculumRef: '5.19 #234, #236',
  },
];

export const BRAIN_TEASERS: BrainTeaser[] = [
  {
    id: 'bt-01',
    moduleId: 'adult-med',
    title: 'ECG & Chest Pain Spotter',
    category: 'ECG & Lab Riddle',
    timeLimitSec: 60,
    puzzle:
      'A 58-year-old diabetic man feels epigastric "indigestion" and diaphoresis. ECG shows ST-segment elevation in leads II, III, and aVF, with ST depression in V1–V2. BP is 86/54 mmHg, lungs are completely clear, and JVP is raised. Which drug is CONTRAINDICATED right now?',
    options: [
      'Sublingual Glyceryl Trinitrate (GTN)',
      'Oral Aspirin 300 mg',
      '0.9% Sodium Chloride careful fluid bolus',
      'Dual antiplatelet + urgent reperfusion',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Aspirin 300 mg is mandatory immediately in acute STEMI unless true anaphylaxis/active major bleed.',
      2: 'Right ventricular infarction is preload-dependent and requires cautious IV fluid boluses to maintain cardiac output.',
      3: 'Urgent PCI or thrombolysis + dual antiplatelet therapy is definitive life-saving care.',
    },
    explanation:
      'Inferior STEMI (II, III, aVF) + hypotension + raised JVP + clear lung fields indicates Right Ventricular Infarction! Nitrates (GTN) drop preload precipitously and cause profound shock in RVMI.',
  },
  {
    id: 'bt-02',
    moduleId: 'emergency-trauma',
    title: 'Spot the Antidote Trap',
    category: 'Spot the Contraindication',
    timeLimitSec: 60,
    puzzle:
      'A 21-year-old woman takes an intentional overdose of 40 tablets of amitriptyline. She arrives drowsy with dilated pupils, dry flushed skin, HR 136/min, BP 88/52 mmHg, and ECG shows a wide QRS complex (148 ms). What is the single most critical membrane-stabilizing drug to give immediately?',
    options: [
      'IV Sodium Bicarbonate (8.4%) bolus',
      'IV Flumazenil 0.5 mg',
      'IV Physostigmine',
      'IV Amiodarone 300 mg',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Flumazenil triggers intractable seizures in mixed/TCA overdoses and is strictly contraindicated.',
      2: 'Physostigmine worsens cardiac conduction blocks and can cause asystole in TCA toxicity.',
      3: 'Class Ia/Ic/III antiarrhythmics prolong QRS/QT further and worsen TCA cardiotoxicity.',
    },
    explanation:
      'QRS > 100 ms in Tricyclic Antidepressant (amitriptyline) overdose signals fast sodium-channel blockade risking VF/seizures. Give IV Sodium Bicarbonate immediately to narrow the QRS and alkalinize serum (pH 7.45–7.55).',
  },
  {
    id: 'bt-03',
    moduleId: 'womens-health',
    title: 'Antihypertensive Trap in Pregnancy',
    category: 'Spot the Contraindication',
    timeLimitSec: 60,
    puzzle:
      'A 30-year-old woman at 14 weeks gestation has chronic hypertension (BP 154/96 mmHg). She is currently taking ramipril, metformin, folic acid, and ferrous sulfate. Which medication MUST be stopped immediately today?',
    options: [
      'Ramipril (ACE inhibitor)',
      'Folic acid',
      'Ferrous sulfate',
      'Metformin',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Folic acid is essential in early pregnancy to prevent neural tube defects.',
      2: 'Iron supplementation prevents/treats pregnancy anaemia.',
      3: 'Metformin is commonly used safely in gestational/type 2 diabetes in pregnancy when clinically indicated.',
    },
    explanation:
      'ACE inhibitors (ramipril) and ARBs are teratogenic across pregnancy—causing fetal renal dysplasia, oligohydramnios, skull hypoplasia, and IUGR. Switch immediately to pregnancy-safe labetalol, methyldopa, or nifedipine.',
  },
  {
    id: 'bt-04',
    moduleId: 'child-health',
    title: '60-Sec Paediatric Shock Riddle',
    category: '60-Sec Diagnosis',
    timeLimitSec: 60,
    puzzle:
      'A 2-year-old toddler develops sudden episodes of drawing his knees up to his chest screaming in agony every 15 minutes, interspersed with periods where he lies pale and lethargic. Exam shows a sausage-shaped mass in the right upper quadrant and "redcurrant jelly" stool on the diaper. Diagnosis?',
    options: [
      'Intussusception',
      'Pyloric stenosis',
      'Hirschsprung disease',
      'Acute appendicitis',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Pyloric stenosis presents at 2–6 weeks with non-bilious projectile vomiting and an olive epigastric mass.',
      2: 'Hirschsprung presents in newborns with delayed meconium >48h and explosive stools after rectal exam.',
      3: 'Appendicitis causes continuous progressive RIF pain rather than paroxysmal screaming + redcurrant jelly stools.',
    },
    explanation:
      'Episodic inconsolable screaming + drawing up legs + RUQ sausage mass + redcurrant jelly stool in a 6-month to 3-year-old is classic Intussusception (confirmed on ultrasound "target sign", reduced via air/saline enema if no peritonitis).',
  },
  {
    id: 'bt-05',
    moduleId: 'adult-med',
    title: '60-Sec Calcium & ECG Puzzle',
    category: 'ECG & Lab Riddle',
    timeLimitSec: 60,
    puzzle:
      'A patient with end-stage chronic kidney disease misses two dialysis sessions and arrives weak with HR 42/min. Serum K+ is 7.4 mmol/L and ECG shows peaked T waves, loss of P waves, and a widening QRS complex. What is the VERY FIRST IV drug you push?',
    options: [
      'IV 10% Calcium Gluconate 10 mL over 2–5 minutes',
      'IV Insulin + Dextrose without calcium',
      'Oral Calcium Polystyrene Sulfonate (Kayexalate) alone',
      'IV Furosemide 20 mg alone',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Insulin + dextrose shifts K+ intracellularly over 15–30 min, but does NOT immediately stabilize the myocardium.',
      2: 'Binding resins act slowly over hours and never protect against imminent VF/sine-wave arrest.',
      3: 'Anuric CKD patients do not respond rapidly to furosemide and need immediate myocardial protection first.',
    },
    explanation:
      'With ECG changes (widened QRS / peaked T waves) and K+ 7.4 mmol/L, IV 10% Calcium Gluconate MUST be given first to immediately stabilize cardiac myocyte membrane potential within 1–3 minutes, followed by insulin-dextrose, nebulized salbutamol, and urgent dialysis.',
  },
  {
    id: 'bt-06',
    moduleId: 'general-surgery',
    title: '60-Sec Jaundice Spotter',
    category: '60-Sec Diagnosis',
    timeLimitSec: 60,
    puzzle:
      'A 67-year-old man presents with 6 weeks of progressive painless jaundice, dark urine, pale stools, 9 kg weight loss, and a smooth, non-tender palpable mass in the right upper quadrant that moves with respiration. What eponymous law applies and what is the likely lesion?',
    options: [
      'Courvoisier’s Law — Carcinoma of the head of the pancreas',
      'Murphy’s Sign — Acute calculous cholecystitis',
      'Charcot’s Triad — Ascending cholangitis',
      'Rovsing’s Sign — Acute appendicitis',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Acute cholecystitis causes painful RUQ tenderness with inspiratory arrest (Murphy’s sign), not painless jaundice.',
      2: 'Charcot’s triad requires fever, RUQ pain, and jaundice.',
      3: 'Rovsing’s sign elicits RIF pain on LIF palpation in appendicitis.',
    },
    explanation:
      'Courvoisier’s Law states that in the presence of painless obstructive jaundice, a palpable non-tender gallbladder is unlikely to be due to gallstones (which cause chronic fibrotic scarring) and instead suggests malignant obstruction (e.g., pancreatic head carcinoma).',
  },
  {
    id: 'bt-07',
    moduleId: 'ophthalmology',
    title: 'Painful Red Eye Pitfall',
    category: 'Next Best Step',
    timeLimitSec: 60,
    puzzle:
      'A 32-year-old man has a red, photophobic left eye. Fluorescein staining under cobalt-blue light reveals a bright green branching "dendritic" ulcer on the cornea. Which eye drop must NEVER be prescribed?',
    options: [
      'Topical corticosteroid (e.g., dexamethasone/prednisolone) drops',
      'Topical aciclovir 3% ophthalmic ointment',
      'Oral aciclovir if indicated by specialist',
      'Urgent ophthalmology referral',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Topical aciclovir ointment (5 times daily) is the correct first-line antiviral treatment for HSV dendritic keratitis.',
      2: 'Systemic antivirals are safe adjuncts under specialist supervision.',
      3: 'Prompt ophthalmology evaluation prevents corneal scarring and visual loss.',
    },
    explanation:
      'A branching dendritic corneal ulcer is pathognomonic for Herpes Simplex Keratitis. Topical corticosteroids dramatically accelerate viral replication and cause deep geographical ulcers and corneal perforation!',
  },
  {
    id: 'bt-08',
    moduleId: 'mental-health',
    title: 'Antipsychotic Emergency Riddle',
    category: '60-Sec Diagnosis',
    timeLimitSec: 60,
    puzzle:
      'Three days after starting haloperidol for acute psychosis, a 26-year-old man develops temperature 40.2°C, severe "lead-pipe" generalized muscle rigidity, fluctuating BP (170/105 -> 90/60), diaphoresis, confusion, and serum CK 18,500 U/L. Diagnosis and first action?',
    options: [
      'Neuroleptic Malignant Syndrome — stop haloperidol immediately, aggressive IV hydration/cooling, and dantrolene or bromocriptine',
      'Acute dystonia — give another dose of haloperidol',
      'Serotonin syndrome — start oral fluoxetine',
      'Catatonia — discharge home',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Giving more dopamine antagonist worsens fatal rhabdomyolysis and hyperthermia.',
      2: 'Serotonin syndrome causes hyperreflexia/clonus rather than lead-pipe rigidity, and starting an SSRI would worsen it.',
      3: 'CK 18,500 U/L with autonomic instability and hyperthermia is life-threatening NMS.',
    },
    explanation:
      'FEVER + Lead-pipe rigidity + Autonomic instability + Elevated CK after starting/increasing a dopamine antagonist defines Neuroleptic Malignant Syndrome (NMS). Stop the offending drug immediately, cool, hydrate aggressively to prevent AKI, and give dantrolene/bromocriptine.',
  },
  {
    id: 'bt-09',
    moduleId: 'lab-medicine',
    title: 'Blood Film Spotter',
    category: 'ECG & Lab Riddle',
    timeLimitSec: 60,
    puzzle:
      'A 19-year-old woman with Sickle Cell Disease has a blood film showing target cells, Howell-Jolly bodies, and sickled erythrocytes. What do Howell-Jolly bodies signify?',
    options: [
      'Functional hyposplenism / autosplenectomy (requiring pneumococcal/meningococcal vaccination & penicillin prophylaxis)',
      'Acute iron overload',
      'Vitamin B12 toxicity',
      'Plasmodium vivax trophozoites',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Iron overload shows raised ferritin/transferrin saturation, not Howell-Jolly nuclear remnants.',
      2: 'B12 deficiency causes hypersegmented neutrophils and macro-ovalocytes.',
      3: 'Malaria parasites sit inside RBCs as ring trophozoites/schizonts, distinct from dense round basophilic nuclear remnants.',
    },
    explanation:
      'Howell-Jolly bodies are nuclear DNA remnants normally pitted out by a healthy spleen. Their presence in SCD confirms functional asplenia/autosplenectomy, mandating encapsulated-organism prophylaxis (pneumococcal, Hib, meningococcal vaccines + penicillin V).',
  },
  {
    id: 'bt-10',
    moduleId: 'ent',
    title: 'Toddler Ear/Nose Danger',
    category: 'Next Best Step',
    timeLimitSec: 60,
    puzzle:
      'A mother brings her 2-year-old child who pushed a shiny round disc "watch battery" into his right nostril 45 minutes ago. You are in a rural health centre. What is your urgency?',
    options: [
      'True emergency — remove immediately (or refer stat) because button batteries cause alkaline mucosal liquefaction & septal perforation within 2–4 hours',
      'Routine appointment — wait 3 days for ENT outpatient clinic',
      'Irrigate the nostril with saline drops at home',
      'Give amoxicillin syrup and observe for 1 week',
    ],
    correctIndex: 0,
    wrongExplanations: {
      1: 'Waiting days results in full-thickness nasal septal necrosis and perforation.',
      2: 'Saline irrigation accelerates electrical current hydrolysis and tissue burning!',
      3: 'Antibiotics do not stop electrochemical alkaline necrosis.',
    },
    explanation:
      'Button batteries generate an external electrical current across moist mucosa, producing hydroxide ions that liquefy tissue and perforate the nasal septum or oesophagus within hours. Remove immediately without saline irrigation.',
  },
];
