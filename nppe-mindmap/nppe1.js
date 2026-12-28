window.MINDMAP_DATA = window.MINDMAP_DATA || {};
window.MINDMAP_DATA.nppe1 = {
 "title": "NPPE-1 · nppe1-final-t4",
 "subtitle": "Long-document classification with LoRA: 6 encoders, 2 stages, one T4 in 7.92 h · validation 0.8095 · public 0.81566 · private 0.84598",
 "root": {
  "id": "root",
  "t": "NPPE-1 notebook · final-t4",
  "k": "root",
  "sum": "11-class long-document classification with LoRA encoders, two stages, one T4, 7.92 h.",
  "what": "The whole NPPE-1 notebook as a tree, in notebook order. Long research-paper excerpts are classified into 11 labels (macro-F1). Six encoder-only models are fine-tuned with LoRA rank 16 plus a fully trained head. Each model trains on random windows and averages up to four windows at inference. Stage 1 (six teachers, 3 folds) gives the clean out-of-fold validation 0.8095. Stage 2 (six students on label + teacher probabilities) gives the submission: public 0.81566, private 0.84598.",
  "why": "Every box is one cell, function, setting or result, with what it does, why, where it comes from, what happens without it or with other values, and what to say.",
  "from": "Notebook the submitted notebook; logs in run log; author notes.",
  "num": "Validation (stage-1 out-of-fold macro-F1, 10,000 documents) 0.8095, accuracy 0.8116; public 0.81566; private 0.84598; 12 of 12 models finished; 7.92 h on one T4.",
  "say": "My task was 11-class classification of long research-paper excerpts, scored by macro-F1. Documents are about 1,200 tokens and the models read 512 or 1,024, so each model reads windows. Six LoRA encoders in two families, two stages, one T4 in 7.9 hours. Validation 0.8095, public 0.81566, private 0.84598.",
  "ask": [
   [
    "Give me your result in one sentence.",
    "Out-of-fold validation 0.8095; the students' ensemble scored 0.81566 public and 0.84598 private."
   ],
   [
    "What mattered most?",
    "Using the whole document (+2.6 points over truncation) and the choice of encoder (2 to 6 points)."
   ]
  ],
  "c": [
   {
    "id": "s01-intro",
    "t": "1 · Introduction & plan",
    "k": "stage",
    "loc": "Cell 0 (markdown)",
    "sum": "Problem, metric and the plan in four steps: LoRA, windows, stage 1 teachers, stage 2 students.",
    "what": "States the task: give each long research-paper excerpt one of 11 labels (10,000 labelled training documents, 3,300 test documents). States the metric, macro-F1. Then the plan: (1) fine-tune small encoder-only transformers with LoRA; (2) train on a random window of each document and average several windows at inference; (3) stage 1 trains six models on a 3-fold split for a clean out-of-fold score; (4) stage 2 trains six students on label + stage-1 probabilities, and their average is the submission.",
    "why": "It gives the examiner a map before the code. It also promises that every number in sections 3, 9, 10 and 11 is printed by this notebook, and that section 8 (ablations) comes from separate development runs.",
    "from": "Task and metric: author run notes. The plan is the student's own design, built from the experiments in author write-up.",
    "gone": "Nothing in the code breaks: markdown cells hold no logic. The reader just loses the map.",
    "change": "Not applicable (text). If the plan changed, for example to one stage only, cells 18–20 would change too.",
    "alt": "Lead with the scores instead. The notebook keeps numbers out of the intro on purpose, so that each number appears next to the code that prints it.",
    "say": "My task was to sort long research-paper excerpts into 11 classes, scored by macro-F1. The documents are longer than the models can read, so each model reads windows. I train in two stages: teachers for a clean validation score, then students whose average is my submission.",
    "ask": [
     [
      "What goes in and what comes out?",
      "In: the text of one excerpt (median 826 words, about 1,200 tokens). Out: one label from 0 to 10. The labels have no names."
     ],
     [
      "Why two stages?",
      "Stage 1 gives a clean out-of-fold validation score and the soft targets. Stage 2 trains students on those targets; their family-balanced average is the submission."
     ]
    ],
    "c": [
     {
      "id": "m-macro-f1",
      "t": "Metric: macro-F1",
      "k": "metric",
      "loc": "Cell 0 · train.py L454–457 · cell 16",
      "sum": "Plain mean of the 11 per-class F1 scores, so every class counts equally.",
      "what": "For one class: precision P = TP / (TP + FP), recall R = TP / (TP + FN), F1 = 2PR / (P + R). Macro-F1 = the plain mean of the 11 F1 values. train.py computes it on the held-out fold with <code>f1_score(average=\"macro\")</code>; cell 16 computes it on the out-of-fold predictions.",
      "code": "        pv = predict(va_docs)\n        pred = pv.argmax(1)\n        f1 = f1_score(y_va, pred, average=\"macro\")\n        acc = accuracy_score(y_va, pred)",
      "why": "It is the competition metric. With balanced classes it is close to accuracy, but it shows a weak class: label 7's F1 of 0.611 pulls the mean down.",
      "from": "Competition metric: author run notes; author notes. Library: scikit-learn <code>f1_score</code>. The course notebooks use <code>evaluate.load(\"accuracy\")</code> (<code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 33).",
      "gone": "train.py would have no score to choose a checkpoint with, and the notebook no validation result.",
      "change": "<code>average=\"micro\"</code> equals accuracy for one-label tasks (0.8116 here). <code>average=\"weighted\"</code> weights classes by size; with 907–910 documents per class it is almost the same as macro. The competition fixes macro.",
      "alt": "Accuracy (printed next to it everywhere) or per-class F1 (printed in cell 16).",
      "num": "Out-of-fold macro-F1 0.8095, accuracy 0.8116 (cell 16, run log run log). Label 7: P 512/768 = 0.667, R 512/908 = 0.564, F1 0.611.",
      "say": "Macro-F1 takes the F1 of each class and averages them with equal weight. Raising label 7 from 0.61 to about 0.84, like the others, would add about (0.84 − 0.61) / 11, roughly two points.",
      "ask": [
       [
        "Define macro-F1.",
        "F1 per class = 2PR / (P + R); macro-F1 = the plain mean of the 11 values."
       ],
       [
        "The classes are balanced. Why not accuracy?",
        "Here the two are nearly equal (0.8095 vs 0.8116), but macro-F1 exposes a weak class like label 7."
       ],
       [
        "Compute label 7's F1 from the confusion matrix.",
        "Column total 768, row total 908, diagonal 512: P 0.667, R 0.564, F1 0.611."
       ]
      ]
     },
     {
      "id": "d-two-stage",
      "t": "Two-stage plan: teachers → students",
      "k": "decision",
      "loc": "Cell 0 · cells 13, 19, 20",
      "sum": "Stage 1: 6 teachers on 3 folds give validation and soft targets. Stage 2: 6 students give the CSV.",
      "what": "Stage 1 trains six teachers so that every training document is held out by one model of each family. Their out-of-fold probabilities give the validation score (0.8095) and the soft targets q. Stage 2 trains six students on 0.5 × label + 0.5 × q; only the students predict the test set.",
      "why": "One T4 session (12-hour limit) fits about 12 models. Six teachers are the fewest that cover every document once per family. In a leak-free test each distilled student was about 0.7 points better than a plain model, so the six final models are individually stronger.",
      "from": "The student's own experiments: author write-up item 9; notebook section 8.6 (cell 14). Knowledge distillation in the course: FastSpeech, <code>notes/speech/speech-part-3.md</code> p92.",
      "gone": "Without stage 1: no clean validation score and no soft targets. Without stage 2: the teachers do not predict the test set (<code>predict_test=False</code>), so there would be no submission.",
      "change": "A one-stage plain ensemble is equally defensible: the leak-free test found no measurable ensemble gain from distillation (+0.6 on one fold, −0.5 on the other; cell 14, 8.6).",
      "alt": "A plain 12-model ensemble on 5 folds. It was built during development as notebook S5: public 0.81356, private 0.85525. It was not selected because it was lowest on the public board.",
      "say": "Stage 1 is for honest validation and for the soft targets. Stage 2 makes each final model a little stronger. I measured that the ensemble does not clearly gain from it, and the notebook says so.",
      "ask": [
       [
        "Why not just train six plain models and average them?",
        "That would be equally defensible; validation did not separate the two. Distillation was kept because each single student is about 0.7 points stronger, leak-free."
       ]
      ]
     }
    ]
   },
   {
    "id": "s02-rules",
    "t": "2 · Competition constraints",
    "k": "stage",
    "loc": "Cell 1 (markdown)",
    "sum": "Rules table: encoder-only ≤ ~200M, provided data only, PEFT fine-tuning, one T4, reproducibility.",
    "what": "A table that maps each competition rule to how the notebook meets it: six encoders of 110M or 150M parameters (count printed per model); only <code>train.csv</code> and <code>test.csv</code> are read, with no external text, labels or test pseudo-labels; every model is fine-tuned with LoRA; one T4, models trained one after another, about 8 hours; fixed seed 42, fixed folds, versions printed, configs saved to <code>run_configs.json</code>. It ends by saying only the first GPU is made visible.",
    "why": "The examiner marks rule compliance. Putting the rules first, each with its proof in the code, answers most compliance questions before they are asked.",
    "from": "The competition's Rules tab, checked rule by rule in author notes.",
    "gone": "No effect on the run. The reader would have to find the evidence alone.",
    "change": "Not applicable (text).",
    "alt": "A rules appendix at the end. The table near the top is easier to check during the viva.",
    "num": "Measured: 109.9M and 149.6M parameters per model (cell 13 output); 1 GPU visible; 7.92 h total (cell 22).",
    "say": "These are the rules, and each line says where the notebook proves it. The most important one is the single T4: that is why the whole method runs in one session in 7.92 hours.",
    "ask": [
     [
      "Which rule shaped the design most?",
      "Reproducible on a single T4 session. It is why each model has a time budget and why the notebook trains 12 models one after another."
     ],
     [
      "Did you use any external data?",
      "No. Only the provided files, plus pretrained weights, which the rules allow. No pseudo-labels for the test set."
     ]
    ]
   },
   {
    "id": "s03-setup",
    "t": "3 · Setup: one GPU, seed, versions",
    "k": "stage",
    "loc": "Cell 2",
    "sum": "Hides all but GPU 0, installs peft, removes torchao, sets SEED/SMOKE, prints versions, asserts one GPU.",
    "what": "Sets <code>CUDA_VISIBLE_DEVICES=\"0\"</code> before torch starts, installs <code>peft</code> if missing, uninstalls <code>torchao</code>, imports the libraries, sets <code>SEED = 42</code>, <code>SMOKE = False</code>, the output folder and the start time, prints the versions and asserts that exactly one GPU is visible.",
    "code": "import os\nos.environ[\"CUDA_VISIBLE_DEVICES\"] = \"0\"        # one T4 only, whatever the session exposes\nimport sys, json, time, glob, platform, subprocess, threading, warnings\ntry:\n    import peft\nexcept ImportError:\n    subprocess.run([sys.executable, \"-m\", \"pip\", \"install\", \"-q\", \"peft\"])\n# the Kaggle image ships an old torchao that makes PEFT raise when it builds LoRA layers; it is not needed here\nsubprocess.run([sys.executable, \"-m\", \"pip\", \"uninstall\", \"-y\", \"-q\", \"torchao\"])\nimport numpy as np, pandas as pd, sklearn, matplotlib, torch, transformers, peft\nimport matplotlib.pyplot as plt\n\nSEED = 42\nSMOKE = False          # True = quick dry run of every cell on a fraction of the data\nWORK = \"/kaggle/working\"\nT_START = time.time()\n\nprint(\"python\", platform.python_version(), \"| torch\", torch.__version__, \"| transformers\", transformers.__version__,\n      \"| peft\", peft.__version__, \"| numpy\", np.__version__, \"| pandas\", pd.__version__, \"| scikit-learn\", sklearn.__version__)\nassert torch.cuda.is_available() and torch.cuda.device_count() == 1, \"exactly one GPU must be visible\"\ngpu = torch.cuda.get_device_properties(0)\nprint(\"GPUs visible to this notebook: %d | %s | %.1f GB\" % (torch.cuda.device_count(), gpu.name, gpu.total_memory / 2**30))",
    "why": "It fixes the environment before anything else runs: one GPU (the rule), the right PEFT, and a record of the software and hardware for reproducibility.",
    "from": "Single-T4 rule: competition rules. The torchao problem is a data observation from the Kaggle image (author run notes, \"Kaggle notes learned the hard way\").",
    "gone": "Without the env var torch could see two GPUs (train.py would still use only cuda:0, but nothing would prove it). Without the torchao removal, PEFT raised while building LoRA layers on this image.",
    "change": "<code>SMOKE = True</code> runs every cell on a fraction of the data with 1-minute budgets (a dry run of 0.29 h was done before the real run, author run notes).",
    "alt": "<code>torch.cuda.set_device(0)</code> selects a GPU but does not hide the second one, so the assert could not prove a single GPU.",
    "num": "python 3.13.16 | torch 2.11.0+cu130 | transformers 5.20.2 | peft 0.21.2 | numpy 2.1.3 | pandas 2.3.3 | scikit-learn 1.6.1. GPUs visible: 1 | Tesla T4 | 14.6 GB (run log run log).",
    "say": "The rule is one T4. Kaggle can give two GPUs, so the first line hides the second one and the assert proves that only one is visible. The output records the versions and the GPU.",
    "ask": [
     [
      "Why set CUDA_VISIBLE_DEVICES before importing torch?",
      "CUDA reads it when it starts. Set later, it has no effect."
     ],
     [
      "What does SMOKE do?",
      "A quick dry run of every cell: 10% of the training data, 30% of the held-out fold, 1-minute budgets, 3 teachers and 2 students."
     ]
    ],
    "c": [
     {
      "id": "c-one-gpu",
      "t": "One visible GPU + assert",
      "k": "check",
      "loc": "Cell 2 lines 2, 20–22 · cell 13 run_all env",
      "sum": "Hide GPU 1 before CUDA starts, then assert exactly one GPU; every subprocess gets the same env var.",
      "what": "Line 2 sets <code>CUDA_VISIBLE_DEVICES=\"0\"</code>. Line 20 asserts that CUDA is available and that <code>device_count() == 1</code>. <code>run_all</code> (cell 13) passes the same variable to each <code>train.py</code> process.",
      "code": "os.environ[\"CUDA_VISIBLE_DEVICES\"] = \"0\"        # one T4 only, whatever the session exposes\n...\nassert torch.cuda.is_available() and torch.cuda.device_count() == 1, \"exactly one GPU must be visible\"\ngpu = torch.cuda.get_device_properties(0)\nprint(\"GPUs visible to this notebook: %d | %s | %.1f GB\" % (torch.cuda.device_count(), gpu.name, gpu.total_memory / 2**30))",
      "why": "The final pipeline must be reproducible on a single T4. A Kaggle T4 session can expose two GPUs.",
      "from": "Competition rule 5.",
      "gone": "No proof of one GPU. The code itself would still train on cuda:0 only, because nothing uses DataParallel.",
      "change": "<code>\"1\"</code> would use the second GPU. <code>\"\"</code> hides every GPU, so the assert stops the notebook.",
      "alt": "Check <code>nvidia-smi</code> by hand; less convincing than an assert in the run itself.",
      "num": "Printed: \"GPUs visible to this notebook: 1 | Tesla T4 | 14.6 GB\".",
      "say": "This line hides the second GPU and the assert proves that exactly one is visible."
     },
     {
      "id": "st-peft-torchao",
      "t": "Install peft, remove torchao",
      "k": "step",
      "loc": "Cell 2 lines 4–9",
      "sum": "Install PEFT if missing; uninstall the image's old torchao, which broke LoRA layer creation.",
      "what": "If <code>import peft</code> fails, pip installs it. Then pip uninstalls <code>torchao</code>. train.py also switches off PEFT's torchao check (train.py L329–333) as a second guard.",
      "code": "try:\n    import peft\nexcept ImportError:\n    subprocess.run([sys.executable, \"-m\", \"pip\", \"install\", \"-q\", \"peft\"])\n# the Kaggle image ships an old torchao that makes PEFT raise when it builds LoRA layers; it is not needed here\nsubprocess.run([sys.executable, \"-m\", \"pip\", \"uninstall\", \"-y\", \"-q\", \"torchao\"])",
      "why": "An outdated torchao on the Kaggle image makes PEFT raise when it builds LoRA layers. torchao is not used here, so removing it is safe.",
      "from": "Data observation on the Kaggle image (author run notes, Kaggle notes).",
      "gone": "<code>get_peft_model</code> raised an error on that image, so no model could be built.",
      "change": "Pinning a newer torchao would also work; not tested.",
      "alt": "Patch only inside train.py (also done). Both together make it robust.",
      "say": "An old torchao on the Kaggle image crashed PEFT, so I remove it; nothing here needs it."
     },
     {
      "id": "cf-seed-smoke",
      "t": "SEED = 42, SMOKE = False",
      "k": "config",
      "loc": "Cell 2 lines 13–16",
      "sum": "Seed for every model; SMOKE switches a fast dry run; WORK = output folder; T_START for total time.",
      "what": "<code>SEED</code> goes into every config through <code>COMMON</code> (cell 13). <code>SMOKE</code> shrinks data and budgets in cells 4 and 13. <code>WORK</code> is <code>/kaggle/working</code>, kept as notebook output. <code>T_START</code> lets cell 22 print the total run time.",
      "code": "SEED = 42\nSMOKE = False          # True = quick dry run of every cell on a fraction of the data\nWORK = \"/kaggle/working\"\nT_START = time.time()",
      "why": "A fixed seed makes initialisation, windows and batch order repeatable. The dry run catches bugs before an 8-hour run.",
      "from": "Standard practice; the seed value 42 is a convention (Beyond the course).",
      "gone": "Deleting <code>SEED</code> gives a NameError in cell 13 (<code>seed=SEED</code>).",
      "change": "Another seed changes initialisation, windows, shuffles and batch order, but not the folds (they use <code>random_state=42</code> inside train.py). Two seeds of one recipe differed by up to 0.8 points on a fold (gte 0.819 vs 0.810, author write-up item 6).",
      "alt": "Average 2–3 seeds per model to cut seed noise (Beyond the course); not done, the time went to different encoders, which also average out noise. For the dry run, a separate small notebook would not test the real code path; a switch in the same notebook does.",
      "say": "Seed 42 everywhere. The folds have their own fixed seed, so changing this never changes the split."
     },
     {
      "id": "r-versions",
      "t": "Printed versions and GPU",
      "k": "result",
      "loc": "Cell 2 output",
      "sum": "Software and hardware on record: torch 2.11, transformers 5.20.2, peft 0.21.2, Tesla T4 14.6 GB.",
      "what": "The two print lines record the Python, torch, transformers, peft, numpy, pandas and scikit-learn versions, and the GPU name and memory.",
      "num": "python 3.13.16 | torch 2.11.0+cu130 | transformers 5.20.2 | peft 0.21.2 | numpy 2.1.3 | pandas 2.3.3 | scikit-learn 1.6.1; 1 GPU, Tesla T4, 14.6 GB (run log run log).",
      "say": "The output records exactly which software and which GPU produced these results."
     }
    ]
   },
   {
    "id": "s04-data",
    "t": "4 · Load data & explore",
    "k": "stage",
    "loc": "Cells 3–4",
    "sum": "Reads the three CSVs, checks quality and leaks, class balance and words per document; plots both.",
    "what": "Finds <code>train.csv</code>, <code>test.csv</code> and <code>sample_submission.csv</code> by glob, prints shapes and columns, missing values, empty texts, duplicate ids and texts, overlap between train and test, and whether test ids follow the sample order. Then the class counts and the words per document (percentiles, median per label), with a bar chart and a histogram.",
    "code": "def find(name):\n    return sorted(glob.glob(\"/kaggle/input/**/\" + name, recursive=True))[0]\n\ntrain = pd.read_csv(find(\"train.csv\"))\ntest = pd.read_csv(find(\"test.csv\"))\nsample = pd.read_csv(find(\"sample_submission.csv\"))\nif SMOKE:\n    test, sample = test.head(300), sample.head(300)\n...\nprint(\"train\", train.shape, list(train.columns), \"| test\", test.shape, list(test.columns),\n      \"| sample submission\", sample.shape, list(sample.columns))\nprint(\"missing values   train:\", train.isna().sum().to_dict(), \"| test:\", test.isna().sum().to_dict())\nprint(\"empty texts      train:\", int((train[\"text\"].str.strip() == \"\").sum()),\n      \"| test:\", int((test[\"text\"].str.strip() == \"\").sum()))\nprint(\"duplicate ids    train:\", int(train[\"id\"].duplicated().sum()), \"| test:\", int(test[\"id\"].duplicated().sum()),\n      \"| ids in both files:\", len(set(train[\"id\"]) & set(test[\"id\"])))\nprint(\"duplicate texts  train:\", int(train[\"text\"].duplicated().sum()), \"| test:\", int(test[\"text\"].duplicated().sum()),\n      \"| texts in both files:\", len(set(train[\"text\"]) & set(test[\"text\"])))\nprint(\"test ids are in the order of the sample submission:\", bool((test[\"id\"].values == sample[\"id\"].values).all()))",
    "why": "These checks decide the design: no data repair is needed, no class weights are needed, train and test look alike (so folds are representative), and length gives no clue to the class.",
    "from": "Experimental setup (train / validation / test): <code>notes/nlp/dlp-lecture-1.md</code> p14–16. The checks themselves are the student's own; pandas library calls.",
    "gone": "The pipeline would still run, but the choices in cells 6–8 (no class weights, fold validation) would have no evidence behind them.",
    "change": "Not applicable: the cell only reads and reports.",
    "alt": "Also look at sentences per document or vocabulary overlap (done in development: about 38 sentences per document, author run notes).",
    "num": "train (10000, 3) id/text/label; test (3300, 2); sample (3300, 2). No missing, empty or duplicate values; nothing shared between train and test; test ids in sample order: True (run log run log).",
    "say": "Before modelling I check the data: no missing values, no duplicates, no overlap between train and test. The classes are balanced, and train and test have the same length distribution.",
    "ask": [
     [
      "Did you clean the text?",
      "No. The checks found no missing, empty or duplicate texts. Each tokenizer does its own normalising, for example SciBERT lower-cases."
     ],
     [
      "Why check that test ids follow the sample submission?",
      "The submission is written in test order; cell 22 asserts the same order again."
     ]
    ],
    "c": [
     {
      "id": "f-find",
      "t": "find(): locate a file by glob",
      "k": "func",
      "loc": "Cell 4 lines 1–2",
      "sum": "Recursive glob under /kaggle/input; returns the first match in sorted order.",
      "what": "<code>glob(\"/kaggle/input/**/\" + name, recursive=True)</code>, sorted, first hit.",
      "code": "def find(name):\n    return sorted(glob.glob(\"/kaggle/input/**/\" + name, recursive=True))[0]",
      "why": "Kaggle mounts competition data under a folder whose name can change. A glob avoids a hard-coded path.",
      "from": "Python standard library (<code>glob</code>).",
      "gone": "A hard-coded path would break if the dataset folder name differs.",
      "change": "If two files had the same name, <code>sorted()[0]</code> would pick the first alphabetically; here each name is unique.",
      "alt": "A fixed path such as <code>/kaggle/input/&lt;competition&gt;/train.csv</code>.",
      "say": "I find the files by searching, so no path is hard-coded."
     },
     {
      "id": "c-data-quality",
      "t": "Data-quality and leak checks",
      "k": "check",
      "loc": "Cell 4 lines 12–19",
      "sum": "Missing, empty, duplicate ids/texts, train-test overlap, test order. All clean.",
      "what": "Counts missing values and empty texts, duplicate ids and texts inside each file, ids and texts that occur in both files, and checks that test ids are in the sample-submission order.",
      "code": "print(\"missing values   train:\", train.isna().sum().to_dict(), \"| test:\", test.isna().sum().to_dict())\nprint(\"empty texts      train:\", int((train[\"text\"].str.strip() == \"\").sum()),\n      \"| test:\", int((test[\"text\"].str.strip() == \"\").sum()))\nprint(\"duplicate ids    train:\", int(train[\"id\"].duplicated().sum()), \"| test:\", int(test[\"id\"].duplicated().sum()),\n      \"| ids in both files:\", len(set(train[\"id\"]) & set(test[\"id\"])))\nprint(\"duplicate texts  train:\", int(train[\"text\"].duplicated().sum()), \"| test:\", int(test[\"text\"].duplicated().sum()),\n      \"| texts in both files:\", len(set(train[\"text\"]) & set(test[\"text\"])))\nprint(\"test ids are in the order of the sample submission:\", bool((test[\"id\"].values == sample[\"id\"].values).all()))",
      "why": "A text in both train and test would leak labels and make validation lie. Duplicates inside train would inflate fold scores.",
      "from": "Student's own checks (author notes, cell 4).",
      "gone": "A leak or a duplicate could go unnoticed.",
      "change": "Not applicable.",
      "alt": "Near-duplicate search (for example TF-IDF similarity); not done.",
      "num": "missing 0 / 0; empty texts 0 / 0; duplicate ids 0 / 0; duplicate texts 0 / 0; ids in both files 0; texts in both files 0; test ids in sample order True.",
      "say": "No missing values, no duplicates, and no text appears in both train and test, so there is no leak."
     },
     {
      "id": "r-classes-length",
      "t": "Balanced classes, matching lengths",
      "k": "result",
      "loc": "Cell 4 lines 21–34 · output",
      "sum": "907–910 documents per label (ratio 1.003); median 826 words in train, 822 in test.",
      "what": "Class counts per label, the largest/smallest ratio, and word-count percentiles for train and test, plus the median length per label.",
      "code": "counts = train[\"label\"].value_counts().sort_index()\nclasses = [int(c) for c in counts.index]            # the label values, in ascending order\nK = len(classes)\nprint(\"\\nclass distribution (%d classes)\" % K)\nprint(pd.DataFrame({\"documents\": counts.astype(str), \"share %\": (100 * counts / len(train)).round(2).astype(str)}).T.to_string())\nprint(\"largest class / smallest class: %.3f\" % (counts.max() / counts.min()))\n...\ntrain_words = train[\"text\"].str.split().str.len()\ntest_words = test[\"text\"].str.split().str.len()\npct = [.01, .05, .25, .5, .75, .95, .99]\nprint(\"\\nwords per document\")\nprint(pd.DataFrame({\"train\": train_words.describe(percentiles=pct), \"test\": test_words.describe(percentiles=pct)}).T.round(0).to_string())\nprint(\"\\nmedian words per document, by label\")\nprint(train_words.groupby(train[\"label\"]).median().to_frame(\"median words\").T.to_string())",
      "why": "Balance means no class weights or resampling. Equal length distributions mean folds of train represent the test set. Equal medians per label mean length is not a shortcut to the label.",
      "num": "Counts: 0:910, 1:909, 2:910, 3:909, 4:907, 5:910, 6:908, 7:908, 8:910, 9:909, 10:910; ratio 1.003. Words: train mean 827, min 78, median 826, 99% 1,104, max 1,393; test mean 824, min 249, median 822, max 1,400. Median per label 815.5 to 840 (run log run log).",
      "say": "Every label has about 910 documents, so the classes are balanced. Train and test have the same lengths, and every label has the same median length."
     }
    ]
   },
   {
    "id": "s05-tokens",
    "t": "5 · Document length in tokens",
    "k": "stage",
    "loc": "Cell 5 · cell 6 (markdown)",
    "sum": "2,000 sampled documents through both tokenizers: every one is longer than 510 tokens.",
    "what": "Samples 2,000 training documents and counts their tokens with the SciBERT WordPiece tokenizer (512-token models) and the ModernBERT BPE tokenizer (1,024-token models), without special tokens and without truncation. Prints median, 5%, 95%, 99%, max and the share longer than 510 and 1,022 tokens.",
    "code": "# Document length in tokens, for the two tokenisers used later (a random sample of documents is enough for percentiles)\nfrom transformers import AutoTokenizer\ntransformers.logging.set_verbosity_error()\ndocs = train[\"text\"].sample(200 if SMOKE else 2000, random_state=SEED).tolist()\nrows = {}\nfor name, ckpt in ((\"SciBERT WordPiece (512-token encoders)\", \"allenai/scibert_scivocab_uncased\"),\n                   (\"ModernBERT BPE (1,024-token encoders)\", \"Alibaba-NLP/gte-modernbert-base\")):\n    tok = AutoTokenizer.from_pretrained(ckpt)\n    n = np.array([len(x) for x in tok(docs, add_special_tokens=False, truncation=False)[\"input_ids\"]])\n    rows[name] = {\"median\": np.median(n), \"5%\": np.percentile(n, 5), \"95%\": np.percentile(n, 95), \"99%\": np.percentile(n, 99),\n                  \"max\": n.max(), \"longer than 510 tokens, %\": 100 * (n > 510).mean(),\n                  \"longer than 1,022 tokens, %\": 100 * (n > 1022).mean()}\nprint(\"tokens per document (%d sampled training documents)\" % len(docs))\nprint(pd.DataFrame(rows).T.round(1).to_string())",
    "why": "Models read tokens, not words. This table is the reason for the whole window design: cutting at 512 would throw away more than half of every document.",
    "from": "Tokenizers in the course: BPE <code>notes/nlp/dlp-lecture-2.md</code> p12–33, WordPiece p34–39, HF tokenizers p53–59. Truncation in the course notebook: <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 12 (<code>truncation=True</code>).",
    "gone": "The design would have no evidence. A plain <code>truncation=True</code> would look harmless.",
    "change": "A larger sample would only sharpen the percentiles. train.py logs the full-data percentiles anyway.",
    "alt": "Count all 10,000 documents (train.py does that per model, sentence by sentence).",
    "num": "SciBERT WordPiece: median 1,188.5, 95% 1,661, 99% 2,026, max 4,571, longer than 510: 100%, longer than 1,022: 75.8%. ModernBERT BPE: median 1,245.5, 95% 1,791, 99% 2,184, max 7,057, 100%, 81.1% (run log run log).",
    "warn": "train.py logs slightly different percentiles (SciBERT 1,191 / 1,653 / 2,004 / 5,795; ModernBERT 1,243 / 1,768 / 2,174 / 7,055 for median / 95% / 99% / max) because it counts all 10,000 documents, sentence by sentence. Same conclusion.",
    "say": "Models read tokens, so I counted them. Every document is longer than 512 tokens and about three in four are longer than 1,024. If I just cut the text, the model would lose more than half of it.",
    "ask": [
     [
      "A 1,240-token document goes into SciBERT with truncation at 512. How much does the model see?",
      "510 text tokens (512 minus [CLS] and [SEP]); the other 730, 59%, are thrown away."
     ],
     [
      "Why do the two tokenizers give different counts?",
      "Different vocabularies and algorithms: WordPiece (SciBERT vocabulary, lower-cased) vs byte-level BPE (ModernBERT, keeps case)."
     ]
    ],
    "c": [
     {
      "id": "r-token-table",
      "t": "Token-length table",
      "k": "result",
      "loc": "Cell 5 output",
      "sum": "Median about 1,200 tokens; 99% at 2,026 (SciBERT) and 2,184 (ModernBERT); all exceed 510.",
      "what": "The printed table of token counts for the two tokenizers.",
      "num": "SciBERT: median 1,188.5 | 5% 850 | 95% 1,661.1 | 99% 2,026.1 | max 4,571 | >510: 100.0% | >1,022: 75.8%. ModernBERT: 1,245.5 | 871 | 1,791.3 | 2,184.2 | 7,057 | 100.0% | 81.1%.",
      "say": "Four 510-token windows cover 2,040 tokens, more than the 99th percentile, so almost every document can be read in full."
     },
     {
      "id": "d-eda-design",
      "t": "What the EDA decides",
      "k": "decision",
      "loc": "Cell 6 (markdown)",
      "sum": "No class weights; folds represent test; the length problem is the main design question.",
      "what": "Cell 6 draws three conclusions: classes are balanced, so no weighting; train and test lengths match, so fold validation is representative; practically every document is longer than the input, so how to use the rest of the document is the main question (sections 4 and 8).",
      "why": "Each conclusion removes or sets a design choice, so later cells do not need to justify them again.",
      "from": "Data observation (cells 4–5 outputs).",
      "gone": "Choices like <code>class_weight=False</code> would look arbitrary.",
      "change": "With imbalanced classes the answer would be class weights or resampling (train.py has a <code>class_weight</code> switch for that).",
      "alt": "Treat length as a feature; pointless here because the median length is the same for every label.",
      "say": "The data told me three things: no class weights needed, folds are fair, and long documents are the real problem.",
      "ask": [
       [
        "Why no class weights?",
        "The classes are balanced, 907 to 910 documents each, so weighting would change almost nothing."
       ]
      ]
     }
    ]
   },
   {
    "id": "s06-preproc",
    "t": "6 · Preprocessing plan",
    "k": "stage",
    "loc": "Cell 7 (markdown)",
    "sum": "Five steps, each a train.py function: sentences, tokenise once, random window, inference windows, batches.",
    "what": "The text is used as given. (1) <code>split_sentences</code>: a document becomes a set of sentences, because sentence order is not reliable; (2) <code>tokenize_docs</code>: each sentence tokenised once and cached; (3) <code>train_crop</code>: shuffle sentences with probability 0.5, cut a random window of max_len tokens; (4) <code>eval_windows</code> / <code>predict</code>: up to four evenly spaced windows, probabilities averaged; (5) <code>make_batches</code>: similar lengths together, at most 8,192 padded tokens and 32 documents.",
    "why": "It explains in words what cell 11 does in code, so the examiner can follow the functions by name.",
    "from": "Window design: the student's own ablation (cell 14, 8.1). Tokenization and padding in the course: <code>notes/nlp/dlp-lecture-2.md</code> p12–39; padding in <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 16 (<code>DataCollatorWithPadding</code>).",
    "gone": "No effect on the run (markdown).",
    "change": "Not applicable (text). Section 8 compares this window plan with plain truncation.",
    "alt": "Plain truncation to 512 tokens (0.7856 vs 0.8112, cell 14, 8.1).",
    "say": "I don't clean the text. I split it into sentences, tokenise each sentence once, and then cut windows: one random window in training, up to four evenly spaced ones at test time.",
    "ask": [
     [
      "Why treat a document as a set of sentences?",
      "The data description says the sentence order is not reliable, so order carries little signal and shuffling it is a safe augmentation."
     ]
    ],
    "c": [
     {
      "id": "d-no-cleaning",
      "t": "No cleaning; tokenizers normalise",
      "k": "decision",
      "loc": "Cell 7 (markdown)",
      "sum": "Text used as given; each tokenizer does its own normalising (SciBERT lower-cases).",
      "what": "No lower-casing, stop-word removal or symbol stripping is done by hand.",
      "why": "Pretrained tokenizers expect raw text in the form they were trained on. The checks in cell 4 found nothing to repair.",
      "from": "Tokenizer pipeline (normalizer → pre-tokenizer → model → post-processor): <code>notes/nlp/dlp-lecture-2.md</code> p54.",
      "gone": "Not applicable: there is no cleaning step to remove.",
      "change": "Hand-cleaning (for example removing numbers from table fragments) was not tested; it could remove real evidence such as units or equations.",
      "alt": "Remove figure-caption and table fragments; not tried.",
      "say": "I don't clean the text by hand; each tokenizer normalises it the way its model was pretrained.",
      "ask": [
       [
        "Why no lower-casing or stop-word removal?",
        "The pretrained tokenizer already normalises the text the way its model saw it in pre-training (SciBERT lower-cases, the others keep case). Removing words would also remove evidence."
       ]
      ]
     }
    ]
   },
   {
    "id": "s07-validation",
    "t": "7 · Validation strategy",
    "k": "stage",
    "loc": "Cell 8 (markdown)",
    "sum": "Teachers: fixed stratified 3-fold, scored once → out-of-fold. Ablations: fold 0 of 5. Students: diagnostic.",
    "what": "Four rules. Stage-1 models use a stratified 3-fold split (ids sorted, seed 42), each scored once at the end, so every training document gets out-of-fold predictions: that macro-F1 is the validation result. Ablations used fold 0 of a 5-fold split (2,000 documents); seed noise there is up to 0.8 points. Students keep a 20% split only to pick a checkpoint; that score is diagnostic only (leaky). Leakage precautions: folds fixed first, test only predicted, no checkpoint picked on the scoring fold, no fitted weights.",
    "why": "A validation number is only useful if no model or choice has seen the documents it is scored on. This cell writes down exactly which numbers are clean and which are not.",
    "from": "Train / validation / test setup: <code>notes/nlp/dlp-lecture-1.md</code> p14–16. K-fold and out-of-fold prediction: Beyond the course (scikit-learn <code>StratifiedKFold</code>).",
    "gone": "The student scores (0.806–0.828) could be mistaken for validation; they are optimistic.",
    "change": "5 folds for teachers would mean 10 teacher runs to cover every document once per family; it did not fit the single-T4 budget with the students (author notes D).",
    "alt": "A single hold-out split (fewer documents scored, noisier). Nested cross-validation (too costly here).",
    "say": "My validation number is out-of-fold: each of the 10,000 training documents is scored only by models that never trained on it, and nothing is tuned on those scores.",
    "ask": [
     [
      "Why trust 0.8095?",
      "Every document is scored by models that never trained on it; teachers are evaluated once, so no checkpoint is chosen on it; the ensemble has no fitted weights."
     ],
     [
      "Why is the student score not your validation?",
      "Its 20% check split was in the teachers' training data, and that knowledge reaches the student through q."
     ]
    ],
    "c": [
     {
      "id": "d-oof-3fold",
      "t": "Fixed stratified 3-fold, out-of-fold",
      "k": "decision",
      "loc": "Cell 8 · train.py L239, L254–259 · cell 13 make_config",
      "sum": "Sorted ids + StratifiedKFold(random_state=42): the same split in every run, every class in every fold.",
      "what": "train.py sorts the training rows by id and builds <code>fold_of</code> with <code>StratifiedKFold(n_folds, shuffle=True, random_state=42)</code>. A teacher trains on the other folds and predicts its own fold. Six teachers = one per family per fold.",
      "code": "    skf = StratifiedKFold(n_splits=cfg[\"n_folds\"], shuffle=True, random_state=42)\n    fold_of = np.zeros(len(train), int)\n    for f, (_, va) in enumerate(skf.split(np.zeros(len(train)), y_all)):\n        fold_of[va] = f\n    tr_idx = np.where((fold_of != cfg[\"fold\"]) & (fold_of != (-1 if cfg[\"exclude_fold\"] is None else cfg[\"exclude_fold\"])))[0]\n    va_idx = np.where(fold_of == cfg[\"fold\"])[0]",
      "why": "Stratified keeps about 303 documents per label in every fold, so per-fold macro-F1 is stable. The fixed order and seed make predictions from different models line up, so they can be combined without leakage.",
      "from": "Beyond the course: scikit-learn <code>StratifiedKFold</code>. The idea of a held-out set: <code>notes/nlp/dlp-lecture-1.md</code> p14–16.",
      "gone": "Without sorting, row order could differ between runs and the folds would not match. Without stratification a fold could be short of one class.",
      "change": "<code>random_state</code> is written into train.py, not taken from the seed, so changing the seed never changes the split. 5 folds = more training data per model but more runs.",
      "alt": "GroupKFold (no groups here); repeated K-fold (more compute).",
      "num": "Teachers: 6,666–6,667 training and 3,333–3,334 held-out documents each (per-model logs). Out-of-fold coverage: 10,000 of 10,000 documents (cell 16).",
      "say": "Stratified means every fold keeps the class mix. The fixed seed means every model gets the same split, so I can combine their out-of-fold predictions safely.",
      "ask": [
       [
        "Why 3 folds for teachers but 5 for students?",
        "Six teachers = one per family per fold, the fewest runs that score every document once per family. Students train on 80% and only need a small split to pick a checkpoint."
       ]
      ]
     },
     {
      "id": "r-noise",
      "t": "Seed and fold noise",
      "k": "result",
      "loc": "Cell 8 · cell 14 intro",
      "sum": "Same recipe, other seed: up to 0.8 points. Same model, other fold: 2 to 3 points.",
      "what": "Development runs measured how much a score moves for reasons other than the recipe.",
      "num": "gte fold 0 seed 42 vs another seed: 0.819 vs 0.810; specter2 with 15% masking: 0.818 (seed 42) vs 0.808 (seed 43); gte fold 0 0.819 vs fold 1 0.787 (author write-up item 6). Two runs of one specter2 config and seed: 0.8156 and 0.8096 (author run notes, 23:30 entry).",
      "warn": "So differences below about half a point between two single runs are only hints. The big effects (windows +2.6, LoRA vs head +1.9, encoder choice 2 to 6 points) are far outside this noise.",
      "say": "One run can move by up to 0.8 points just from the seed, so I don't believe gains smaller than half a point."
     },
     {
      "id": "c-leakage",
      "t": "Leakage precautions",
      "k": "check",
      "loc": "Cell 8 · train.py · cells 13, 16, 20",
      "sum": "Folds fixed before training; test only predicted; one teacher evaluation; no fitted ensemble weights.",
      "what": "Four guards: (1) the split is fixed before any training; (2) test documents are only tokenised and predicted, never trained on, no pseudo-labels; (3) teachers have <code>n_evals=1</code>, so no checkpoint is chosen on the held-out fold; (4) the ensemble is a plain average, nothing fitted on out-of-fold scores.",
      "why": "Each guard closes one way in which the validation score could become optimistic.",
      "from": "Student's own design.",
      "gone": "For example, with 2 teacher evaluations and the best one kept, the checkpoint would be fitted to the fold it is scored on, and 0.8095 would be optimistic.",
      "change": "Fitting class biases or stacking weights would need its own nested validation: tried in development, fitted on four folds and scored on the fifth, none beat the plain average (cell 14, 8.5).",
      "alt": "A separate hold-out set that no choice ever touches (train / validation / test, as in <code>notes/nlp/dlp-lecture-1.md</code> p14–16): cleaner, but it costs those documents for training. Not done; the fitted steps were instead tested on four folds and scored on the fifth (cell 14, 8.5).",
      "say": "Nothing is tuned on the documents I validate on, and no test document ever enters training."
     }
    ]
   },
   {
    "id": "s08-models",
    "t": "8 · Model selection",
    "k": "stage",
    "loc": "Cell 9 (markdown)",
    "sum": "13 encoders compared with one recipe; science and ModernBERT-embedding encoders won; two families used.",
    "what": "A table of 13 encoder-only checkpoints, all trained with the same LoRA recipe and time budget on fold 0, then the reason for using two families, then the six encoders used (name, checkpoint, parameters, input window, role).",
    "why": "The pretrained checkpoint mattered more than any hyperparameter: 2 to 6 points between the best and the general-purpose encoders. Choosing by one shared recipe makes the comparison fair.",
    "from": "The student's own experiments (author write-up section 6; author write-up item 2). Encoder-only models and the BERT family in the course: <code>notes/nlp/dlp-lecture-3.md</code> p7–13.",
    "gone": "The choice of encoders would look arbitrary.",
    "change": "A general encoder (bge, e5, DeBERTa-v3) would cost 2 to 6 points under the same budget.",
    "alt": "Longer budgets for the slow general models: ModernBERT-base and DeBERTa-v3 were still improving when the budget ended, so this ranking is for this dataset and budget only (the notebook says so).",
    "num": "gte-modernbert 0.812–0.819; allenai-specter 0.815; scincl 0.814; specter2 0.813; scibert 0.813; granite 0.810–0.814; nomic modernbert-embed 0.809; cs_roberta 0.803; bge 0.796; ModernBERT-base 0.795; e5 0.793; gte-base 0.788; deberta-v3 0.757 (cell 9 table, fold 0).",
    "say": "I compared thirteen encoders with one recipe. Encoders pretrained on scientific papers, and ModernBERT models trained as embedding models, were the best, so I kept six of them in two families.",
    "ask": [
     [
      "Why encoder-only models?",
      "This is classification: the encoder reads the whole window in both directions. The rules also limit models to encoder-only, about 200M parameters."
     ],
     [
      "Why not DeBERTa-v3, which is strong elsewhere?",
      "0.757 under this budget; it was still improving and is slow (15 documents per second), so it did not fit the time budget."
     ]
    ],
    "c": [
     {
      "id": "r-13-encoders",
      "t": "13 checkpoints, one recipe",
      "k": "result",
      "loc": "Cell 9 table",
      "sum": "Science-text and embedding-pretrained encoders: 0.81–0.82; general ones: 0.76–0.80 (fold 0).",
      "what": "Same LoRA recipe, same learning rate, 40 training minutes for 512-token models and 60–70 for 1,024-token models, fold 0 held out.",
      "num": "See the stage card. Development runs, one per checkpoint (two or three for gte and granite).",
      "warn": "Single runs on one fold; seed noise is up to 0.8 points, so the order inside the top group (0.810–0.819) is not reliable. The gap to the general encoders is.",
      "say": "The top six were all within a point of each other; the general-purpose encoders were 2 to 6 points lower."
     },
     {
      "id": "d-two-families",
      "t": "Two families, equal weight",
      "k": "decision",
      "loc": "Cell 9 · cell 16 held_out · cell 20",
      "sum": "1,024-token ModernBERT encoders and 512-token science encoders make different mistakes.",
      "what": "The six encoders form two families that read a document differently. Every average in the notebook gives each family half the weight, whatever the number of models in it.",
      "why": "On five-fold out-of-fold predictions in development: single encoders 0.802–0.805, four science encoders 0.813, two long-context encoders 0.810, all six with equal family weight 0.821. The gain comes from combining the families, not from more models of one kind.",
      "from": "The student's own experiments (author write-up item 7; author run notes).",
      "gone": "One family only: about 1 point lower (0.810 or 0.813 vs 0.821). In this run: 0.7964 or 0.8004 vs 0.8095.",
      "change": "Family weights from 0.3 to 0.7 were tried, fitted on four folds and scored on the fifth: 0.5 was best (other weights 0.818–0.819 vs 0.821, author run notes).",
      "alt": "Equal weight per model (the four science models would then get 2/3 of the vote). A third family (e5, cs_roberta) lowered the ensemble (0.8202 → 0.8189 on 4,000 documents).",
      "num": "This run, out-of-fold: 1,024-token family 0.7964, science family 0.8004, both 0.8095 (cell 16).",
      "say": "The two families read documents differently and make different mistakes, so together they gain about a point. Each family gets half the vote.",
      "ask": [
       [
        "Why weight per family, not per model?",
        "Otherwise four science students would outvote two long-context students 2 to 1, and the family with more members would dominate. 0.5 was also the best weight when tested."
       ]
      ],
      "c": [
       {
        "id": "mdl-long",
        "t": "Long-context family (1,024 tokens)",
        "k": "model",
        "loc": "Cell 9 · cell 13 ENCODERS",
        "sum": "gte-modernbert-base and granite-embedding-english-r2: ModernBERT, 22 layers, 149.6M params.",
        "what": "Two ModernBERT-based embedding models. 22 layers, width 768, rotary positions (pretrained up to 8,192 tokens), byte-level BPE tokenizer, fused Wqkv attention and a GLU feed-forward. Read 1,024 tokens per window; pooled from [CLS] (<code>pooling=\"cls\"</code>).",
        "code": "    \"gte\":      dict(model=\"Alibaba-NLP/gte-modernbert-base\",          max_len=1024, pooling=\"cls\",  epochs=8),\n    \"granite\":  dict(model=\"ibm-granite/granite-embedding-english-r2\", max_len=1024, pooling=\"cls\",  epochs=8),",
        "why": "They read 1,024 tokens at once and were the strongest single models (gte 0.812–0.819).",
        "from": "Checkpoints from the Hugging Face Hub; ModernBERT architecture facts: Beyond the course.",
        "gone": "Losing this family costs about a point of ensemble macro-F1 (0.8095 → 0.8004 in this run).",
        "change": "1,536 tokens instead of 1,024: gte 0.8057 vs 0.8154 (fewer documents in the same time, author write-up).",
        "alt": "ModernBERT-base itself (0.795 at 1,024 tokens, fold 0, cell 14); gte-base-en-v1.5 needed remote code and crashed, so it was dropped (author notes A). Sparse-attention long models such as Longformer (Beyond the course): not tested.",
        "num": "149.6M parameters, 3.98M trainable (2.66%), 88 LoRA targets, about 8.8 documents per second, peak memory 6.9 GB (per-model logs, metrics.json).",
        "say": "gte and granite are ModernBERT embedding models that read 1,024 tokens at once."
       },
       {
        "id": "mdl-science",
        "t": "Science family (512 tokens)",
        "k": "model",
        "loc": "Cell 9 · cell 13 ENCODERS",
        "sum": "specter2, scibert, scincl, allenai-specter: BERT-base on science text, 109.9M params.",
        "what": "Four BERT-base encoders pretrained on scientific papers (SciBERT) or further trained on citation links (SPECTER, SPECTER2, SciNCL). 12 layers, width 768, 512 learned positions, WordPiece SciBERT vocabulary (lower-cased). The BERT pooler ([CLS] → dense → tanh) feeds the classifier.",
        "code": "    \"specter2\": dict(model=\"allenai/specter2_base\",                    max_len=512,  pooling=\"mean\", epochs=40),\n    \"scibert\":  dict(model=\"allenai/scibert_scivocab_uncased\",         max_len=512,  pooling=\"mean\", epochs=40),\n    \"scincl\":   dict(model=\"malteos/scincl\",                           max_len=512,  pooling=\"mean\", epochs=40),\n    \"specter\":  dict(model=\"sentence-transformers/allenai-specter\",    max_len=512,  pooling=\"mean\", epochs=40),",
        "why": "Their pretraining text is the same kind as the task's, so LoRA adapts them fast: 0.813–0.815 on fold 0 in 25–40 minutes.",
        "from": "Checkpoints from the Hugging Face Hub. BERT and WordPiece in the course: <code>notes/nlp/dlp-lecture-3.md</code> p8–9; <code>notes/nlp/dlp-lecture-2.md</code> p34–39.",
        "gone": "Losing this family costs about a point (0.8095 → 0.7964 in this run).",
        "change": "Their limit of 512 positions cannot be raised: there is no position vector for token 513.",
        "alt": "General-purpose encoders of the same size were 2 to 6 points lower in the same time: bge 0.796, e5 0.793, DeBERTa-v3 0.757 (author notes A). Larger, BERT-large-size models: not tested; slower, so fewer epochs in the budget.",
        "num": "109.9M parameters, 3,253,259 trainable (2.96%), 72 LoRA targets, about 33 documents per second, peak memory 4.8 GB (metrics.json).",
        "warn": "<code>pooling=\"mean\"</code> in ENCODERS has no effect on these four models: BERT has no <code>classifier_pooling</code> option and always uses its pooler.",
        "say": "The science family are BERT models pretrained on scientific papers; they read 512 tokens and are about four times faster than the long-context models."
       }
      ]
     }
    ]
   },
   {
    "id": "s09-lora-plan",
    "t": "9 · LoRA fine-tuning plan",
    "k": "stage",
    "loc": "Cell 10 (markdown)",
    "sum": "Why LoRA and the full recipe table: r 16, α 32, dropout 0.1, all linears, head in full, lr 3e-4, time budget.",
    "what": "Explains LoRA (frozen weights + a low-rank update per linear layer, about 3% of the parameters) and lists the shared configuration with how each value was chosen: compared in section 8, or held fixed. It also explains that the schedule is tied to a time budget, and what one call of train.py does.",
    "why": "It separates values that were tested (rank, PEFT method, learning rate, training length) from values held fixed (alpha, dropout, targets, optimiser, schedule, batch, loss, precision). That is honest and easy to defend.",
    "from": "LoRA in the course: <code>notes/nlp/dlp-lecture-4.md</code> p11, p23, p25; <code>notes/notebooks/hf-repo/task-specific-finetuning-lora.md</code> cells 37–39; <code>notes/notebooks/hf-repo/contpretrain-peft-quantize.md</code> cells 66–68 (r 16, α 32, q/v).",
    "gone": "No effect on the run (markdown).",
    "change": "Not applicable (text). See the train.py LoRA nodes for measured changes.",
    "alt": "Full fine-tuning, head-only training, DoRA, QLoRA (compared in cell 14, 8.2).",
    "num": "Trainable 3.25M of 109.9M (2.96%) for the 512-token encoders and 3.98M of 149.6M (2.66%) for the 1,024-token encoders (cell 10, matched by every model log).",
    "warn": "The table says the batch is \"set by T4 memory\". The measured peak was 4.8 GB (512 models) and 6.9 GB (1,024 models) of 14.6 GB, so 8,192 tokens is a safe cap, not the memory limit.",
    "say": "LoRA freezes the pretrained weights and learns a small low-rank update for each linear layer, about 3% of the weights. The new classification head is trained in full.",
    "ask": [
     [
      "Which settings were tuned and which were held fixed?",
      "Tuned: PEFT method, rank, learning rate, training length, window strategy. Fixed: alpha = 2r, dropout 0.1, all linear targets, AdamW with weight decay 0.01, clipping 1.0, 6% warm-up + cosine, 8,192-token batches, smoothing 0.05, fp16."
     ]
    ],
    "c": [
     {
      "id": "d-why-lora",
      "t": "Why LoRA (not full, not head-only)",
      "k": "decision",
      "loc": "Cell 10 · cell 14 §8.2",
      "sum": "LoRA 0.8112 vs head-only 0.7922 vs DoRA 0.8009 in the same 20 minutes; 3% of the weights train.",
      "what": "LoRA adds a trainable B·A next to each frozen linear layer; only those and the head train.",
      "why": "Faster per step and lighter than full fine-tuning, so 12 models fit one T4 session. Training only the head leaves the encoder's features unchanged, which is not enough for this task.",
      "from": "Course: <code>notes/nlp/dlp-lecture-4.md</code> p11 (PEFT: LoRA, QLoRA, AdaLoRA); head-only training in <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 29; LoRA in <code>notes/notebooks/hf-repo/task-specific-finetuning-lora.md</code> cells 37–39. Measurements: student's own (author write-up).",
      "gone": "Head only: 0.7922, 1.9 points lower (specter2, 20 min).",
      "change": "DoRA: 0.8009, about twice as slow per step, so it saw half the data. QLoRA: the 4-bit model's head could not be trained, so it is not in the comparison. Full fine-tuning: not tested.",
      "alt": "Full fine-tuning (not tested; slower and needs about 20× more optimiser memory); adapters, prefix tuning (Beyond the course).",
      "num": "specter2, 20 minutes, rank 16: head only 0.7922; DoRA 0.8009; LoRA 0.8112 (cell 14, 8.2).",
      "say": "LoRA beat head-only training by 1.9 points and DoRA by 1 point in the same time, and it trains only about 3% of the weights.",
      "ask": [
       [
        "Why not full fine-tuning?",
        "Not tested. LoRA trains 3% of the weights, so it is faster and lighter, and it already beat head-only by 1.9 points; 12 models had to fit one T4 session."
       ],
       [
        "Why did DoRA lose?",
        "It was about twice as slow per step, so in the same 20 minutes it saw half the documents."
       ]
      ]
     }
    ]
   },
   {
    "id": "s10-trainpy",
    "t": "10 · train.py (%%writefile, 619 lines)",
    "k": "stage",
    "loc": "Cell 11",
    "sum": "Writes the training script: one call trains one encoder on one fold, scores it, predicts test.",
    "what": "<code>%%writefile train.py</code> saves a 618-line Python script (the cell has 619 lines with the magic). It holds DEFAULTS, the data and window helpers, and <code>main()</code>: data and folds, tokenise once, model + LoRA, a time-driven training loop with fp16, evaluation with best-checkpoint restore, and the outputs (val/test probabilities, metrics.json, submission.csv). The notebook calls it 12 times.",
    "why": "A separate script run as a fresh process per model frees all GPU memory between models, isolates crashes, gives each model its own log, and is exactly the script used for every ablation.",
    "from": "Student's own code. Course parts inside it: Auto classes and a classification head (<code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cells 19, 29), LoRA (<code>notes/notebooks/hf-repo/task-specific-finetuning-lora.md</code> cells 37–39), tokenizers (<code>notes/nlp/dlp-lecture-2.md</code>), mixed precision (<code>notes/notebooks/hf-repo/pretraining-gpt.md</code> cells 70–71), a PyTorch training loop (the week-5 lecture notebook, cell 18).",
    "gone": "Nothing could be trained; cells 13 and 19 call <code>python train.py</code>.",
    "change": "The same script with other JSON produced every ablation in section 8.",
    "alt": "The course's <code>Trainer</code> (<code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 36). A hand-written loop was needed for the time-driven schedule, token-budget batches, window averaging and soft targets.",
    "num": "Identical to the train.py of the uploaded multi-session notebook (619-line cell, compared 19 Dec, author notes).",
    "say": "This cell writes a script, train.py. One run trains one model on one fold, scores the held-out part, and saves the predictions. I run it 12 times from the notebook.",
    "ask": [
     [
      "Why not use the Hugging Face Trainer like the course?",
      "I needed a schedule tied to a time budget, batches capped by tokens, several windows per document at inference and soft targets for distillation. A short custom loop does all four."
     ],
     [
      "Why a separate process per model?",
      "A fresh process frees all GPU memory, a crash or hang in one model cannot stop the rest, and each model has its own log."
     ]
    ],
    "c": [
     {
      "id": "tp-docstring",
      "t": "Script header & pipeline",
      "k": "step",
      "loc": "Cell 11 · train.py L1–21",
      "sum": "One call = one model on one fold: load, tokenise once, LoRA, train, evaluate, write outputs.",
      "what": "The docstring states the contract: <code>python train.py '&lt;json config&gt;'</code>, keys override DEFAULTS, and the six pipeline steps. <code>T0</code> starts the clock for the log timestamps.",
      "code": "\"\"\"NPPE-1: long-document classification with PEFT.\n\nOne call of this script = one model trained on one fold, then scored on the\nheld-out fold and (optionally) used to predict the test set.\n\nUsage:  python train.py '<json config>'     (keys override DEFAULTS below)\n\nPipeline\n  1. load train.csv / test.csv, map labels to 0..K-1, make a fixed stratified K-fold split\n  2. tokenise every document once, sentence by sentence (cached)\n  3. load a pretrained encoder + classification head, wrap it with LoRA (PEFT)\n  4. train with fp16, a time-based cosine schedule and length-bucketed batches\n  5. evaluate macro-F1 on the held-out fold several times, keep the best adapter\n  6. write val/test probabilities, metrics.json and a submission csv\n\"\"\"\nimport os, sys, json, time, math, random, glob, re, pickle\n...\nT0 = time.time()",
      "why": "A self-contained script per model can be run as a fresh process, logged on its own and reused for every ablation.",
      "from": "Student's own design (author notes, cell 11).",
      "gone": "Not applicable (documentation and imports).",
      "change": "Not applicable.",
      "alt": "Hugging Face <code>Trainer</code> inside the notebook, as the course does (<code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 36). It needs custom code for the time budget, token-budget batches and window averaging.",
      "say": "One run of train.py trains one model on one fold: it trains, scores the held-out part and saves the predictions."
     },
     {
      "id": "tp-defaults",
      "t": "DEFAULTS (50 settings)",
      "k": "config",
      "loc": "Cell 11 · train.py L23–60",
      "sum": "Every setting of a run with its default; a run passes JSON that overrides only what differs.",
      "what": "<code>cfg = dict(DEFAULTS); cfg.update(json.loads(sys.argv[1]))</code>. The notebook builds 12 such JSON configs (COMMON + ENCODERS + make_config) and saves them in <code>run_configs.json</code>; each run also saves its full config in <code>metrics.json</code>. Many switches are 0 / False / []: experiments that were tested and turned off.",
      "code": "DEFAULTS = dict(\n    exp=\"exp\",                              # run name (output sub-folder)\n    model=\"answerdotai/ModernBERT-base\",    # any encoder-only checkpoint <= ~200M params\n    pooling=\"mean\",                         # ModernBERT only: \"mean\" or \"cls\"\n    max_len=1024,                           # tokens fed to the model, special tokens included\n    crop=\"random\",                          # long docs: \"random\" window | \"head\" | \"headtail\"\n...\n    shuffle_sent=0.5,                       # prob. of shuffling sentence order (train only)\n    n_folds=5, fold=0, seed=42,\n...\n    epochs=4,                               # upper bound on passes over the data\n    train_min=60.0,                         # pure training-time budget in minutes\n    n_evals=4,                              # evaluations spread evenly over training\n    lr=3e-4, head_lr=None, wd=0.01, warmup=0.06,\n    max_tokens=8192, bs=32,                 # batch = as many docs as fit in max_tokens (<= bs)\n    eval_max_tokens=49152, eval_bs=96,\n    fp16=True, grad_clip=1.0,\n    peft=\"lora\",                            # lora | dora | qlora | head | full\n    r=16, alpha=None, dropout=0.1,          # alpha defaults to 2*r\n    label_smoothing=0.05, class_weight=False,\n    soft_labels=None,                       # .npy of teacher probabilities for every training doc (id-sorted)\n    soft_alpha=0.5,                         # weight of the teacher probabilities in the training target",
      "why": "Nothing is hidden: one dictionary documents every choice, and switched-off experiments show what was tested.",
      "gone": "Deleting a key that the code reads crashes the run with a KeyError (except alpha and head_lr, which have computed defaults).",
      "change": "DEFAULTS is the early starting recipe; cell 13 overrides the model-specific parts.",
      "alt": "A <code>TrainingArguments</code>-style settings object, as in the course (pretraining-gpt cell 71), or a config file per run (Beyond the course). Same effect; one dictionary in one cell is easiest to show.",
      "warn": "Many defaults differ from the final values (model, max_len, n_folds, epochs, train_min, n_evals): always quote the values from COMMON / ENCODERS / make_config.",
      "say": "Every run is one JSON config on top of these defaults. The switches set to zero are things I tested on a held-out fold and turned off, because none beat the seed noise of about half a point.",
      "c": [
       {
        "id": "g-ident",
        "t": "Run identity, model and I/O",
        "k": "config",
        "loc": "Cell 11 · train.py L24–27, L57–59",
        "sum": "Run name, checkpoint, pooling, input length, remote code, test prediction and paths.",
        "what": "The settings that say which model a run trains, how long its input is, and where its files go.",
        "code": "    exp=\"exp\",                              # run name (output sub-folder)\n    model=\"answerdotai/ModernBERT-base\",    # any encoder-only checkpoint <= ~200M params\n    pooling=\"mean\",                         # ModernBERT only: \"mean\" or \"cls\"\n    max_len=1024,                           # tokens fed to the model, special tokens included\n...\n    trust_remote_code=False,                # True for encoders whose model class lives in their repo\n    predict_test=True, test_limit=0,        # test_limit > 0: predict only the first N test docs (smoke test)\n    data_dir=None, out_dir=None, cache_dir=\"/tmp/nppe_cache\",",
        "why": "Every run is one JSON on top of these defaults, so a run lists only what differs.",
        "gone": "A key that no run passes and that the code reads crashes the run with a KeyError.",
        "change": "Per-model values come from <code>ENCODERS</code> and <code>make_config</code> in cell 13.",
        "alt": "Pass every value in each run's JSON, with no defaults: longer configs, nothing implicit. Not needed: each run logs its full merged config at the start.",
        "c": [
         {
          "id": "cf-exp-remote",
          "t": "exp · trust_remote_code",
          "k": "config",
          "loc": "Cell 11 · train.py L24, L57, L220, L279",
          "sum": "exp names the output folder out/&lt;exp&gt;/; remote code stays off for all six models.",
          "what": "<code>exp</code> becomes the folder for <code>val_probs.npy</code>, <code>val_pred.csv</code>, <code>metrics.json</code>, <code>test_probs.npy</code> and <code>submission.csv</code>. <code>trust_remote_code=True</code> would let Transformers run Python code shipped in the model's repo.",
          "code": "    exp=\"exp\",                              # run name (output sub-folder)\n...\n    trust_remote_code=False,                # True for encoders whose model class lives in their repo\n...\n    out_dir = os.path.join(out_root, cfg[\"exp\"])\n...\n    trc = dict(trust_remote_code=True) if cfg[\"trust_remote_code\"] else {}   # encoders that ship their own model code",
          "why": "Unique names keep the 12 runs' outputs apart (built by make_config, e.g. <code>teacher_gte_fold0</code>). Remote code is a security and reproducibility risk, and none of the six models needs it (BERT and ModernBERT are built into Transformers).",
          "from": "Student's own convention; <code>trust_remote_code</code> is a Transformers argument.",
          "gone": "Two runs with one name would overwrite each other's predictions, and the ensemble would silently read the wrong files.",
          "change": "<code>trust_remote_code=True</code> was needed for gte-base-en-v1.5, which then crashed inside its own embedding code, so that model was dropped (author notes A).",
          "alt": "A timestamp in the folder name would also prevent collisions; not needed, make_config builds unique names. For a model that needs remote code, pin the code version (Beyond the course).",
          "say": "exp is just the run's folder name; every run has a unique one. Remote code is off: my models don't need it."
         },
         {
          "id": "cf-model",
          "t": "model (checkpoint)",
          "k": "config",
          "loc": "Cell 11 · train.py L25, L280, L305, L317",
          "sum": "Hugging Face checkpoint loaded with AutoTokenizer and AutoModelForSequenceClassification.",
          "what": "The Auto classes read the checkpoint's <code>config.json</code> and build the right class (<code>BertForSequenceClassification</code> or <code>ModernBertForSequenceClassification</code>) with a new 11-class head (<code>num_labels=K</code>). The default ModernBERT-base is overridden for every run.",
          "code": "    model=\"answerdotai/ModernBERT-base\",    # any encoder-only checkpoint <= ~200M params\n...\n    tok = AutoTokenizer.from_pretrained(cfg[\"model\"], **trc)\n...\n    config = AutoConfig.from_pretrained(cfg[\"model\"], num_labels=K, **trc)\n...\n    model = AutoModelForSequenceClassification.from_pretrained(cfg[\"model\"], config=config, **kwargs, **trc)",
          "why": "One script works for any encoder; the notebook passes six checkpoints in two families.",
          "from": "Auto classes in the course: <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 19 (<code>AutoModelForSequenceClassification.from_pretrained(model_id, num_labels=2)</code>).",
          "gone": "No model to train.",
          "change": "13 checkpoints were compared with this recipe: 0.757 (DeBERTa-v3) to 0.819 (gte-modernbert) on fold 0 (cell 9).",
          "alt": "A decoder LLM with a classification head, as in the course (Llama-3.2-1B with <code>AutoModelForSequenceClassification</code>, <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 19): not tested; about 10× bigger, so far fewer documents per second on a T4.",
          "num": "Final: gte-modernbert-base, granite-embedding-english-r2, specter2_base, scibert_scivocab_uncased, scincl, allenai-specter.",
          "say": "Any encoder works through the Auto classes; they add a new classification head with 11 outputs."
         },
         {
          "id": "cf-pooling",
          "t": "pooling",
          "k": "config",
          "loc": "Cell 11 · train.py L26, L305–309",
          "sum": "ModernBERT only: cls or mean pooling; reference_compile switched off. BERT ignores it.",
          "what": "Sets <code>config.classifier_pooling</code> only if the config has that attribute, which only ModernBERT has. Final: <code>\"cls\"</code> for gte and granite. Also sets <code>reference_compile = False</code>, which turns off ModernBERT's <code>torch.compile</code> path.",
          "code": "    pooling=\"mean\",                         # ModernBERT only: \"mean\" or \"cls\"\n...\n    config = AutoConfig.from_pretrained(cfg[\"model\"], num_labels=K, **trc)\n    if hasattr(config, \"classifier_pooling\"):\n        config.classifier_pooling = cfg[\"pooling\"]\n    if hasattr(config, \"reference_compile\"):\n        config.reference_compile = False",
          "why": "gte and granite are embedding models whose cards build the sentence vector from [CLS], so cls matches their pretraining. The compile path is slow to start and was fragile on Kaggle.",
          "from": "Beyond the course: the models' own cards (author notes A). No mean-vs-cls test was run.",
          "gone": "ModernBERT would use its config default pooling; not tested.",
          "change": "<code>\"mean\"</code> averages all non-padding token vectors; a sound alternative, not tested here.",
          "alt": "Mean pooling for gte and granite: not tested. A learned attention pooling over tokens (Beyond the course): not tested.",
          "warn": "The four BERT models get <code>pooling=\"mean\"</code> from ENCODERS, but it has no effect: BERT always uses its pooler ([CLS] → dense → tanh). Say so if asked.",
          "say": "For gte and granite I pool from [CLS], as they were trained. The BERT models always use their own [CLS] pooler, so this setting doesn't touch them."
         },
         {
          "id": "cf-max-len",
          "t": "max_len (512 / 1,024)",
          "k": "config",
          "loc": "Cell 11 · train.py L27, L288",
          "sum": "Tokens per window including [CLS] and [SEP]; the text window is L = max_len − 2.",
          "what": "<code>L = max_len − 2</code> is the window of text tokens; <code>collate</code> adds [CLS] and [SEP]. Final: 1,024 for gte and granite, 512 for the science models.",
          "code": "    max_len=1024,                           # tokens fed to the model, special tokens included\n...\n    L = cfg[\"max_len\"] - 2                       # room for [CLS] and [SEP]",
          "why": "BERT models have 512 learned position embeddings, a hard limit. ModernBERT can read 8,192, but attention cost grows with length, so fewer documents fit the time budget.",
          "from": "Truncation and max_length in the course: <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 12; attention <code>notes/nlp/dlp-lecture-3.md</code> p29–31.",
          "gone": "A BERT model fed more than 512 tokens crashes: there is no position vector for token 513.",
          "change": "ModernBERT-base 512 / 1,024 / 1,536 → 0.790 / 0.795 / 0.792; gte 1,024 vs 1,536 → 0.8154 vs 0.8057 (8 vs 6 documents per second, author write-up).",
          "alt": "Shorter windows (256 tokens): not tested; more windows per document and less context each. Longformer-style sparse attention (Beyond the course): not tested.",
          "say": "1,024 was the sweet spot for ModernBERT: longer windows read more per step but fit fewer epochs and scored a point lower."
         },
         {
          "id": "cf-predict-paths",
          "t": "predict_test · data/out/cache dirs",
          "k": "config",
          "loc": "Cell 11 · train.py L58–59, L282–284, L563–569",
          "sum": "Teachers skip the test set; paths are found, not hard-coded; tokens cached per model.",
          "what": "<code>predict_test</code>: False for teachers, True for students. <code>test_limit</code> > 0 predicts only the first N test documents (smoke test). <code>data_dir=None</code> lets <code>find_file</code> search standard folders; <code>out_dir=None</code> means <code>/kaggle/working/out</code>; <code>cache_dir</code> holds the tokenised documents per model.",
          "code": "    predict_test=True, test_limit=0,        # test_limit > 0: predict only the first N test docs (smoke test)\n    data_dir=None, out_dir=None, cache_dir=\"/tmp/nppe_cache\",\n...\n    tr_docs_all = tokenize_docs(train[\"text\"].tolist(), tok, os.path.join(cfg[\"cache_dir\"], f\"{tag}_train.pkl\"))\n    te_docs = tokenize_docs(test[\"text\"].tolist(), tok, os.path.join(cfg[\"cache_dir\"], f\"{tag}_test.pkl\")) \\\n        if cfg[\"predict_test\"] else []\n...\n    if cfg[\"predict_test\"]:\n        t = time.time()\n        pt = predict(te_docs)\n        assert len(pt) == len(test), f\"{len(pt)} test predictions for {len(test)} ids\"\n        np.save(os.path.join(out_dir, \"test_probs.npy\"), pt)\n        pd.DataFrame(dict(id=test[\"id\"].values, label=[classes[i] for i in pt.argmax(1)])\n                     ).to_csv(os.path.join(out_dir, \"submission.csv\"), index=False)",
          "why": "Teachers only need their out-of-fold probabilities, so skipping the 3,300 test documents saves about 4 minutes per long-context teacher. The cache lets the teacher and student of one encoder tokenise once.",
          "from": "Student's own housekeeping (author notes J).",
          "gone": "Without the cache every run re-tokenises 10,000 documents (about 40–50 s per run in the logs).",
          "change": "<code>predict_test=True</code> for teachers would add a test pass (about 95 s for a science model, 250 s for a long one, from the students' <code>test_predict_s</code>) with no use in this notebook.",
          "alt": "Teachers could also predict the test set and join the ensemble: not done; each is about 0.7 points weaker than a student (leak-free test) and it adds 95–250 s per model. Hard-coded Kaggle paths would also work, but only on Kaggle.",
          "num": "teacher_gte_fold1 logged its token percentiles at 9 s (cache hit) against 49 s for teacher_gte_fold0 (per-model logs).",
          "say": "Teachers don't predict the test set; only students vote on it. Paths are found by search, and tokenisation is cached per model."
         }
        ]
       },
       {
        "id": "g-train-view",
        "t": "Training view of long documents",
        "k": "config",
        "loc": "Cell 11 · train.py L28, L32, L39",
        "sum": "How a long document becomes one training example: random window, sentence shuffle, one window.",
        "what": "Three settings shape the training view: <code>crop</code>, <code>shuffle_sent</code> and <code>train_windows</code>. They are used by <code>train_crop</code> and <code>train_views</code>.",
        "code": "    crop=\"random\",                          # long docs: \"random\" window | \"head\" | \"headtail\"\n...\n    train_windows=1,                        # >1: train on this many windows per doc, logits averaged\n...\n    shuffle_sent=0.5,                       # prob. of shuffling sentence order (train only)",
        "why": "Documents are about 1,200 tokens; the model reads 510 or 1,022. The training view decides which part the model learns from each time.",
        "gone": "See each setting.",
        "change": "The biggest single gain of the project is here: random windows + averaged inference windows, +2.6 points over truncation.",
        "alt": "A hierarchical model that encodes every window and combines them with a learned layer (\"learned pooling over windows\", author notes): not tested. Pick key sentences first (Beyond the course): not tested.",
        "c": [
         {
          "id": "cf-crop",
          "t": "crop = \"random\"",
          "k": "config",
          "loc": "Cell 11 · train.py L28, L133–139 (train_crop) · L170–174 (eval_windows)",
          "sum": "Random window in training, evenly spaced windows at inference; head / headtail are baselines.",
          "what": "In training: <code>\"random\"</code> = one random contiguous window, new each time; <code>\"head\"</code> = first L tokens; <code>\"headtail\"</code> = first L/2 + last L/2. At inference \"random\" means evenly spaced windows; head and headtail give one window.",
          "code": "    crop=\"random\",                          # long docs: \"random\" window | \"head\" | \"headtail\"\n...\n    if crop == \"head\":\n        return ids[:L]\n    if crop == \"headtail\":\n        h = L // 2\n        return np.concatenate([ids[:h], ids[n - (L - h):]])\n    s = rng.randint(0, n - L)\n    return ids[s:s + L]",
          "why": "The category cues are spread through the document. A random window shows the model a different part each epoch (free augmentation), and averaged windows read the whole document at test time.",
          "from": "The student's own ablation (cell 14, 8.1). Truncation in the course: <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 12.",
          "gone": "Plain truncation: the model only ever sees the first ~40% of a document.",
          "change": "specter2, 20 min: head 0.7856; headtail 0.7824; random + averaged windows 0.8112 (+2.6 points, author write-up).",
          "alt": "headtail is the classic long-document trick; it lost here because sentence order is unreliable, so the first and last sentences are not special.",
          "say": "Truncation throws away about 60% of each document. A random window in training plus averaged windows at test time gained 2.6 points, my biggest single gain."
         },
         {
          "id": "cf-shuffle-sent",
          "t": "shuffle_sent = 0.5",
          "k": "config",
          "loc": "Cell 11 · train.py L39, L125–129 (train_crop)",
          "sum": "With probability 0.5, shuffle the sentence order before cutting the training window.",
          "what": "Training only. If the coin says yes and the document has more than one sentence, the sentence order is shuffled, then the sentences are joined and the window is cut.",
          "code": "    shuffle_sent=0.5,                       # prob. of shuffling sentence order (train only)\n...\n    order = None\n    if p_shuffle > 0 and len(sents) > 1 and rng.random() < p_shuffle:\n        order = list(range(len(sents)))\n        rng.shuffle(order)\n    ids = doc_ids(sents, order)",
          "why": "The data description says sentence order is not reliable. A shuffled document is still a valid example of its class, so the window gets a new mix of sentences: free augmentation.",
          "from": "Data observation (the organisers' data description; author notes B).",
          "gone": "Windows are always contiguous original text, so less variety across epochs.",
          "change": "Not tested on its own: every ablation kept 0.5. Range 0 to 1. Be honest about this if asked.",
          "alt": "Other augmentations: mixing sentences of two same-class documents (mix_prob 0.5: 0.810 vs 0.8131, worse) and token masking (null) (author notes C). Back-translation (Beyond the course): not tested.",
          "say": "The organisers said the sentence order isn't reliable, so shuffling it half the time is a safe augmentation."
         },
         {
          "id": "cf-train-windows",
          "t": "train_windows = 1",
          "k": "config",
          "loc": "Cell 11 · train.py L32, L406–407, L494–497",
          "sum": "Windows per document inside the loss; above 1 their logits are averaged. Final: one window.",
          "what": "With k > 1, <code>train_views</code> cuts k windows of one document, they all go through the model, and their logits are averaged per document before the loss.",
          "code": "    train_windows=1,                        # >1: train on this many windows per doc, logits averaged\n...\n    kw = max(1, cfg[\"train_windows\"])                 # tokens a document contributes to a batch\n    tr_lengths = np.minimum(doc_len[tr_idx], kw * L) + 2 * kw\n...\n                if len(flat) > len(b):                # average the window logits of each document\n                    own = torch.tensor([j for j, v in enumerate(views) for _ in v], device=device)\n                    summed = torch.zeros(len(b), K, device=device).index_add_(0, own, logits)\n                    logits = summed / torch.bincount(own, minlength=len(b)).unsqueeze(1)",
          "why": "k windows cost k times the compute: specter2 fell from 31 to 12 documents per second, so far fewer epochs fit the budget.",
          "from": "Student's own experiment (author write-up).",
          "gone": "Not applicable: 1 is the plain recipe.",
          "change": "3 windows: specter2 0.8131 → 0.8056; scibert 0.8125 → 0.8006 (40 min each). Worse.",
          "alt": "One random window per step (final). A hierarchical model over all windows with learned pooling: not tested.",
          "say": "Averaging three windows inside the loss sounded right but cut throughput by 60% and scored about a point lower."
         }
        ]
       },
       {
        "id": "g-infer",
        "t": "Inference windows",
        "k": "config",
        "loc": "Cell 11 · train.py L33, L35–38",
        "sum": "Up to four evenly spaced windows per document; four extra inference variants kept switched off.",
        "what": "<code>tta_windows</code> sets the main prediction; <code>tta_extra</code>, <code>eval_lens</code>, <code>agg_geo</code> and <code>tta_shuffles</code> only score extra variants, saved beside the main outputs.",
        "code": "    tta_windows=4,                          # max evenly spaced windows averaged at inference\n...\n    eval_lens=[],                           # extra inference window lengths to score, e.g. [2048]\n    agg_geo=False,                          # True: also score geometric-mean aggregation over windows\n    tta_shuffles=0,                         # extra sentence-shuffled inference views to average\n    tta_extra=0,                            # >0: also score with this many extra overlapping windows",
        "why": "At test time there is no randomness: the document is covered evenly and the window probabilities are averaged.",
        "gone": "See each setting.",
        "change": "None of the variants beat run-to-run noise, so the main prediction stays the simple one.",
        "alt": "Max over windows instead of the mean: not tested. Other tested variants are in the child nodes; none beat run-to-run noise.",
        "c": [
         {
          "id": "cf-tta-windows",
          "t": "tta_windows = 4",
          "k": "config",
          "loc": "Cell 11 · train.py L33, L175–179 (eval_windows)",
          "sum": "k = min(4, ceil(n / L)) windows starting at linspace(0, n − L, k); probabilities averaged.",
          "what": "The first window starts at token 0 and the last ends at the last token; the others are spread evenly, overlapping if needed. Example: n = 1,240, L = 510 → 3 windows at 0, 365, 730.",
          "code": "    tta_windows=4,                          # max evenly spaced windows averaged at inference\n...\n    k = max(1, min(max_windows, math.ceil(n / L)) + extra)      # extra > 0: denser, overlapping windows\n    if k == 1:\n        return [ids[:L]]\n    starts = np.linspace(0, n - L, k).round().astype(int)\n    return [ids[s:s + L] for s in starts]",
          "why": "4 × 510 = 2,040 tokens covers the 99th percentile (2,026 SciBERT tokens); 4 × 1,022 = 4,088 covers almost every document. So the model reads the whole document.",
          "from": "Student's own design (cell 7, step 4).",
          "gone": "With 1 window inference falls back to the first L tokens: truncation again.",
          "change": "More windows only help documents longer than 4 windows, at linear extra cost. Not tested above 4.",
          "alt": "Two extra overlapping windows (<code>tta_extra</code> 2): specter2 0.8112 → 0.8138, rank-4 model 0.8059 → 0.8022, gte 1,536 0.8057 → 0.8046: neutral to −0.2, for 2 more passes (author notes B).",
          "say": "At test time each document is read in up to four evenly spaced windows and the probabilities are averaged, so the model sees the whole text."
         },
         {
          "id": "cf-infer-variants",
          "t": "Inference variants (all off)",
          "k": "config",
          "loc": "Cell 11 · train.py L35–38, L571–573, L586–589",
          "sum": "tta_extra, eval_lens, agg_geo, tta_shuffles: scored as extras in development, all within noise.",
          "what": "<code>tta_extra</code> adds overlapping windows; <code>eval_lens</code> reads longer inputs (ModernBERT only); <code>agg_geo</code> combines windows by geometric mean; <code>tta_shuffles</code> adds sentence-shuffled copies. Each is saved and scored separately and never replaces the main prediction.",
          "code": "    eval_lens=[],                           # extra inference window lengths to score, e.g. [2048]\n    agg_geo=False,                          # True: also score geometric-mean aggregation over windows\n    tta_shuffles=0,                         # extra sentence-shuffled inference views to average\n    tta_extra=0,                            # >0: also score with this many extra overlapping windows\n...\n    if cfg[\"tta_extra\"] > 0:      # same model, more overlapping windows per document at inference\n        pv2 = predict(va_docs, cfg[\"tta_extra\"])\n        metrics[\"dense_macro_f1\"] = float(f1_score(y_va, pv2.argmax(1), average=\"macro\"))\n...\n        for L2 in cfg[\"eval_lens\"]:           # e.g. 2048: read (almost) every document in one pass\n            pv2 = predict(va_docs, L_eval=L2 - 2)\n            np.save(os.path.join(out_dir, f\"val_probs_L{L2}.npy\"), pv2)\n            metrics[f\"L{L2}_macro_f1\"] = mf1(pv2)",
          "why": "Cheap ideas to test without retraining. The main output stays unchanged, so a variant can never break the submission.",
          "from": "Student's own experiments (author run notes 23:30 entry; author notes B).",
          "gone": "Nothing changes in the final run: all are 0 / False / [].",
          "change": "+2 windows: specter2 0.8112 → 0.8138, rank 4 0.8059 → 0.8022 (neutral). gte (0.8159): 2,048 tokens 0.8132; geometric 0.8188; 3 shuffled views 0.8143. scibert (0.8158): geometric 0.8167, shuffled 0.8165. All within noise.",
          "alt": "Learned pooling over windows (listed as future work in author notes).",
          "say": "Denser windows, longer inputs, a geometric mean and shuffled views were all within noise, so I kept the simple average."
         }
        ]
       },
       {
        "id": "g-regularisers",
        "t": "Regularisers switched off",
        "k": "config",
        "loc": "Cell 11 · train.py L29–31, L34",
        "sum": "EMA, sentence mixing, token masking and snapshot averaging: tested, none beat seed noise.",
        "what": "Models reach about 0.93 macro-F1 on their training documents and 0.80–0.81 held out. These switches were tried to close that gap. All are 0 or False in the final run; the code stays to show what was tested.",
        "code": "    ema=0.0,                                # >0 (e.g. 0.999): evaluate with an EMA of the trainable weights\n    mix_prob=0.0,                           # train only: prob. of mixing sentences of two same-class docs\n    mask_prob=0.0,                          # train only: replace this share of tokens with [MASK]\n...\n    snapshots=False,                        # True: also average the checkpoints of the 2nd half of training",
        "why": "The default values reproduce the plain recipe exactly, so the switches cost nothing when off.",
        "gone": "Deleting them changes nothing in the final run (all off), but the ablation could not be re-run.",
        "change": "Strong dropout 0.3 + smoothing 0.15 + weight decay 0.1 was also tried: mean +0.1 over six encoders (null).",
        "alt": "Other ways to close the 0.93 vs 0.81 gap: more data (not allowed: no external data); a smaller rank (r 4: 0.8059 vs 0.8112, worse); stopping earlier (students' 50% checkpoint was always worse).",
        "c": [
         {
          "id": "f-swap-ema",
          "t": "ema → swap_ema()",
          "k": "func",
          "loc": "Cell 11 · train.py L29, L433–442, L516–520",
          "sum": "Optional moving average of the trainable weights; evaluation would swap it in. Final: off.",
          "what": "If <code>ema</code> > 0 a copy of the trainable weights is updated after each step: e = d·e + (1 − d)·w, with d = min(ema, (1 + step)/(10 + step)). <code>swap_ema()</code> swaps the averaged and raw weights before and after evaluation. With ema = 0 it does nothing.",
          "code": "    ema=0.0,                                # >0 (e.g. 0.999): evaluate with an EMA of the trainable weights\n...\n    # optional exponential moving average of the trainable weights; evaluation and the kept\n    # checkpoint then use the averaged weights (smoother than the last noisy step)\n    train_params = [p for p in model.parameters() if p.requires_grad]\n    ema_params = [p.detach().clone() for p in train_params] if cfg[\"ema\"] > 0 else None\n\n    def swap_ema():\n        if ema_params is not None:\n            with torch.no_grad():\n                for p, e in zip(train_params, ema_params):\n                    tmp = p.detach().clone(); p.copy_(e); e.copy_(tmp)\n...\n                if ema_params is not None:\n                    with torch.no_grad():\n                        d = min(cfg[\"ema\"], (1 + step) / (10 + step))\n                        for p, e in zip(train_params, ema_params):\n                            e.mul_(d).add_(p.detach(), alpha=1 - d)",
          "why": "An averaged copy of the weights is smoother than the last noisy step, which can help held-out scores.",
          "from": "Beyond the course (weight averaging). Tested by the student (author run notes 22:00 entry).",
          "gone": "Nothing changes: it is off.",
          "change": "0.999 on specter2: 0.8122 at the end, 0.8190 at its best evaluation, plain run 0.8131. Null.",
          "alt": "Checkpoint averaging (<code>snapshots</code>), also null.",
          "say": "An averaged copy of the weights should be smoother, but it didn't move the held-out score."
         },
         {
          "id": "f-mixed",
          "t": "mix_prob → mixed()",
          "k": "func",
          "loc": "Cell 11 · train.py L30, L419–431",
          "sum": "Optional: build an example from half the sentences of two same-class documents. Final: off.",
          "what": "With probability <code>mix_prob</code>, document i is replaced by about half its sentences plus about half of a random document of the same class, shuffled. With 0 it returns the document unchanged.",
          "code": "    mix_prob=0.0,                           # train only: prob. of mixing sentences of two same-class docs\n...\n    by_class = {c: np.where(y_tr == c)[0].tolist() for c in range(K)}\n\n    def mixed(i):\n        \"\"\"Regulariser for bag-of-sentence documents: with probability mix_prob, build the training\n        example from about half the sentences of document i and half of another document of the\n        same class, so the model cannot memorise individual documents.\"\"\"\n        if cfg[\"mix_prob\"] > 0 and rng.random() < cfg[\"mix_prob\"]:\n            j = rng.choice(by_class[int(y_tr[i])])\n            s = [x for x in tr_docs[i] if rng.random() < 0.5] + [x for x in tr_docs[j] if rng.random() < 0.5]\n            if s:\n                rng.shuffle(s)\n                return s\n        return tr_docs[i]",
          "why": "Documents behave like bags of sentences, so mixing two same-class documents makes a new plausible example and stops the model memorising single documents.",
          "from": "Student's own idea (author notes C).",
          "gone": "Nothing changes: it is off (and it draws no random number when off).",
          "change": "50%: 0.810 vs plain 0.8131; 100%: 0.792. Worse.",
          "alt": "Token masking, EMA, stronger dropout: all null.",
          "say": "Mixing sentences of two same-class documents made it worse; documents of one class are probably too different."
         },
         {
          "id": "cf-mask-snap",
          "t": "mask_prob · snapshots",
          "k": "config",
          "loc": "Cell 11 · train.py L31, L34, L468–471, L487–488",
          "sum": "Token masking (word dropout) and averaging second-half checkpoints. Both off.",
          "what": "<code>mask_prob</code> replaces that share of training tokens with [MASK]. <code>snapshots=True</code> keeps the predictions of every evaluation from progress 0.49 on and averages them.",
          "code": "    mask_prob=0.0,                          # train only: replace this share of tokens with [MASK]\n...\n    snapshots=False,                        # True: also average the checkpoints of the 2nd half of training\n...\n        if cfg[\"snapshots\"] and progress >= 0.49:     # keep this checkpoint's predictions for averaging\n            snap_val.append(np.log(pv + 1e-9))\n            if cfg[\"predict_test\"]:\n                snap_test.append(np.log(predict(te_docs) + 1e-9))\n...\n                if cfg[\"mask_prob\"] > 0:              # regulariser: hide a random share of the tokens\n                    flat = [np.where(np_rng.random(len(w)) < cfg[\"mask_prob\"], mask_id, w) for w in flat]",
          "why": "Masking is a standard regulariser; snapshot averaging is a cheap ensemble of one run.",
          "from": "Beyond the course (word dropout, checkpoint averaging). Tested by the student (author write-up items 5–6).",
          "gone": "Nothing changes: both are off.",
          "change": "15% masking: 0.8179 with seed 42 but 0.8077 with seed 43; 30%: 0.8108; plain 0.8131. Snapshots: gte 0.8152 vs 0.8159, scibert 0.8106 vs 0.8158.",
          "alt": "Other regularisers tried: EMA 0.999 (0.8122 at the end vs plain 0.8131, null), sentence mixing 50% (0.810, worse), dropout 0.3 + smoothing 0.15 + decay 0.1 (+0.1, null) (author notes C).",
          "warn": "Masking looked like +0.5 once; a second seed lost it. This is the project's lesson about seed noise.",
          "say": "Token masking looked like half a point once, but a second seed lost it. That taught me to repeat runs before believing half a point."
         }
        ]
       },
       {
        "id": "g-folds-time",
        "t": "Folds, time budget, evaluation",
        "k": "config",
        "loc": "Cell 11 · train.py L40–47",
        "sum": "Which fold is held out, the seed, data fractions, and when training stops and is evaluated.",
        "what": "<code>n_folds</code>, <code>fold</code>, <code>seed</code>, <code>exclude_fold</code>, <code>full_fit</code>, <code>subsample</code>, <code>val_subsample</code>, <code>epochs</code>, <code>train_min</code>, <code>n_evals</code>.",
        "code": "    n_folds=5, fold=0, seed=42,\n    exclude_fold=None,                      # also leave this fold out of training (nested validation)\n    full_fit=False,                         # True: train on all 10,000 documents (no held-out score)\n    subsample=1.0,                          # fraction of the training folds used\n    val_subsample=1.0,                      # fraction of the held-out fold scored\n    epochs=4,                               # upper bound on passes over the data\n    train_min=60.0,                         # pure training-time budget in minutes\n    n_evals=4,                              # evaluations spread evenly over training",
        "why": "These settings make the validation clean and make every run finish on time.",
        "gone": "See each setting.",
        "change": "Teachers: 3 folds, 1 evaluation, 40/25 min. Students: 5 folds, 2 evaluations, 60/25 min (cell 13).",
        "alt": "Five folds for teachers too, or fixed epochs instead of a time budget; both would need more time than one T4 session gives for 12 models.",
        "c": [
         {
          "id": "cf-folds",
          "t": "n_folds · fold",
          "k": "config",
          "loc": "Cell 11 · train.py L40, L258–259",
          "sum": "Teachers 3 folds (3,333 held out), students 5 folds (2,000 held out); fold picks the held-out part.",
          "what": "<code>tr_idx</code> = documents not in <code>fold</code> (and not in <code>exclude_fold</code>); <code>va_idx</code> = documents in <code>fold</code>.",
          "code": "    n_folds=5, fold=0, seed=42,\n...\n    tr_idx = np.where((fold_of != cfg[\"fold\"]) & (fold_of != (-1 if cfg[\"exclude_fold\"] is None else cfg[\"exclude_fold\"])))[0]\n    va_idx = np.where(fold_of == cfg[\"fold\"])[0]",
          "why": "3 folds × 2 families = 6 teachers, so every training document is held out by exactly one model of each family. Students use 5 folds so each trains on 80%.",
          "from": "Beyond the course (K-fold). author notes D.",
          "gone": "Default 5 folds for teachers would need 10 teacher runs to cover every document once per family.",
          "change": "Folds differ in difficulty: gte 0.819 on fold 0 vs 0.787 on fold 1. Compare recipes on the same fold; report out-of-fold over all folds.",
          "alt": "5 teacher folds: stage 1 with 12 models on 5 folds (the uploaded notebook's stage 1) reached out-of-fold 0.8135 vs 0.8095 here, with more models and more data per model. A single train/validation split would give no prediction for most training documents.",
          "num": "Teachers: gte f0, gte f1, granite f2, specter2 f0, scibert f1, scincl f2. Students: gte f3, granite f1, specter2 f2, scibert f0, scincl f4, specter f1.",
          "say": "Three folds for teachers so six runs cover every document once per family; five for students so each trains on 80%."
         },
         {
          "id": "cf-seed",
          "t": "seed = 42",
          "k": "config",
          "loc": "Cell 11 · train.py L40, L230, L236, L291",
          "sum": "Seeds Python, NumPy and torch: initialisation, dropout, windows, shuffles, batch order. Not the folds.",
          "what": "<code>random.seed</code>, <code>np.random.seed</code>, <code>torch.manual_seed</code>, plus <code>rng</code> (windows, shuffles, batches) and <code>np_rng</code> (masking).",
          "code": "    n_folds=5, fold=0, seed=42,\n...\n    random.seed(cfg[\"seed\"]); np.random.seed(cfg[\"seed\"]); torch.manual_seed(cfg[\"seed\"])\n...\n    rng = random.Random(cfg[\"seed\"])\n...\n    np_rng = np.random.RandomState(cfg[\"seed\"])",
          "why": "Repeatable runs. The split is deliberately not tied to it: StratifiedKFold has random_state=42 written in, so every run gets the same split whatever its seed.",
          "from": "Standard practice (Beyond the course).",
          "gone": "Runs would not be repeatable.",
          "change": "Two seeds of one recipe differ by up to 0.8 points (gte 0.819 vs 0.810 on fold 0).",
          "alt": "Several seeds per model, averaged (Beyond the course): not done; different encoders already average out much of the seed noise.",
          "say": "The seed changes initialisation and data order, not the split; the split is fixed so predictions line up."
         },
         {
          "id": "cf-exclude-fullfit",
          "t": "exclude_fold · full_fit",
          "k": "config",
          "loc": "Cell 11 · train.py L41–42, L258, L272–273",
          "sum": "exclude_fold: leave a second fold out (leak-free distillation test). full_fit: train on all. Both off.",
          "what": "<code>exclude_fold</code> also removes that fold from training without scoring on it. <code>full_fit=True</code> trains on all 10,000 documents, so the fold score becomes in-sample.",
          "code": "    exclude_fold=None,                      # also leave this fold out of training (nested validation)\n    full_fit=False,                         # True: train on all 10,000 documents (no held-out score)\n...\n    tr_idx = np.where((fold_of != cfg[\"fold\"]) & (fold_of != (-1 if cfg[\"exclude_fold\"] is None else cfg[\"exclude_fold\"])))[0]\n...\n    if cfg[\"full_fit\"]:               # final models: train on every document; the fold score is then\n        tr_idx = np.arange(len(train))   # in-sample and only a sanity check (recipe validated on a fold run)",
          "why": "exclude_fold made the leak-free distillation test possible: teachers that never saw the students' scoring fold. full_fit would lose the out-of-fold predictions that teachers must produce.",
          "from": "Student's own experiments (author notes D; author write-up item 9).",
          "gone": "Nothing changes in the final run (None / False).",
          "change": "Full fit in development (S3): public 0.80984 vs four-fold training (S2) 0.81278. No gain, and no validation score.",
          "alt": "Teachers that never saw any student's check fold would give the students a clean score of their own, but need more teacher runs; not done (the limitation in cell 23).",
          "say": "exclude_fold let me hold a fold out of the teachers too, so my distillation test was not leaky. Training on everything gave no gain and cost me the validation score."
         },
         {
          "id": "f-stratified-take",
          "t": "subsample → stratified_take()",
          "k": "func",
          "loc": "Cell 11 · train.py L43–44, L261–270, L274–276",
          "sum": "Keep a class-stratified fraction of a fold, with fixed seeds 42 / 43. Used only by the smoke test.",
          "what": "For each class it shuffles that class's indices with a fixed RandomState and keeps ceil(frac × count), at least 1. With frac 1.0 it returns the indices unchanged.",
          "code": "    subsample=1.0,                          # fraction of the training folds used\n    val_subsample=1.0,                      # fraction of the held-out fold scored\n...\n    def stratified_take(idx, frac, seed):\n        if frac >= 1.0:\n            return idx\n        r = np.random.RandomState(seed)\n        keep = []\n        for c in range(K):\n            ci = idx[y_all[idx] == c]\n            r.shuffle(ci)\n            keep.append(ci[:max(1, int(math.ceil(frac * len(ci))))])\n        return np.sort(np.concatenate(keep))\n...\n    tr_idx = stratified_take(tr_idx, cfg[\"subsample\"], 42)\n    va_idx = stratified_take(va_idx, cfg[\"val_subsample\"], 43)\n    log(f\"train docs {len(tr_idx)} | val docs {len(va_idx)} | test docs {len(test)} | classes {K}\")",
          "why": "SMOKE runs every cell with subsample 0.1 and val_subsample 0.3 in minutes; stratified sampling keeps all 11 classes present so macro-F1 still works.",
          "from": "Student's own helper (author notes D).",
          "gone": "Nothing changes in the real run (both 1.0); the dry run would be slower.",
          "change": "Smaller fractions = faster dry run, noisier scores. Not used for any reported number.",
          "alt": "Random (unstratified) sampling; could drop a class at small fractions.",
          "say": "Only for a quick dry run of the full pipeline; the real run uses all the data."
         },
         {
          "id": "cf-time-budget",
          "t": "epochs · train_min",
          "k": "config",
          "loc": "Cell 11 · train.py L45–46, L408–409, L477",
          "sum": "Stop when progress = max(docs seen / (epochs × docs), minutes / budget) reaches 1.",
          "what": "Two stop rules in one number. <code>epochs</code> is only an upper bound (8 for long models, 40 for science); the time budget ends training first: teachers 40 / 25 min, students 60 / 25 min.",
          "code": "    epochs=4,                               # upper bound on passes over the data\n    train_min=60.0,                         # pure training-time budget in minutes\n...\n    budget_s = cfg[\"train_min\"] * 60.0\n    target_docs = cfg[\"epochs\"] * len(tr_docs)\n...\n            progress = max(seen / target_docs, train_time / budget_s)",
          "why": "12 models must fit one Kaggle session, and the models run at very different speeds (8.8 vs 33 documents per second). A budget makes each finish on schedule, with the cosine reaching 0 at the end.",
          "from": "Student's own design. Epoch-based training in the course: <code>TrainingArguments</code> (week-7 cell 41, 7 epochs).",
          "gone": "Epochs alone: run time would depend on speed, and the 12 models might not fit one session.",
          "change": "specter2 20 vs 40 min: 0.811 vs 0.813; gte 60 vs 100 min: no gain (cell 14, 8.5).",
          "alt": "Fixed epochs or steps, as in the course Trainer: 7 epochs (week-7 lecture notebook cell 41), <code>max_steps=1000</code> (week-8 lecture notebook cell 46). Then run time depends on model speed.",
          "num": "Epochs reached: long teachers 3.18–3.19, science teachers 7.41–7.43, long students 3.97, science students 6.17–6.18 (metrics.json).",
          "warn": "Time-based means the number of steps depends on the GPU: on faster hardware the model would see more documents in the same minutes. On a T4, the rule's hardware, it is reproducible.",
          "say": "Each model gets a time budget; the cosine schedule ends exactly when the time runs out, so all 12 fit in one T4 session."
         },
         {
          "id": "cf-n-evals",
          "t": "n_evals (teachers 1, students 2)",
          "k": "config",
          "loc": "Cell 11 · train.py L47, L536–541",
          "sum": "Evaluations spread over training; the best is kept. Teachers: one, at the end.",
          "what": "An evaluation runs when progress passes k / n_evals; a final one runs at progress 1 if needed. The best checkpoint (by held-out macro-F1) is restored at the end.",
          "code": "    n_evals=4,                              # evaluations spread evenly over training\n...\n            if progress >= next_eval / cfg[\"n_evals\"]:\n                evaluate(min(progress, 1.0))\n                next_eval += 1\n                run_loss, run_n = 0.0, 0\n    if not history or history[-1][\"progress\"] < 1.0:\n        evaluate(1.0)",
          "why": "Teachers: picking the best of several evaluations on the held-out fold would fit the checkpoint to it and make the out-of-fold score optimistic. With one evaluation nothing is chosen, so 0.8095 is clean.",
          "from": "Student's own design (author notes E).",
          "gone": "Without the final evaluation there would be no held-out predictions to save.",
          "change": "Students: 2 evaluations (50% and 100%); the last was best in every run, +0.8 to +1.9 points between them. Evaluation time is not counted in the training budget.",
          "alt": "Trainer's <code>load_best_model_at_end=True</code> picks the best checkpoint the same way (week-7 lecture notebook cell 41). Early stopping with patience (Beyond the course): not needed, the cosine ends at zero anyway.",
          "num": "Teacher evaluations took 97 s (science) and 256–257 s (long); student ones 58–59 s and 153–155 s (logs).",
          "say": "Teachers are evaluated once, so no checkpoint is picked on the data I validate on."
         }
        ]
       },
       {
        "id": "g-optim",
        "t": "Optimiser, precision, batches",
        "k": "config",
        "loc": "Cell 11 · train.py L48–51",
        "sum": "AdamW 3e-4, weight decay 0.01, 6% warm-up, clipping 1.0, fp16, 8,192-token batches.",
        "what": "The optimisation settings shared by every model (through COMMON in cell 13).",
        "code": "    lr=3e-4, head_lr=None, wd=0.01, warmup=0.06,\n    max_tokens=8192, bs=32,                 # batch = as many docs as fit in max_tokens (<= bs)\n    eval_max_tokens=49152, eval_bs=96,\n    fp16=True, grad_clip=1.0,",
        "why": "A standard, stable recipe for LoRA: a high peak rate for the small adapter, protected by warm-up, clipping and a cosine decay.",
        "gone": "See each setting.",
        "change": "Only the learning rate was compared (cell 14, 8.4); the rest were held fixed.",
        "alt": "The course's <code>TrainingArguments</code> with <code>fp16=True</code> and its default linear schedule (week-7 lecture notebook cell 41). Other optimisers such as Adafactor (Beyond the course): not tested.",
        "c": [
         {
          "id": "cf-lr",
          "t": "lr = 3e-4 · head_lr = None",
          "k": "config",
          "loc": "Cell 11 · train.py L48, L217–218, L353–360",
          "sum": "Peak AdamW rate for adapter and head; two parameter groups, head_lr defaults to lr.",
          "what": "Trainable parameters are split into head (classifier, pooler/head) and body (LoRA) groups, each with its own peak <code>base_lr</code>. <code>head_lr=None</code> becomes <code>lr</code>, so both use 3e-4.",
          "code": "    lr=3e-4, head_lr=None, wd=0.01, warmup=0.06,\n...\n    if cfg[\"head_lr\"] is None:\n        cfg[\"head_lr\"] = cfg[\"lr\"]\n...\n    head_params = [p for n, p in model.named_parameters()\n                   if p.requires_grad and any(part in HEAD for part in n.split(\".\"))]\n    body_params = [p for n, p in model.named_parameters()\n                   if p.requires_grad and not any(part in HEAD for part in n.split(\".\"))]\n    groups = [g for g in (dict(params=body_params, lr=cfg[\"lr\"], base_lr=cfg[\"lr\"]),\n                          dict(params=head_params, lr=cfg[\"head_lr\"], base_lr=cfg[\"head_lr\"]))\n              if g[\"params\"]]\n    opt = torch.optim.AdamW(groups, weight_decay=cfg[\"wd\"])",
          "why": "LoRA's B starts at zero and the adapter is small, so it needs bigger steps than full fine-tuning (about 2e-5 is typical there).",
          "from": "Student's own experiment (author write-up). AdamW is the default optimiser of the course's <code>Trainer</code> (library default, transformers).",
          "gone": "Not applicable: a rate is required.",
          "change": "bge-base 40 min: 5e-5 0.7893; 1e-4 0.7933; 3e-4 0.7963; 1e-3 diverged (0.7159). gte 1e-4 0.8053 vs 3e-4 0.8154; DeBERTa-v3 1e-4 0.7240 vs 3e-4 0.7569.",
          "alt": "A separate, higher head rate (head_lr exists for that); not needed. Head-only training used 1e-3.",
          "say": "3e-4 was best or tied on every backbone; 1e-3 diverged. LoRA needs a higher rate than full fine-tuning."
         },
         {
          "id": "cf-wd-clip",
          "t": "wd = 0.01 · grad_clip = 1.0",
          "k": "config",
          "loc": "Cell 11 · train.py L48, L51, L360, L512–513",
          "sum": "Decoupled weight decay; gradients rescaled so their total L2 norm is at most 1.",
          "what": "AdamW shrinks the weights a little towards zero each step, independently of the gradient. <code>clip_grad_norm_</code> scales all gradients down together when their total norm exceeds 1, keeping their direction.",
          "code": "    lr=3e-4, head_lr=None, wd=0.01, warmup=0.06,\n...\n    fp16=True, grad_clip=1.0,\n...\n    opt = torch.optim.AdamW(groups, weight_decay=cfg[\"wd\"])\n...\n                torch.nn.utils.clip_grad_norm_([p for g in opt.param_groups for p in g[\"params\"]],\n                                               cfg[\"grad_clip\"])",
          "why": "A light brake on the weights, and a safety rail against one bad batch at a high rate in fp16.",
          "from": "Library defaults: transformers <code>TrainingArguments</code> uses <code>max_grad_norm=1.0</code>, behind the course's Trainer cells (e.g. week-7 cell 41). Weight decay 0.01: Beyond the course.",
          "gone": "Without clipping one spike could wreck a run; not tested here.",
          "change": "Weight decay 0.1 (with dropout 0.3 and smoothing 0.15): +0.1 on average, null. Clip value not tested.",
          "alt": "Weight decay 0: not tested. Another clip value (0.5 or 5): not tested; 1.0 is a common default.",
          "warn": "Clipping must come after <code>scaler.unscale_</code>, or it would clip the scaled-up gradients.",
          "say": "A standard light weight decay, and clipping at 1 after unscaling, a safety rail for fp16 at a high rate."
         },
         {
          "id": "cf-warmup",
          "t": "warmup = 0.06 (then cosine)",
          "k": "config",
          "loc": "Cell 11 · train.py L48, L444–447",
          "sum": "First 6% of progress: lr rises linearly from 0; then a cosine down to 0 at progress 1.",
          "what": "lr(p) = 3e-4 × p / 0.06 while p &lt; 0.06; afterwards 3e-4 × ½(1 + cos(π (p − 0.06) / 0.94)). 6% is 1.5 min of a 25-minute run and 3.6 min of a 60-minute run.",
          "code": "    lr=3e-4, head_lr=None, wd=0.01, warmup=0.06,\n...\n    def lr_scale(p):\n        if p < cfg[\"warmup\"]:\n            return p / cfg[\"warmup\"]\n        return 0.5 * (1 + math.cos(math.pi * min(1.0, (p - cfg[\"warmup\"]) / (1 - cfg[\"warmup\"]))))",
          "why": "At step 0 the head is random and AdamW's moment estimates are empty; full-size steps then can throw the model off. Warm-up lets them settle.",
          "from": "Linear warm-up in the course: <code>warmup_steps</code> in week-7 cell 41 (then linear decay). The cosine shape: Beyond the course.",
          "gone": "Full 3e-4 from the first step on a random head: riskier; not tested.",
          "change": "Not ablated. 0.05–0.1 is common.",
          "alt": "Linear decay after warm-up, the Trainer default (week-7 lecture notebook cell 41): not tested. Warm-up in steps (<code>warmup_steps=1000</code> in week-7 lecture notebook cell 41) would not adapt to each model's speed.",
          "num": "Logged lr for specter2 teacher: 8.46e-05 at step 50 (progress 0.02), 3.00e-04 at step 200 (0.07), 1.38e-07 at step 3,050 (0.99).",
          "say": "Six percent linear warm-up, then cosine to zero exactly at the end of the time budget."
         },
         {
          "id": "cf-fp16",
          "t": "fp16 = True",
          "k": "config",
          "loc": "Cell 11 · train.py L51, L318–319, L361–362, L491–493",
          "sum": "fp16 autocast forward, fp32 master weights, GradScaler; T4 has no bf16.",
          "what": "The forward pass runs under <code>torch.autocast(float16)</code>; the weights stay fp32 (<code>model.float()</code>); logits are cast to fp32 before the loss; a <code>GradScaler</code> multiplies the loss so small fp16 gradients don't underflow.",
          "code": "    fp16=True, grad_clip=1.0,\n...\n    if cfg[\"peft\"] != \"qlora\":\n        model = model.float()    # some checkpoints (DeBERTa-v3) are stored in fp16; train in fp32 + autocast\n...\n    use_amp = bool(cfg[\"fp16\"]) and device == \"cuda\"\n    scaler = torch.amp.GradScaler(\"cuda\", enabled=use_amp)\n...\n                with torch.autocast(\"cuda\", dtype=torch.float16, enabled=use_amp):\n                    logits = model(input_ids=ids, attention_mask=att).logits\n                logits = logits.float()",
          "why": "Much faster and lighter than fp32 on a T4, so more epochs fit the budget. bf16 needs Ampere; the T4 (Turing) has none.",
          "from": "Course: fp16 vs bf16 in <code>notes/notebooks/hf-repo/pretraining-gpt.md</code> cells 70–71, 77; <code>fp16=True</code> in week-7 cell 41. The scaler written by hand: PyTorch AMP (Beyond the course).",
          "gone": "fp32 everywhere: slower and more memory, so fewer epochs in the budget; not measured here.",
          "change": "bf16 is not supported on a T4. <code>allow_tf32=True</code> (L231–232) is a no-op on a T4 too; it is there only for faster GPUs.",
          "alt": "fp32 (slower, more memory); bf16 (not on a T4, see pretraining-gpt cells 70–71); an 8-bit base model as in the course (<code>BitsAndBytesConfig</code>, contpretrain-peft-quantize cell 95): not tested; 4-bit QLoRA failed (head untrainable).",
          "say": "fp16 autocast with a GradScaler, because the T4 can't do bf16; the master weights stay fp32."
         },
         {
          "id": "cf-batches",
          "t": "max_tokens 8,192 · bs 32 (+eval)",
          "k": "config",
          "loc": "Cell 11 · train.py L49–50, L387, L407, L475",
          "sum": "Batches capped by padded tokens: 16 windows of 512 or 8 of 1,024; eval cap 49,152 / 96.",
          "what": "<code>make_batches</code> groups documents of similar length; a batch stops growing when (size + 1) × longest > max_tokens or size reaches bs. Inference uses 49,152 tokens / 96 windows.",
          "code": "    max_tokens=8192, bs=32,                 # batch = as many docs as fit in max_tokens (<= bs)\n    eval_max_tokens=49152, eval_bs=96,\n...\n        for b in make_batches(lengths, cfg[\"eval_max_tokens\"], cfg[\"eval_bs\"], False, None):\n...\n    tr_lengths = np.minimum(doc_len[tr_idx], kw * L) + 2 * kw\n...\n        for b in make_batches(tr_lengths, max_tokens, cfg[\"bs\"], True, rng):",
          "why": "Memory depends on tokens, not on documents. A token cap keeps memory steady and grouping by length wastes little on padding. Inference keeps no activations or gradients, so 6× bigger batches fit.",
          "from": "Student's own design. Padding to the longest in a batch, in the course: <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 16.",
          "gone": "A fixed document count would waste the GPU on short windows or run out of memory on long ones.",
          "change": "Bigger cap: fewer, smoother steps and more memory; smaller: noisier steps. Not tested. Eval sizes affect only speed, never predictions.",
          "alt": "A fixed batch of documents with dynamic padding (<code>DataCollatorWithPadding</code>, <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 16), or a small batch with gradient accumulation (8 × 4 = 32 in week-8 lecture notebook cell 46). Not tested.",
          "num": "Peak memory 4.8 GB (science) and 6.9 GB (long) of 14.6 GB; final_max_tokens 8192 in every run, so the OOM fallback never fired (metrics.json).",
          "warn": "So 8,192 is a safe cap, not the T4's limit. Don't claim it \"fills the memory\".",
          "say": "Batches are capped at 8,192 tokens: 16 windows of 512 or 8 of 1,024. Inference needs no gradients, so its batches can be six times bigger."
         }
        ]
       },
       {
        "id": "g-lora",
        "t": "LoRA settings",
        "k": "config",
        "loc": "Cell 11 · train.py L52–53",
        "sum": "peft = lora, r = 16, alpha = 2r = 32, dropout 0.1 on every encoder linear layer.",
        "what": "Chooses what trains and the shape of the adapter.",
        "code": "    peft=\"lora\",                            # lora | dora | qlora | head | full\n    r=16, alpha=None, dropout=0.1,          # alpha defaults to 2*r",
        "why": "LoRA beat head-only and DoRA in the same time; rank 16 matched rank 64 at a quarter of the size.",
        "gone": "See each setting.",
        "change": "Compared in cell 14, 8.2 (method) and 8.3 (rank).",
        "alt": "AdaLoRA, which gives each layer its own rank (named in <code>notes/nlp/dlp-lecture-4.md</code> p11): not tested. Full fine-tuning: not tested; slower and more memory.",
        "c": [
         {
          "id": "cf-peft",
          "t": "peft = \"lora\"",
          "k": "config",
          "loc": "Cell 11 · train.py L52, L311–316, L327–328, L341–343",
          "sum": "lora | dora | qlora | head | full: what trains. Final: LoRA + fully trained head.",
          "what": "<code>lora</code>: frozen base + low-rank adapters + head in full. <code>dora</code>: LoRA with a learned magnitude per row. <code>qlora</code>: LoRA on a 4-bit NF4 base. <code>head</code>: only the head trains. <code>full</code>: nothing is frozen.",
          "code": "    peft=\"lora\",                            # lora | dora | qlora | head | full\n...\n    if cfg[\"peft\"] == \"qlora\":\n        from transformers import BitsAndBytesConfig\n        kwargs[\"quantization_config\"] = BitsAndBytesConfig(\n            load_in_4bit=True, bnb_4bit_quant_type=\"nf4\", bnb_4bit_use_double_quant=True,\n            bnb_4bit_compute_dtype=torch.float16,\n            llm_int8_skip_modules=[\"classifier\", \"head\", \"pooler\", \"score\"])   # keep the trainable head in float\n...\n    if cfg[\"peft\"] in (\"lora\", \"dora\", \"qlora\"):\n        from peft import LoraConfig, TaskType, get_peft_model\n...\n    elif cfg[\"peft\"] == \"head\":\n        for n, p in model.named_parameters():\n            p.requires_grad = any(part in HEAD for part in n.split(\".\"))",
          "why": "LoRA was best in the same time and trains about 3% of the weights.",
          "from": "Course: PEFT and quantization <code>notes/nlp/dlp-lecture-4.md</code> p11, p23; 8-bit <code>BitsAndBytesConfig</code> in <code>notes/notebooks/hf-repo/contpretrain-peft-quantize.md</code> cell 95; head-only in <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 29.",
          "gone": "Not applicable: one mode is always chosen.",
          "change": "specter2, 20 min: head 0.7922; DoRA 0.8009; LoRA 0.8112; QLoRA's head could not be trained. Full: not tested.",
          "alt": "AdaLoRA (<code>notes/nlp/dlp-lecture-4.md</code> p11): not tested. Full fine-tuning: not tested; it would train over 30× more weights (109.9M vs 3.25M for a science model), so fewer models fit the session.",
          "warn": "QLoRA was tried but is not a final model. With ≤150M-parameter models on a 15 GB T4, memory was never the limit, so 4-bit had nothing to save.",
          "say": "LoRA beat head-only by 1.9 points and DoRA by 1 point in the same time."
         },
         {
          "id": "cf-rank",
          "t": "r = 16",
          "k": "config",
          "loc": "Cell 11 · train.py L53, L337–340",
          "sum": "LoRA rank: each W (d_out × d_in) gets B·A with A r × d_in and B d_out × r.",
          "what": "A rank-r update adds r·(d_in + d_out) parameters per layer. Example: a 768 × 768 layer gets 16 × (768 + 768) = 24,576.",
          "code": "    r=16, alpha=None, dropout=0.1,          # alpha defaults to 2*r\n...\n        lcfg = LoraConfig(task_type=TaskType.SEQ_CLS, r=cfg[\"r\"], lora_alpha=cfg[\"alpha\"],\n                          lora_dropout=cfg[\"dropout\"], target_modules=enc_linears,\n                          modules_to_save=head_names, use_dora=(cfg[\"peft\"] == \"dora\"))\n        model = get_peft_model(model, lcfg)",
          "why": "Rank 16 was as good as 64 at a quarter of the adapter size, and better than 4.",
          "from": "Course: r=16 in <code>notes/notebooks/hf-repo/task-specific-finetuning-lora.md</code> cells 37–39 and <code>notes/notebooks/hf-repo/contpretrain-peft-quantize.md</code> cells 66–68 (r 16, α 32, q/v). Ablation: student's own (author write-up).",
          "gone": "Not applicable.",
          "change": "specter2 r 4 / 16 / 64: 0.8059 / 0.8112 / 0.8118. bge r 16 vs 64: 0.7963 vs 0.7929. gte r 16 vs 64: 0.8154 vs 0.8056.",
          "alt": "LoRA only on query and value, as in the course notebook (<code>notes/notebooks/hf-repo/task-specific-finetuning-lora.md</code> cells 37–39): fewer parameters; not tested. A rank per layer (AdaLoRA, <code>notes/nlp/dlp-lecture-4.md</code> p11): not tested.",
          "say": "Rank 16 was as good as 64 at a quarter of the size; rank 4 lost half a point."
         },
         {
          "id": "cf-alpha-dropout",
          "t": "alpha = 2r · dropout = 0.1",
          "k": "config",
          "loc": "Cell 11 · train.py L53, L215–216",
          "sum": "Scale α/r = 2 on the update; dropout on the LoRA branch's input. Both held fixed.",
          "what": "The layer computes W·x + (α/r)·B·A·x. <code>alpha=None</code> becomes 2·r = 32. LoRA dropout acts only on the input of the LoRA branch during training, not on the frozen model.",
          "code": "    r=16, alpha=None, dropout=0.1,          # alpha defaults to 2*r\n...\n    if cfg[\"alpha\"] is None:\n        cfg[\"alpha\"] = 2 * cfg[\"r\"]",
          "why": "Keeping α/r fixed keeps the update's size similar when the rank changes, so lr 3e-4 means the same at every rank. α = 2r is the course's choice (r 16, α 32).",
          "from": "Course: <code>notes/notebooks/hf-repo/contpretrain-peft-quantize.md</code> cells 66–68 (r 16, α 32, q/v); <code>notes/notebooks/hf-repo/task-specific-finetuning-lora.md</code> cells 37–39 (both use dropout 0.05).",
          "gone": "Deleting <code>alpha</code> gives a KeyError at L215.",
          "change": "A larger α acts like a larger learning rate for the adapter only; not tested. Dropout 0.3 (with smoothing 0.15 and decay 0.1): null (+0.1).",
          "alt": "The course notebook's dropout 0.05 (<code>notes/notebooks/hf-repo/task-specific-finetuning-lora.md</code> cells 37–39): not tested. A fixed α (scale falls as r rises): not tested.",
          "say": "Alpha is twice the rank, a scale of 2, so changing the rank doesn't change the step size."
         }
        ]
       },
       {
        "id": "g-loss",
        "t": "Loss & distillation targets",
        "k": "config",
        "loc": "Cell 11 · train.py L54–56",
        "sum": "Label smoothing 0.05, no class weights; students mix the label with teacher probabilities (0.5).",
        "what": "What the model is asked to predict: a smoothed one-hot label (teachers) or a 50/50 mix of that and the stage-1 probabilities (students).",
        "code": "    label_smoothing=0.05, class_weight=False,\n    soft_labels=None,                       # .npy of teacher probabilities for every training doc (id-sorted)\n    soft_alpha=0.5,                         # weight of the teacher probabilities in the training target",
        "why": "Soft targets suit classes 5, 6 and 7, which overlap: a 100%-confident target is often wrong to ask for.",
        "gone": "See each setting.",
        "change": "Smoothing and soft_alpha were set once, not tuned (except the null strong-regularisation run).",
        "alt": "Focal loss, which puts more weight on hard examples (Beyond the course): not tested. Class weights: off, the classes are balanced.",
        "c": [
         {
          "id": "cf-smoothing",
          "t": "label_smoothing = 0.05",
          "k": "config",
          "loc": "Cell 11 · train.py L54, L369, L501–502",
          "sum": "Target 0.9545 on the true class and 0.0045 on each other class.",
          "what": "1 − 0.05 + 0.05/11 = 0.9545 on the true class, 0.05/11 = 0.0045 on the other ten. Teachers use <code>CrossEntropyLoss(label_smoothing=…)</code>; students build the same smoothed one-hot by hand.",
          "code": "    label_smoothing=0.05, class_weight=False,\n...\n    loss_fn = nn.CrossEntropyLoss(weight=weight, label_smoothing=cfg[\"label_smoothing\"])\n...\n                    eps = cfg[\"label_smoothing\"]\n                    hard = torch.full_like(logits, eps / K).scatter_(1, yb[:, None], 1 - eps + eps / K)",
          "why": "Stops over-confidence and keeps the probabilities useful for averaging and distillation.",
          "from": "Beyond the course (PyTorch <code>CrossEntropyLoss</code> option).",
          "gone": "Plain cross-entropy (one-hot targets); not tested alone.",
          "change": "0.15 together with dropout 0.3 and weight decay 0.1: null (+0.1 on average over six encoders).",
          "alt": "0 or 0.1 on their own: not tested. The students' soft teacher targets are a data-driven form of smoothing (stage 2).",
          "num": "The lowest possible loss is the target's entropy, about 0.29. Teachers ended at 0.76–0.79, students at 0.64–0.72 (logs).",
          "say": "A little smoothing keeps the probabilities calibrated; it's why my loss can't go below about 0.29."
         },
         {
          "id": "cf-class-weight",
          "t": "class_weight = False",
          "k": "config",
          "loc": "Cell 11 · train.py L54, L364–369",
          "sum": "Optional per-class loss weights sqrt(N / (K·n_c)), normalised to mean 1. Off.",
          "what": "If on, rarer classes get more weight in the loss.",
          "code": "    label_smoothing=0.05, class_weight=False,\n...\n    weight = None\n    if cfg[\"class_weight\"]:\n        cnt = np.bincount(y_all[tr_idx], minlength=K).astype(float)\n        w = (cnt.sum() / (K * np.maximum(cnt, 1))) ** 0.5\n        weight = torch.tensor(w / w.mean(), dtype=torch.float, device=device)\n    loss_fn = nn.CrossEntropyLoss(weight=weight, label_smoothing=cfg[\"label_smoothing\"])",
          "why": "The classes are balanced (907–910 per label), so every weight would be about 1.000.",
          "from": "Data observation (cell 4).",
          "gone": "Nothing changes: it is off.",
          "change": "On: weights differ by at most 0.2%, so no effect. Useful only for imbalanced data.",
          "alt": "Oversampling small classes: not needed, the classes are balanced. Focal loss (Beyond the course): not tested.",
          "say": "The classes are balanced to within 0.3%, so class weights would be about 1 everywhere."
         },
         {
          "id": "cf-soft-labels",
          "t": "soft_labels · soft_alpha = 0.5",
          "k": "config",
          "loc": "Cell 11 · train.py L55–56, L249–253, L503–506",
          "sum": "Students: target = 0.5 × smoothed label + 0.5 × teacher probs; soft cross-entropy.",
          "what": "<code>soft_labels</code> is a 10,000 × 11 <code>.npy</code> (id-sorted) of stage-1 out-of-fold probabilities, renormalised per row. A zero row means \"no teacher\": a = 0 there, so the plain label is used. Loss = −Σ target · log_softmax(logits).",
          "code": "    soft_labels=None,                       # .npy of teacher probabilities for every training doc (id-sorted)\n    soft_alpha=0.5,                         # weight of the teacher probabilities in the training target\n...\n    soft_all = None\n    if cfg[\"soft_labels\"]:\n        soft_all = np.load(cfg[\"soft_labels\"]).astype(np.float32)\n        assert soft_all.shape == (len(train), K), soft_all.shape\n        soft_all /= np.maximum(soft_all.sum(1, keepdims=True), 1e-9)\n...\n                    soft = torch.from_numpy(soft_tr[b]).to(device)\n                    a = cfg[\"soft_alpha\"] * (soft.sum(1, keepdim=True) > 0).float()\n                    target = (1 - a) * hard + a * soft\n                    loss = -(target * torch.log_softmax(logits, -1)).sum(1).mean()",
          "why": "Documents that really sit between labels 5, 6 and 7 get an honest soft target instead of a hard one.",
          "from": "Knowledge distillation: FastSpeech in the course, <code>notes/speech/speech-part-3.md</code> p92; Hinton et al. 2015 (Beyond the course). Measured by the student (cell 14, 8.6).",
          "gone": "Teachers: None (labels only). Students without it: plain models, about 0.7 points weaker each (leak-free test).",
          "change": "soft_alpha from 0 (labels only) to 1 (teacher only); 0.5 was not tuned.",
          "alt": "Teacher probabilities with a temperature T > 1, as in classic distillation (Beyond the course): not tested. Pseudo-labelling the test set: deliberately not done (cell 18). Plain students: validation did not separate the two (cell 18).",
          "num": "Worked example: label 7, q(7) = 0.5, q(6) = 0.4 → target 0.5·0.9545 + 0.5·0.5 = 0.727 on 7 and 0.5·0.0045 + 0.5·0.4 = 0.202 on 6.",
          "say": "Students learn from half the label and half the teachers' probabilities; leak-free it gives +0.7 per model but no measurable ensemble gain."
         }
        ]
       }
      ]
     },
     {
      "id": "tp-helpers",
      "t": "Data and window helpers",
      "k": "step",
      "loc": "Cell 11 · train.py L63–207",
      "sum": "Nine module-level functions: logging, files, sentences, tokenising, windows and batches.",
      "what": "<code>log</code>, <code>find_file</code>, <code>split_sentences</code>, <code>tokenize_docs</code>, <code>doc_ids</code>, <code>train_crop</code>, <code>train_views</code>, <code>eval_windows</code> and <code>make_batches</code>. They hold the long-document logic, so <code>main()</code> stays a plain pipeline.",
      "why": "Small pure functions are easy to test in the smoke run and easy to point at in the viva.",
      "gone": "main() could not build windows or batches; the run fails at the first call.",
      "change": "Each helper's node gives its measured alternatives (window strategy, batch rule, sentence split).",
      "alt": "The tokenizer's own overflow windows with a stride (Beyond the course) and Trainer's length grouping (Beyond the course). Not used: they cannot shuffle sentences or cap batches by tokens.",
      "c": [
       {
        "id": "f-log",
        "t": "log()",
        "k": "func",
        "loc": "Cell 11 · train.py L63–64",
        "sum": "Print with elapsed seconds since the script started; flush at once.",
        "what": "Prefixes every message with <code>[    55s]</code>-style elapsed time and flushes, so lines appear in the per-model log immediately.",
        "code": "def log(*a):\n    print(f\"[{time.time() - T0:6.0f}s]\", *a, flush=True)",
        "why": "Timestamps show where the time goes (tokenising, training, evaluation, test pass). run_all reads the output line by line, so unflushed lines would arrive late.",
        "from": "Student's own helper.",
        "gone": "No timestamps; buffered output could reach the notebook late (run_all also sets PYTHONUNBUFFERED=1).",
        "change": "Not applicable.",
        "alt": "Python's <code>logging</code> module; more set-up for the same result.",
        "num": "Example: \"[  1657s] EVAL progress 1.00 epoch 7.41 train_min 25.0 loss 0.7640 | val macro-F1 0.8021 acc 0.8035 (eval 97s)\" (teacher_specter2_fold0.log).",
        "say": "A tiny print helper that stamps every line with the elapsed seconds."
       },
       {
        "id": "f-find-file",
        "t": "find_file()",
        "k": "func",
        "loc": "Cell 11 · train.py L68–75",
        "sum": "Search data_dir, or a list of standard folders, recursively for a file name.",
        "what": "Tries <code>data_dir</code> if given, otherwise a fixed list of candidate folders starting with <code>/kaggle/input</code>; returns the first sorted glob hit, else raises FileNotFoundError.",
        "code": "def find_file(name, data_dir=None):\n    roots = [data_dir] if data_dir else [\"/kaggle/input\", \"/content/data\", \"data\", \".\"]\n    for r in roots:\n        if r and os.path.isdir(r):\n            hits = sorted(glob.glob(os.path.join(r, \"**\", name), recursive=True))\n            if hits:\n                return hits[0]\n    raise FileNotFoundError(name)",
        "why": "No hard-coded competition path, so the same script runs wherever the data is mounted.",
        "from": "Python standard library (<code>glob</code>); same idea as <code>find()</code> in cell 4.",
        "gone": "A hard-coded path would break if the input folder name changes.",
        "change": "Passing <code>data_dir</code> restricts the search to that folder.",
        "alt": "A fixed path.",
        "say": "The script finds train.csv by searching, so no path is hard-coded."
       },
       {
        "id": "f-split-sentences",
        "t": "split_sentences() + SENT_RE",
        "k": "func",
        "loc": "Cell 11 · train.py L78–83",
        "sum": "Regex split after . ! ? ; plus whitespace, and at line breaks; never returns an empty list.",
        "what": "<code>SENT_RE = (?&lt;=[.!?;])\\s+|\\n+</code>: the look-behind keeps the punctuation with its sentence. Empty parts are dropped; an empty document becomes <code>[\".\"]</code>.",
        "code": "SENT_RE = re.compile(r\"(?<=[.!?;])\\s+|\\n+\")\n\n\ndef split_sentences(text):\n    parts = [p for p in SENT_RE.split(str(text)) if p and p.strip()]\n    return parts or [\".\"]",
        "why": "Sentences are the units for shuffling (sentence order is unreliable) and for tokenising once.",
        "from": "Student's own helper; regular expressions are Beyond the course.",
        "gone": "No sentence shuffle, and the whole document would have to be tokenised as one string.",
        "change": "A real sentence splitter would handle abbreviations like \"e.g.\" better; not tested. A wrong split only changes shuffle units, so it is harmless.",
        "alt": "nltk / spaCy sentence splitting (Beyond the course).",
        "num": "About 38 sentences per document (author run notes, data facts).",
        "say": "I split after a full stop, question mark, exclamation mark or semicolon, and at line breaks."
       },
       {
        "id": "f-tokenize-docs",
        "t": "tokenize_docs() (cached)",
        "k": "func",
        "loc": "Cell 11 · train.py L86–112",
        "sum": "Tokenise every sentence once, without special tokens; cache per model; atomic write.",
        "what": "Splits each document into sentences, tokenises all sentences in chunks of 20,000 (<code>add_special_tokens=False, truncation=False</code>), regroups them per document as int32 arrays (empty pieces dropped), and pickles the result to a temp file that is then renamed.",
        "code": "def tokenize_docs(texts, tok, cache_path=None):\n    \"\"\"Return, per document, a list of int32 arrays (one per sentence, no special tokens).\"\"\"\n    if cache_path and os.path.exists(cache_path):\n...\n    docs_sents = [split_sentences(t) for t in texts]\n    flat = [s for d in docs_sents for s in d]\n    ids = []\n    for i in range(0, len(flat), 20000):\n        ids.extend(tok(flat[i:i + 20000], add_special_tokens=False, truncation=False,\n                       return_attention_mask=False)[\"input_ids\"])\n    out, k = [], 0\n    for d in docs_sents:\n        out.append([np.asarray(x, dtype=np.int32) for x in ids[k:k + len(d)] if len(x)])\n        k += len(d)\n    if cache_path:\n        os.makedirs(os.path.dirname(cache_path), exist_ok=True)\n        tmp = f\"{cache_path}.{os.getpid()}.tmp\"      # write then rename, so a parallel run never reads half a file\n        with open(tmp, \"wb\") as f:\n            pickle.dump(out, f)\n        os.replace(tmp, cache_path)\n    return out",
        "why": "Building a training window later is only list slicing. No special tokens, because each window gets its own [CLS] and [SEP] in <code>collate</code>. The teacher and student of one encoder share the cache.",
        "from": "Tokenizer call options in the course: <code>notes/nlp/dlp-lecture-2.md</code> p53–59 and <code>notes/notebooks/hf-repo/tokenizer.md</code>.",
        "gone": "Re-tokenising for every window would be far too slow.",
        "change": "Chunk size 20,000 only affects speed and memory.",
        "alt": "Tokenise the whole document once; then sentences could not be shuffled.",
        "num": "Cache hit: teacher_gte_fold1 logged token percentiles at 9 s vs 49 s for teacher_gte_fold0.",
        "warn": "The cache is accepted if it has the same number of documents; a stale cache with the same count would be reused. Safe here: one session, the same files.",
        "say": "Each sentence is tokenised once, without special tokens, and cached. Building an example later is just cutting a list."
       },
       {
        "id": "f-doc-ids",
        "t": "doc_ids()",
        "k": "func",
        "loc": "Cell 11 · train.py L115–120",
        "sum": "Join a document's sentence arrays in the given order (original or shuffled).",
        "what": "<code>np.concatenate</code> of the sentence arrays, optionally in a permuted order. An empty list returns one token of id 0.",
        "code": "def doc_ids(sents, order=None):\n    if not sents:\n        return np.zeros(1, np.int32)\n    if order is None:\n        return np.concatenate(sents)\n    return np.concatenate([sents[i] for i in order])",
        "why": "One place to turn sentences into a token sequence, used by training and inference.",
        "from": "Student's own helper.",
        "gone": "Each caller would repeat the join.",
        "change": "Not applicable.",
        "alt": "Store documents already joined; then shuffling would need the sentence boundaries again.",
        "say": "It just glues the sentences back together, in the original or a shuffled order."
       },
       {
        "id": "f-train-crop",
        "t": "train_crop(): one training view",
        "k": "func",
        "loc": "Cell 11 · train.py L123–139",
        "sum": "Coin-flip sentence shuffle, join, then one random window of L tokens (or head / headtail).",
        "what": "With probability p_shuffle the sentence order is shuffled. If the document has at most L tokens it is used whole. Otherwise: head = first L; headtail = first L/2 + last L/2; random = L tokens starting at <code>rng.randint(0, n − L)</code>.",
        "code": "def train_crop(sents, L, rng, p_shuffle, crop):\n    \"\"\"One training view of a document: optional sentence shuffle, then crop to L tokens.\"\"\"\n    order = None\n    if p_shuffle > 0 and len(sents) > 1 and rng.random() < p_shuffle:\n        order = list(range(len(sents)))\n        rng.shuffle(order)\n    ids = doc_ids(sents, order)\n    n = len(ids)\n    if n <= L:\n        return ids\n    if crop == \"head\":\n        return ids[:L]\n    if crop == \"headtail\":\n        h = L // 2\n        return np.concatenate([ids[:h], ids[n - (L - h):]])\n    s = rng.randint(0, n - L)\n    return ids[s:s + L]",
        "why": "A fresh random window each time a document is drawn: over 7 epochs a science model sees about 7 different windows of every document. Free augmentation, and the whole document is used.",
        "from": "Student's own design; ablation in cell 14, 8.1.",
        "gone": "Truncation to the first window: 0.7856 instead of 0.8112 (specter2, 20 min).",
        "change": "See <code>crop</code> and <code>shuffle_sent</code>.",
        "alt": "Several windows per document in the loss (<code>train_windows</code>): worse.",
        "say": "Every time a document is used, I may shuffle its sentences and then cut one random window, so the model sees a different part each epoch.",
        "ask": [
         [
          "Why minus 2 in L = max_len − 2?",
          "Room for [CLS] at the start and [SEP] at the end."
         ]
        ]
       },
       {
        "id": "f-train-views",
        "t": "train_views(): k training windows",
        "k": "func",
        "loc": "Cell 11 · train.py L142–161",
        "sum": "For train_windows > 1: k windows of one document; final k = 1 just calls train_crop.",
        "what": "If k windows cover the document they are evenly spaced (overlapping); otherwise a random contiguous block of k windows. Their logits are averaged in the training loop.",
        "code": "def train_views(sents, L, rng, p_shuffle, crop, k):\n    \"\"\"k windows of one document for multi-window training (their logits are averaged, so the\n    loss sees evidence from the whole document and a cue-less window is not forced to the label).\"\"\"\n    if k <= 1:\n        return [train_crop(sents, L, rng, p_shuffle, crop)]\n    order = None\n    if p_shuffle > 0 and len(sents) > 1 and rng.random() < p_shuffle:\n        order = list(range(len(sents)))\n        rng.shuffle(order)\n    ids = doc_ids(sents, order)\n    n = len(ids)\n    if n <= L:\n        return [ids]\n    k = min(k, math.ceil(n / L))\n    if k * L >= n:                                   # k windows cover the document (with overlap)\n        starts = np.linspace(0, n - L, k).round().astype(int)\n    else:                                            # document longer than k windows: random contiguous block\n        s0 = rng.randint(0, n - k * L)\n        starts = s0 + L * np.arange(k)\n    return [ids[s:s + L] for s in starts]",
        "why": "Idea: the loss sees evidence from the whole document, and a window with no cue is not forced to the label.",
        "from": "Student's own experiment (author write-up).",
        "gone": "Nothing changes in the final run: k = 1 returns <code>[train_crop(...)]</code>.",
        "change": "k = 3: specter2 0.8131 → 0.8056, scibert 0.8125 → 0.8006; 12 instead of 31 documents per second.",
        "alt": "One random window per step (final).",
        "say": "I tried three windows per document inside the loss; it was slower and about a point worse, so k is 1."
       },
       {
        "id": "f-eval-windows",
        "t": "eval_windows(): inference views",
        "k": "func",
        "loc": "Cell 11 · train.py L164–179",
        "sum": "Whole text if it fits; else k = min(4, ceil(n / L)) evenly spaced windows (linspace starts).",
        "what": "No randomness. head / headtail give one window. For random: starts at <code>np.linspace(0, n − L, k).round()</code>, so the first window starts at 0 and the last ends at n.",
        "code": "def eval_windows(sents, L, max_windows, crop, extra=0):\n    \"\"\"Inference views of a document: the whole text if it fits, else evenly spaced windows.\"\"\"\n    ids = doc_ids(sents)\n    n = len(ids)\n    if n <= L:\n        return [ids]\n    if crop == \"head\":\n        return [ids[:L]]\n    if crop == \"headtail\":\n        h = L // 2\n        return [np.concatenate([ids[:h], ids[n - (L - h):]])]\n    k = max(1, min(max_windows, math.ceil(n / L)) + extra)      # extra > 0: denser, overlapping windows\n    if k == 1:\n        return [ids[:L]]\n    starts = np.linspace(0, n - L, k).round().astype(int)\n    return [ids[s:s + L] for s in starts]",
        "why": "Deterministic, even coverage: up to 2,040 tokens (512 models) or 4,088 (1,024 models) are read in full.",
        "from": "Student's own design (cell 7, step 4).",
        "gone": "Inference would read only one window: truncation again.",
        "change": "<code>tta_windows</code> sets the cap; <code>extra</code> adds overlapping windows (neutral, see inference variants).",
        "alt": "Read the document in one long pass at 2,048 tokens (gte 0.8132 vs 0.8159: no gain).",
        "num": "Example: n = 1,240, L = 510 → ceil(2.43) = 3 windows starting at 0, 365, 730 (overlap 145 tokens); in a 1,024 model, 2 windows.",
        "say": "At test time there is no randomness: up to four windows evenly spread from the start to the end."
       },
       {
        "id": "f-make-batches",
        "t": "make_batches(): token-budget batches",
        "k": "func",
        "loc": "Cell 11 · train.py L182–207",
        "sum": "Group similar lengths; add a document while (n + 1) × longest ≤ max_tokens and n &lt; bs.",
        "what": "Training: random permutation, then chunks of bs × 50 = 1,600 documents each sorted by length, then a greedy fill, then the batch order is shuffled. Inference: longest first, no shuffle.",
        "code": "def make_batches(lengths, max_tokens, bs_cap, shuffle, rng):\n...\n    if shuffle:\n        perm = list(idx)\n        rng.shuffle(perm)\n        perm = np.asarray(perm)\n        chunk = bs_cap * 50\n        idx = np.concatenate([c[np.argsort(lengths[c], kind=\"stable\")]\n                              for c in (perm[i:i + chunk] for i in range(0, len(perm), chunk))])\n    else:\n        idx = idx[np.argsort(-lengths, kind=\"stable\")]\n    batches, cur, cur_max = [], [], 0\n    for i in idx:\n        l = int(lengths[i])\n        m = max(cur_max, l)\n        if cur and ((len(cur) + 1) * m > max_tokens or len(cur) >= bs_cap):\n            batches.append(cur)\n            cur, m = [], l\n        cur.append(int(i))\n        cur_max = m\n    if cur:\n        batches.append(cur)\n    if shuffle:\n        rng.shuffle(batches)\n    return batches",
        "why": "Padding is to the longest window in a batch, so similar lengths waste little compute; the token cap keeps memory steady. Chunked sorting keeps randomness between epochs.",
        "from": "Student's own helper. Padding in the course: <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 16 (<code>DataCollatorWithPadding</code>).",
        "gone": "Fixed-size random batches: more padding, and memory would vary with document length.",
        "change": "See <code>max_tokens · bs</code>.",
        "alt": "Hugging Face length grouping (<code>group_by_length</code> in TrainingArguments, Beyond the course).",
        "num": "Science teacher: about 3,090 steps for 7.41 epochs of 6,666 documents ≈ 16 windows per step; long models 8 (8 × 1,024 = 8,192).",
        "say": "Documents of similar length go together, and a batch holds at most 8,192 tokens: 16 windows of 512 or 8 of 1,024."
       }
      ]
     },
     {
      "id": "f-main",
      "t": "main(): one model, one fold",
      "k": "func",
      "loc": "Cell 11 · train.py L211–614",
      "sum": "Five steps: data and folds → tokenise once → model + LoRA → time-driven training → restore and save.",
      "what": "Reads the JSON config, seeds everything, then runs the five numbered sections. Inner helpers: <code>stratified_take</code>, <code>collate</code>, <code>predict</code>, <code>mixed</code>, <code>swap_ema</code>, <code>lr_scale</code>, <code>evaluate</code>.",
      "code": "def main():\n...\n    # ---- 1. data, labels, folds (identical in every run: sorted ids + fixed seed)\n...\n    # ---- 2. tokenise once\n...\n    # ---- 3. model + PEFT\n...\n    # ---- inference helper: average class probabilities over the windows of each document\n...\n    # ---- 4. training loop (schedule driven by progress = max(data seen, time used))\n...\n    # ---- 5. restore the best adapter, predict test, save everything\n...\nif __name__ == \"__main__\":\n    main()",
      "why": "A plain top-to-bottom pipeline is easy to read aloud and to point at, section by section.",
      "from": "Student's own code; the course's equivalent is the Trainer pipeline in <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code>.",
      "gone": "Nothing would run.",
      "change": "All behaviour changes go through the JSON config, not through code edits.",
      "alt": "Split into a library of classes; harder to show in a notebook cell.",
      "say": "main has five numbered sections: data and folds, tokenise once, model and LoRA, the training loop, and saving the outputs.",
      "c": [
       {
        "id": "m-config-seed",
        "t": "Config merge, seeds, device",
        "k": "step",
        "loc": "Cell 11 · train.py L212–236",
        "sum": "cfg = DEFAULTS + JSON; alpha = 2r and head_lr = lr if None; out dir; seeds; tf32 flags; device.",
        "what": "Merges the command-line JSON over DEFAULTS, fills the two computed defaults, makes <code>out/&lt;exp&gt;</code>, logs the full config, seeds Python, NumPy and torch, allows tf32 and logs the GPU.",
        "code": "    cfg = dict(DEFAULTS)\n    if len(sys.argv) > 1:\n        cfg.update(json.loads(sys.argv[1]))\n    if cfg[\"alpha\"] is None:\n        cfg[\"alpha\"] = 2 * cfg[\"r\"]\n    if cfg[\"head_lr\"] is None:\n        cfg[\"head_lr\"] = cfg[\"lr\"]\n    out_root = cfg[\"out_dir\"] or (\"/kaggle/working/out\" if os.path.isdir(\"/kaggle/working\") else \"out\")\n    out_dir = os.path.join(out_root, cfg[\"exp\"])\n    os.makedirs(out_dir, exist_ok=True)\n    log(\"config\", json.dumps(cfg))\n...\n    random.seed(cfg[\"seed\"]); np.random.seed(cfg[\"seed\"]); torch.manual_seed(cfg[\"seed\"])\n    torch.backends.cuda.matmul.allow_tf32 = True\n    torch.backends.cudnn.allow_tf32 = True\n    device = \"cuda\" if torch.cuda.is_available() else \"cpu\"\n    if device == \"cuda\":\n        log(\"gpu\", torch.cuda.get_device_name(0), \"| torch\", torch.__version__)\n    rng = random.Random(cfg[\"seed\"])",
        "why": "The whole run is defined by one logged JSON, so any run can be repeated from its log or metrics.json.",
        "gone": "Without the merge, cell 13's JSON would be ignored and every run would use DEFAULTS. Without the seeds, runs would not be repeatable.",
        "change": "Another seed changes initialisation and data order (up to 0.8 points), not the folds.",
        "alt": "Command-line flags with argparse (Beyond the course); same result, more code.",
        "num": "Logged: \"gpu Tesla T4 | torch 2.11.0+cu130\" in every run.",
        "warn": "<code>allow_tf32</code> has no effect on a T4 (TF32 needs Ampere); harmless.",
        "say": "The run's settings are the defaults plus the JSON from the notebook, logged in full."
       },
       {
        "id": "m-step1-data",
        "t": "1 · Data, labels, folds",
        "k": "step",
        "loc": "Cell 11 · train.py L238–276",
        "sum": "Read sorted train + test, map labels to 0..10, load soft labels, fixed StratifiedKFold, select indices.",
        "what": "Training rows are sorted by id. <code>classes</code> are the sorted label values; <code>y_all</code> the 0..K−1 ids. Soft labels (students) are loaded and row-normalised. Folds come from <code>StratifiedKFold(random_state=42)</code>; tr_idx / va_idx follow fold, exclude_fold, full_fit and subsample.",
        "code": "    # ---- 1. data, labels, folds (identical in every run: sorted ids + fixed seed)\n    train = pd.read_csv(find_file(\"train.csv\", cfg[\"data_dir\"])).sort_values(\"id\").reset_index(drop=True)\n    test = pd.read_csv(find_file(\"test.csv\", cfg[\"data_dir\"]))\n    if cfg[\"test_limit\"]:\n        test = test.head(cfg[\"test_limit\"])\n    classes = sorted(train[\"label\"].unique().tolist())\n    lab2id = {c: i for i, c in enumerate(classes)}\n    K = len(classes)\n    y_all = train[\"label\"].map(lab2id).values\n    # optional knowledge distillation: class probabilities that earlier models gave each training\n    # document when it was held out for them. A row of zeros means \"no teacher for this document\".\n...\n    skf = StratifiedKFold(n_splits=cfg[\"n_folds\"], shuffle=True, random_state=42)\n    fold_of = np.zeros(len(train), int)\n    for f, (_, va) in enumerate(skf.split(np.zeros(len(train)), y_all)):\n        fold_of[va] = f\n    tr_idx = np.where((fold_of != cfg[\"fold\"]) & (fold_of != (-1 if cfg[\"exclude_fold\"] is None else cfg[\"exclude_fold\"])))[0]\n    va_idx = np.where(fold_of == cfg[\"fold\"])[0]",
        "why": "Sorting plus a fixed split means every run, teacher or student, sees the same folds; that is what makes out-of-fold predictions combinable.",
        "gone": "No labels and no folds: nothing to train or validate.",
        "change": "Without sorting by id, or with another <code>random_state</code>, runs would get different folds, and their out-of-fold predictions could not be combined.",
        "alt": "The course's <code>datasets</code> library (<code>load_dataset</code>, <code>train_test_split</code>; Datasets notebook) could load and split the CSVs; pandas + scikit-learn are simpler for 10,000 rows and give stratified folds directly.",
        "num": "Logged: teachers \"train docs 6666 | val docs 3334\" or 6667 / 3333; students 8000 / 2000; test 3300; classes 11.",
        "say": "The rows are sorted by id and split with a fixed seed, so every model gets the same folds."
       },
       {
        "id": "m-step2-tok",
        "t": "2 · Tokenise once, L = max_len − 2",
        "k": "step",
        "loc": "Cell 11 · train.py L278–291",
        "sum": "Tokenise train (and test if needed) per sentence, log length percentiles, set L and special ids.",
        "what": "Loads the tokenizer, tokenises (or reads the cache), computes each document's token length, logs the 50/90/95/99/max percentiles, sets <code>L = max_len − 2</code>, the [CLS]/[SEP]/[PAD]/[MASK] ids and <code>np_rng</code>.",
        "code": "    # ---- 2. tokenise once\n    trc = dict(trust_remote_code=True) if cfg[\"trust_remote_code\"] else {}   # encoders that ship their own model code\n    tok = AutoTokenizer.from_pretrained(cfg[\"model\"], **trc)\n    tag = re.sub(r\"[^A-Za-z0-9]+\", \"_\", cfg[\"model\"])\n    tr_docs_all = tokenize_docs(train[\"text\"].tolist(), tok, os.path.join(cfg[\"cache_dir\"], f\"{tag}_train.pkl\"))\n    te_docs = tokenize_docs(test[\"text\"].tolist(), tok, os.path.join(cfg[\"cache_dir\"], f\"{tag}_test.pkl\")) \\\n        if cfg[\"predict_test\"] else []\n    doc_len = np.array([sum(len(s) for s in d) for d in tr_docs_all])\n    log(\"token length percentiles 50/90/95/99/max:\",\n        [int(x) for x in np.percentile(doc_len, [50, 90, 95, 99, 100])])\n    L = cfg[\"max_len\"] - 2                       # room for [CLS] and [SEP]\n    cls_id, sep_id, pad_id = tok.cls_token_id, tok.sep_token_id, tok.pad_token_id or 0\n    mask_id = tok.mask_token_id if tok.mask_token_id is not None else tok.unk_token_id\n    np_rng = np.random.RandomState(cfg[\"seed\"])",
        "why": "Everything after this works on token ids only.",
        "gone": "Every window would have to be tokenised again from text: far slower.",
        "change": "Another <code>max_len</code> changes L and so the number of windows (see max_len).",
        "alt": "<code>dataset.map(tokenize, batched=True)</code> with truncation, as in the course (<code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cells 12–13): simple, but it truncates and cannot shuffle sentences.",
        "num": "Logged percentiles: SciBERT vocab 1,191 / 1,530 / 1,653 / 2,004 / 5,795; ModernBERT 1,243 / 1,623 / 1,768 / 2,174 / 7,055.",
        "say": "Tokenisation happens once per model; the window length is max_len minus two for [CLS] and [SEP].",
        "c": [
         {
          "id": "f-collate",
          "t": "collate(): [CLS] + window + [SEP]",
          "k": "func",
          "loc": "Cell 11 · train.py L293–302",
          "sum": "Pad windows to the longest + 2; add [CLS] and [SEP] by hand; attention_mask 1 on real tokens.",
          "what": "Builds int64 arrays of <code>input_ids</code> (pad id elsewhere) and <code>attention_mask</code> and moves them to the GPU.",
          "code": "    def collate(id_list):\n        m = max(len(x) for x in id_list) + 2\n        ids = np.full((len(id_list), m), pad_id, dtype=np.int64)\n        att = np.zeros((len(id_list), m), dtype=np.int64)\n        for i, x in enumerate(id_list):\n            ids[i, 0] = cls_id\n            ids[i, 1:1 + len(x)] = x\n            ids[i, 1 + len(x)] = sep_id\n            att[i, :len(x) + 2] = 1\n        return torch.from_numpy(ids).to(device), torch.from_numpy(att).to(device)",
          "why": "Windows were cut from token lists made without special tokens, so each window needs its own [CLS] … [SEP]. The mask stops attention to padding.",
          "from": "Course: BERT template <code>[CLS] $0 [SEP]</code> in <code>notes/notebooks/hf-repo/tokenizer.md</code> cell 104; padding + attention mask: <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cell 16; masked attention <code>notes/nlp/dlp-lecture-3.md</code> p29–31.",
          "gone": "No special tokens: [CLS], whose vector the pooler or cls pooling uses, would be missing.",
          "change": "Right padding is used (positions 0..n+1 real, the rest pad); the mask makes the side irrelevant for an encoder.",
          "alt": "Call the tokenizer on each window's text (slower; re-tokenising).",
          "say": "Each window gets [CLS] at the start and [SEP] at the end, is padded to the longest in the batch, and the attention mask marks the real tokens.",
          "ask": [
           [
            "Why not let the tokenizer add [CLS] and [SEP]?",
            "The document was tokenised once without them and then cut; the tokenizer would put them only at the document's ends, not at each window's."
           ]
          ]
         }
        ]
       },
       {
        "id": "m-step3-model",
        "t": "3 · Model + LoRA",
        "k": "step",
        "loc": "Cell 11 · train.py L304–369",
        "sum": "Load encoder + new 11-class head in fp32, wrap every encoder linear with LoRA, head in full, AdamW.",
        "what": "<code>AutoConfig(num_labels=K)</code> → ModernBERT options → <code>AutoModelForSequenceClassification.from_pretrained</code> → <code>model.float()</code> → find head and encoder linears → <code>LoraConfig</code> + <code>get_peft_model</code> → count trainable parameters → two AdamW parameter groups, GradScaler and the loss.",
        "code": "    # ---- 3. model + PEFT\n    config = AutoConfig.from_pretrained(cfg[\"model\"], num_labels=K, **trc)\n...\n    model = AutoModelForSequenceClassification.from_pretrained(cfg[\"model\"], config=config, **kwargs, **trc)\n    if cfg[\"peft\"] != \"qlora\":\n        model = model.float()    # some checkpoints (DeBERTa-v3) are stored in fp16; train in fp32 + autocast\n    n_total = sum(p.numel() for p in model.parameters())",
        "why": "The pretrained encoder stays frozen; only small adapters and the new head learn, so each model trains fast in a fixed budget.",
        "gone": "No model, nothing to train.",
        "change": "Other PEFT modes in the same place: head only 0.7922, DoRA 0.8009, LoRA 0.8112 (cell 14, 8.2).",
        "alt": "The course pattern: <code>AutoModelForSequenceClassification</code> + <code>get_peft_model</code> + <code>Trainer</code> (<code>notes/notebooks/hf-repo/task-specific-finetuning-lora.md</code> cells 37–39). Same model; Trainer would need custom code for the schedule and windows.",
        "c": [
         {
          "id": "m-head-linears",
          "t": "HEAD names and enc_linears",
          "k": "step",
          "loc": "Cell 11 · train.py L322–325",
          "sum": "Head = classifier / head / pooler / score modules; LoRA targets = every nn.Linear outside them.",
          "what": "<code>head_names</code> keeps only the head names that exist in this model (BERT: classifier + pooler; ModernBERT: classifier + head). <code>enc_linears</code> lists every <code>nn.Linear</code> whose name has no head part.",
          "code": "    HEAD = (\"classifier\", \"head\", \"pooler\", \"score\")\n    head_names = [k for k in HEAD if any(n == k or n.endswith(\".\" + k) for n, _ in model.named_modules())]\n    enc_linears = [n for n, m in model.named_modules()\n                   if isinstance(m, nn.Linear) and not any(part in HEAD for part in n.split(\".\"))]",
          "why": "One script for every model family: each names its head differently (decoders such as Llama use <code>score</code>, as in the course notebook). Head modules train in full and are kept out of LoRA.",
          "from": "<code>score</code> head in the course: <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> cells 19, 29. Targeting any linear layer: <code>notes/notebooks/hf-repo/contpretrain-peft-quantize.md</code> cell 67.",
          "gone": "Without <code>enc_linears</code>, LoRA would need hand-written module names for each model family. Without <code>HEAD</code>, the head would get LoRA adapters instead of full training.",
          "change": "Only query and value as targets, like the course notebook: fewer trainable weights; not tested.",
          "alt": "Hand-written <code>target_modules</code> per family, as in the course (q_proj, v_proj): works, but two lists to keep correct.",
          "num": "lora targets 72 (science: 12 layers × query, key, value, attention output, intermediate, output) and 88 (long: 22 layers × Wqkv, Wo, mlp.Wi, mlp.Wo) (per-model logs).",
          "say": "LoRA goes on every linear layer of the encoder; the head is excluded because it is trained in full."
         },
         {
          "id": "m-lora-config",
          "t": "LoraConfig + get_peft_model",
          "k": "step",
          "loc": "Cell 11 · train.py L327–340",
          "sum": "SEQ_CLS task, r 16, α 32, dropout 0.1, all encoder linears, head in modules_to_save.",
          "what": "Patches PEFT's torchao check, builds the LoRA config and wraps the model. W' = W + (α/r)·B·A = W + 2·B·A. B starts at zero, so step 0 is exactly the pretrained model; A is random, or B would get no gradient.",
          "code": "    if cfg[\"peft\"] in (\"lora\", \"dora\", \"qlora\"):\n        from peft import LoraConfig, TaskType, get_peft_model\n        try:    # an outdated torchao on the image makes PEFT raise; torchao is not used here\n            import peft.tuners.lora.torchao as _tao\n            _tao.is_torchao_available = lambda: False\n        except Exception:\n            pass\n        if cfg[\"peft\"] == \"qlora\":\n            from peft import prepare_model_for_kbit_training\n            model = prepare_model_for_kbit_training(model)\n        lcfg = LoraConfig(task_type=TaskType.SEQ_CLS, r=cfg[\"r\"], lora_alpha=cfg[\"alpha\"],\n                          lora_dropout=cfg[\"dropout\"], target_modules=enc_linears,\n                          modules_to_save=head_names, use_dora=(cfg[\"peft\"] == \"dora\"))\n        model = get_peft_model(model, lcfg)",
          "why": "<code>modules_to_save=head_names</code>: the head is new and random, so it must be trained in full and saved with the adapter. <code>SEQ_CLS</code> is the right task type for a classifier.",
          "from": "Course: <code>notes/notebooks/hf-repo/task-specific-finetuning-lora.md</code> cells 37–39 (r 16, α 32, but <code>TaskType.CAUSAL_LM</code>, q_proj/v_proj only, and the <code>score</code> head not in modules_to_save); <code>notes/notebooks/hf-repo/contpretrain-peft-quantize.md</code> cells 66–68 (r 16, α 32, q/v).",
          "gone": "Without <code>get_peft_model</code> no layer is frozen, so every weight trains (the \"full\" mode): slower and more memory; not tested.",
          "change": "Without <code>modules_to_save</code> the new random head would stay frozen: the known bug of the course notebook (COURSE_MAP, known issues).",
          "alt": "DoRA (<code>use_dora=True</code>): 0.8009 vs 0.8112, twice as slow per step. QLoRA (4-bit base): the head could not be trained (cell 14, 8.2).",
          "warn": "The course notebook's CAUSAL_LM + missing head is a known bug (COURSE_MAP \"Known issues\"); this code fixes it. The log prints <code>head modules ['classifier', 'pooler', 'classifier', 'score']</code>: PEFT's SEQ_CLS appends its default names to the same list, so duplicates appear (long models print 'head' instead of 'pooler'); <code>score</code> does not exist here and is ignored.",
          "say": "LoRA learns a small update B times A of rank 16 for every linear layer. B starts at zero, so training starts from the pretrained model. The head is in modules_to_save, so it is trained in full.",
          "ask": [
           [
            "Why is B zero and A random at the start?",
            "B = 0 makes the update zero, so training starts at the pretrained model. A must be random, or the gradient of B (which depends on A·x) would be zero."
           ],
           [
            "What does modules_to_save do?",
            "It keeps a fully trainable copy of those modules, trains it, and saves it with the adapter."
           ]
          ]
         },
         {
          "id": "r-trainable",
          "t": "Trainable: 3,253,259 (2.96%)",
          "k": "result",
          "loc": "Cell 11 · train.py L344–351 · per-model logs",
          "sum": "Science models 3,253,259 of 109.9M; long-context models 3,978,251 of 149.6M (2.66%).",
          "what": "The parameter counts printed for every model, checked by hand.",
          "code": "    if cfg[\"peft\"] != \"qlora\":\n        model.to(device)\n    n_train_params = sum(p.numel() for p in model.parameters() if p.requires_grad)\n    head_trainable = any(p.requires_grad and any(part in HEAD for part in n.split(\".\"))\n                         for n, p in model.named_parameters())\n    log(f\"params total {n_total / 1e6:.1f}M | trainable {n_train_params / 1e6:.2f}M \"\n        f\"({100 * n_train_params / n_total:.2f}%) | lora targets {len(enc_linears)} | \"\n        f\"head modules {head_names} trainable={head_trainable}\")",
          "num": "Science (d 768, FFN 3,072, 12 layers): 4 × 16 × (768 + 768) = 98,304 + 2 × 16 × (768 + 3,072) = 122,880 → 221,184 per layer × 12 = 2,654,208; + pooler 768 × 768 + 768 = 590,592 + classifier 768 × 11 + 11 = 8,459 → <b>3,253,259</b>. Long (22 layers): 16 × (3,072 + 1,536 + 3,072 + 1,920) = 153,600 per layer × 22 = 3,379,200; + head dense + norm 590,592 + classifier 8,459 → <b>3,978,251</b> (metrics.json).",
          "say": "For a science model: 221,184 LoRA weights per layer times 12, plus the pooler and classifier, gives 3,253,259, which is 2.96% of the model."
         },
         {
          "id": "m-optim-loss",
          "t": "Param groups, AdamW, scaler, loss",
          "k": "step",
          "loc": "Cell 11 · train.py L353–369",
          "sum": "Two AdamW groups (body, head) with base_lr; GradScaler for fp16; CrossEntropy with smoothing.",
          "what": "Trainable parameters are split into head and body groups; each keeps <code>base_lr</code> so the schedule can rescale it. <code>GradScaler</code> is enabled only for fp16 on CUDA. Optional class weights; <code>CrossEntropyLoss(label_smoothing=0.05)</code>.",
          "code": "    head_params = [p for n, p in model.named_parameters()\n                   if p.requires_grad and any(part in HEAD for part in n.split(\".\"))]\n    body_params = [p for n, p in model.named_parameters()\n                   if p.requires_grad and not any(part in HEAD for part in n.split(\".\"))]\n    groups = [g for g in (dict(params=body_params, lr=cfg[\"lr\"], base_lr=cfg[\"lr\"]),\n                          dict(params=head_params, lr=cfg[\"head_lr\"], base_lr=cfg[\"head_lr\"]))\n              if g[\"params\"]]\n    opt = torch.optim.AdamW(groups, weight_decay=cfg[\"wd\"])\n    use_amp = bool(cfg[\"fp16\"]) and device == \"cuda\"\n    scaler = torch.amp.GradScaler(\"cuda\", enabled=use_amp)\n...\n    loss_fn = nn.CrossEntropyLoss(weight=weight, label_smoothing=cfg[\"label_smoothing\"])",
          "why": "Separate groups allow a different head rate (not needed: both 3e-4). The scaler protects fp16 gradients.",
          "from": "AdamW: default optimiser of the course's Trainer (library default). Scaler: PyTorch AMP (Beyond the course).",
          "gone": "Without the GradScaler, small fp16 gradients can underflow to zero and those updates are lost.",
          "change": "A separate <code>head_lr</code> (for example 1e-3, the rate head-only training used): not needed, not tested in the final recipe (author notes F).",
          "alt": "Trainer creates the same AdamW for you (library default). Adafactor or 8-bit Adam (Beyond the course): not tested.",
          "say": "AdamW with two parameter groups, a gradient scaler for fp16, and cross-entropy with label smoothing."
         }
        ]
       },
       {
        "id": "f-predict",
        "t": "predict(): average window probs",
        "k": "func",
        "loc": "Cell 11 · train.py L371–399",
        "sum": "All windows of all documents → batches → softmax per window → arithmetic mean per document.",
        "what": "Under <code>@torch.no_grad()</code> and <code>model.eval()</code>: collects every window with its owner document, batches them by length (up to 49,152 tokens), applies softmax, and averages the window probabilities per document with <code>np.add.at</code> and a count. Returns to <code>model.train()</code>.",
        "code": "    @torch.no_grad()\n    def predict(docs, extra=0, L_eval=None, shuffle_seed=None, geo=False):\n...\n        wins, owner = [], []\n        for di, sents in enumerate(docs):\n            if shuffle_seed is not None and len(sents) > 1:\n                sents = list(sents)\n                random.Random(shuffle_seed * 100003 + di).shuffle(sents)\n            for w in eval_windows(sents, L_eval or L, cfg[\"tta_windows\"], cfg[\"crop\"], extra):\n                wins.append(w); owner.append(di)\n...\n        model.eval()\n        for b in make_batches(lengths, cfg[\"eval_max_tokens\"], cfg[\"eval_bs\"], False, None):\n            ids, att = collate([wins[i] for i in b])\n            with torch.autocast(\"cuda\", dtype=torch.float16, enabled=use_amp):\n                logits = model(input_ids=ids, attention_mask=att).logits\n            probs[b] = torch.softmax(logits.float(), -1).cpu().numpy()\n        out = np.zeros((len(docs), K), np.float64)\n        np.add.at(out, owner, np.log(probs + 1e-9) if geo else probs)     # geo: average log-probabilities\n        out /= np.bincount(owner, minlength=len(docs))[:, None]\n        if geo:\n            out = np.exp(out)\n            out /= out.sum(1, keepdims=True)\n        model.train()\n        return out.astype(np.float32)",
        "why": "Evidence is spread through the document; averaging lets windows with evidence outvote a flat, unsure window. no_grad keeps no activations, so inference batches can be 6× larger.",
        "from": "Student's own function. <code>model.eval()</code> / no_grad in the course: the week-5 lecture notebook evaluation cells.",
        "gone": "No validation or test predictions.",
        "change": "Geometric mean of windows (<code>geo=True</code>): gte 0.8188 vs 0.8159, scibert 0.8167 vs 0.8158, within noise.",
        "alt": "Max over windows, or a learned pooling over windows (future work).",
        "say": "At inference every window is scored, and the probabilities of a document's windows are averaged.",
        "ask": [
         [
          "Why arithmetic mean of probabilities here but log-probabilities across models?",
          "Both were tested for windows and were within noise, so the simpler one stayed. For models the geometric mean respects a confident 'no'; the arithmetic one was also equal (0.8209 vs 0.8207)."
         ]
        ]
       },
       {
        "id": "m-step4-loop",
        "t": "4 · Training loop (time-driven)",
        "k": "step",
        "loc": "Cell 11 · train.py L401–541",
        "sum": "Length-bucketed batches until progress = max(data share, time share) reaches 1; fp16 steps; evaluations.",
        "what": "Sets up the training and held-out documents, token lengths (window + 2), the budget and counters. Then, per batch: compute progress and the learning rate, build windows, forward in fp16, loss, scaled backward, unscale, clip, step, update; add the step's time to <code>train_time</code>; evaluate when progress passes k / n_evals.",
        "code": "    # ---- 4. training loop (schedule driven by progress = max(data seen, time used))\n    tr_docs = [tr_docs_all[i] for i in tr_idx]\n    va_docs = [tr_docs_all[i] for i in va_idx]\n    y_tr, y_va = y_all[tr_idx], y_all[va_idx]\n    soft_tr = soft_all[tr_idx] if soft_all is not None else None\n    kw = max(1, cfg[\"train_windows\"])                 # tokens a document contributes to a batch\n    tr_lengths = np.minimum(doc_len[tr_idx], kw * L) + 2 * kw\n    budget_s = cfg[\"train_min\"] * 60.0\n    target_docs = cfg[\"epochs\"] * len(tr_docs)\n    max_tokens = cfg[\"max_tokens\"]\n    history, best = [], dict(f1=-1.0)\n    seen = step = 0\n    train_time = 0.0\n    next_eval = 1\n    run_loss, run_n = 0.0, 0\n    done = False\n    model.train()",
        "why": "A hand-written loop gives four things Trainer does not: a schedule tied to a time budget, token-budget batches, window averaging, and soft targets.",
        "gone": "No training.",
        "change": "See the children: stop rule, schedule, step order.",
        "alt": "Trainer with fixed epochs or steps (week-7 lecture notebook cell 41, week-8 lecture notebook cell 46). A time-based stop would need a custom callback (Beyond the course).",
        "c": [
         {
          "id": "m-progress",
          "t": "progress, stop rule, train_time",
          "k": "step",
          "loc": "Cell 11 · train.py L474–482, L527–529",
          "sum": "progress = max(seen / target_docs, train_time / budget_s); stop at 1; lr set from progress.",
          "what": "Before each batch the progress is computed; at 1.0 training stops. Every parameter group gets <code>base_lr × lr_scale(progress)</code>. After the step, the step's seconds are added to <code>train_time</code>, which counts only training steps, not evaluation.",
          "code": "    while not done:\n        for b in make_batches(tr_lengths, max_tokens, cfg[\"bs\"], True, rng):\n            t = time.time()\n            progress = max(seen / target_docs, train_time / budget_s)\n            if progress >= 1.0:\n                done = True\n                break\n            for g in opt.param_groups:\n                g[\"lr\"] = g[\"base_lr\"] * lr_scale(progress)\n...\n            run_loss += loss.item() * len(b); run_n += len(b)\n            seen += len(b); step += 1\n            train_time += time.time() - t",
          "why": "Every model ends exactly on its budget with the learning rate at zero, so the 12 runs fit one session and each encoder of a family gets the same time.",
          "from": "Student's own design. Step-based schedules in the course: week-7 cell 41 (<code>warmup_steps</code>).",
          "gone": "Without the time share, training stops only at the epoch cap: 8 epochs of a long teacher at about 8.8 documents per second is 8 × 6,666 / 8.8 ≈ 6,060 s, about 101 minutes instead of 40.",
          "change": "Bigger budgets: specter2 20 vs 40 min 0.811 vs 0.813; gte 60 vs 100 min no gain (cell 14, 8.5).",
          "alt": "Fixed epochs or <code>max_steps</code>, as in the course Trainer (week-7 lecture notebook cell 41, week-8 lecture notebook cell 46).",
          "num": "gte teacher: time share reached 1 at 3.18 of 8 epochs; specter2 teacher at 7.41 of 40 (logs).",
          "say": "Progress is whichever is larger, the share of data seen or the share of time used; at 1 the run stops and the learning rate has reached zero."
         },
         {
          "id": "f-lr-scale",
          "t": "lr_scale(): warm-up + cosine",
          "k": "func",
          "loc": "Cell 11 · train.py L444–447",
          "sum": "p &lt; 0.06: p / 0.06; else 0.5 (1 + cos(π min(1, (p − 0.06) / 0.94))).",
          "what": "Maps progress p in [0, 1] to a multiplier of the peak rate: linear rise to 1 at p = 0.06, then a cosine fall to 0 at p = 1.",
          "code": "    def lr_scale(p):\n        if p < cfg[\"warmup\"]:\n            return p / cfg[\"warmup\"]\n        return 0.5 * (1 + math.cos(math.pi * min(1.0, (p - cfg[\"warmup\"]) / (1 - cfg[\"warmup\"]))))",
          "why": "Warm-up protects the random head and AdamW's empty moments; cosine decay ends with tiny steps, which settles the weights before the single teacher evaluation.",
          "from": "Linear warm-up: week-7 cell 41. Cosine shape: Beyond the course.",
          "gone": "Constant 3e-4: no warm-up and no decay; not tested.",
          "change": "Linear decay (the Trainer default) instead of cosine: not tested.",
          "alt": "Step-based schedule from <code>transformers.get_cosine_schedule_with_warmup</code> (Beyond the course).",
          "num": "p = 0.03 → 1.5e-4; p = 0.53 → (0.53 − 0.06) / 0.94 = 0.5, cos(π/2) = 0 → 1.5e-4.",
          "say": "The learning rate rises for the first 6% of progress, then follows a cosine down to zero."
         },
         {
          "id": "m-forward",
          "t": "Windows → collate → fp16 forward",
          "k": "step",
          "loc": "Cell 11 · train.py L483–497",
          "sum": "Build a view per document, optional masking, pad into a batch, run the model under fp16 autocast.",
          "what": "<code>train_views(mixed(i), ...)</code> for each document in the batch; optional token masking; <code>collate</code> adds [CLS]/[SEP] and the attention mask; the forward runs under autocast and the logits are cast to fp32. With several windows per document their logits are averaged.",
          "code": "            try:\n                views = [train_views(mixed(i), L, rng, cfg[\"shuffle_sent\"], cfg[\"crop\"], cfg[\"train_windows\"])\n                         for i in b]\n                flat = [w for v in views for w in v]\n                if cfg[\"mask_prob\"] > 0:              # regulariser: hide a random share of the tokens\n                    flat = [np.where(np_rng.random(len(w)) < cfg[\"mask_prob\"], mask_id, w) for w in flat]\n                ids, att = collate(flat)\n                yb = torch.from_numpy(y_tr[b]).long().to(device)\n                with torch.autocast(\"cuda\", dtype=torch.float16, enabled=use_amp):\n                    logits = model(input_ids=ids, attention_mask=att).logits\n                logits = logits.float()\n                if len(flat) > len(b):                # average the window logits of each document\n                    own = torch.tensor([j for j, v in enumerate(views) for _ in v], device=device)\n                    summed = torch.zeros(len(b), K, device=device).index_add_(0, own, logits)\n                    logits = summed / torch.bincount(own, minlength=len(b)).unsqueeze(1)",
          "why": "fp16 for speed on the T4; fp32 logits so the softmax and loss are computed accurately.",
          "from": "Forward pass with <code>input_ids</code> and <code>attention_mask</code>: <code>notes/notebooks/hf-repo/task-specific-finetuning.md</code> (model call); mixed precision: <code>notes/notebooks/hf-repo/pretraining-gpt.md</code> cell 70.",
          "gone": "No logits, so no loss and no learning.",
          "change": "fp32 forward: slower and more memory; not measured. Three windows per document: specter2 0.8131 → 0.8056 (author notes B).",
          "alt": "bf16 autocast on newer GPUs (not on a T4; pretraining-gpt cells 70–71).",
          "say": "Each document gives one window; the batch is padded, and the model runs in fp16."
         },
         {
          "id": "m-loss",
          "t": "Loss: smoothed CE or soft target",
          "k": "step",
          "loc": "Cell 11 · train.py L498–508",
          "sum": "Teachers: CrossEntropy(label_smoothing). Students: −Σ (0.5 smoothed one-hot + 0.5 q) · log_softmax.",
          "what": "Without soft labels: <code>loss_fn(logits, yb)</code>. With them: build the smoothed one-hot, mix it with the teacher row (a = 0 if the row is all zeros) and take the soft cross-entropy. A non-finite loss stops the run.",
          "code": "                if soft_tr is None:\n                    loss = loss_fn(logits, yb)\n                else:                                 # target = mix of the smoothed label and the teacher\n                    eps = cfg[\"label_smoothing\"]\n                    hard = torch.full_like(logits, eps / K).scatter_(1, yb[:, None], 1 - eps + eps / K)\n                    soft = torch.from_numpy(soft_tr[b]).to(device)\n                    a = cfg[\"soft_alpha\"] * (soft.sum(1, keepdim=True) > 0).float()\n                    target = (1 - a) * hard + a * soft\n                    loss = -(target * torch.log_softmax(logits, -1)).sum(1).mean()\n                if not torch.isfinite(loss):\n                    raise FloatingPointError(\"non-finite loss\")",
          "why": "Soft cross-entropy is the general form: with a one-hot target it equals ordinary cross-entropy.",
          "from": "Knowledge distillation: <code>notes/speech/speech-part-3.md</code> p92 (FastSpeech). Soft cross-entropy: Beyond the course.",
          "gone": "No gradient signal.",
          "change": "soft_alpha 0 = labels only (the teachers), 1 = teacher only; 0.5 was not tuned. Smoothing 0.15 (with other regularisers): null.",
          "alt": "KL divergence to temperature-softened teacher probabilities, the classic distillation loss (Beyond the course): not tested.",
          "num": "Students' final running loss 0.64–0.72; teachers' 0.76–0.79 (logs).",
          "say": "Teachers use cross-entropy with smoothing. Students use the same loss against a soft target, half label and half teacher."
         },
         {
          "id": "m-step-order",
          "t": "Step order with the scaler",
          "k": "step",
          "loc": "Cell 11 · train.py L509–515",
          "sum": "zero_grad → scale(loss).backward → unscale_ → clip 1.0 → scaler.step → scaler.update.",
          "what": "Gradients are cleared, the scaled loss is back-propagated, the gradients are unscaled, clipped to norm 1, the optimiser steps (skipped if any gradient is inf/NaN), and the scale is updated.",
          "code": "                opt.zero_grad(set_to_none=True)\n                scaler.scale(loss).backward()\n                scaler.unscale_(opt)\n                torch.nn.utils.clip_grad_norm_([p for g in opt.param_groups for p in g[\"params\"]],\n                                               cfg[\"grad_clip\"])\n                scaler.step(opt)\n                scaler.update()",
          "why": "Unscale before clipping, or the clip would act on gradients multiplied by the scale (for example 65,536). zero_grad anywhere before backward is fine; between backward and step would be the bug.",
          "from": "Basic loop (zero_grad, backward, step): the week-5 lecture notebook, cell 18. Scaler order: PyTorch AMP documentation (Beyond the course).",
          "gone": "Without <code>unscale_</code>, clipping acts on scaled gradients (toy: 0.5 becomes 0.0000153, the update almost vanishes). Without <code>zero_grad</code>, gradients of earlier steps keep adding up.",
          "change": "zero_grad between backward and step would delete this step's gradients: no learning.",
          "alt": "Trainer with <code>fp16=True</code> does the same order inside (week-7 lecture notebook cell 41).",
          "num": "Toy: true norm 0.5 → scaled 32,768. Clip-then-unscale would leave 0.0000153; unscale-then-clip leaves 0.5 (<code>study/nppe1-explained/index.html</code> ch. 8).",
          "say": "Zero the gradients, scale the loss and backward, unscale, clip, step, update the scaler. Unscale must come before clipping.",
          "ask": [
           [
            "Why unscale before clipping?",
            "The scaler multiplied the gradients; clipping scaled gradients would clip at the wrong norm."
           ],
           [
            "What does scaler.update do?",
            "If a step had inf/NaN gradients it lowers the scale (and that step was skipped); otherwise it slowly raises it."
           ]
          ]
         },
         {
          "id": "c-guards",
          "t": "Guards: non-finite loss, OOM",
          "k": "check",
          "loc": "Cell 11 · train.py L507–508, L521–526",
          "sum": "NaN/Inf loss raises; CUDA out-of-memory skips the batch and cuts max_tokens by 25%.",
          "what": "<code>torch.isfinite(loss)</code> stops a diverging run. On <code>OutOfMemoryError</code> the gradients are cleared, the cache emptied, the token cap multiplied by 0.75 and the batch loop restarted.",
          "code": "                if not torch.isfinite(loss):\n                    raise FloatingPointError(\"non-finite loss\")\n...\n            except torch.cuda.OutOfMemoryError:\n                opt.zero_grad(set_to_none=True)\n                torch.cuda.empty_cache()\n                max_tokens = int(max_tokens * 0.75)\n                log(f\"OOM: max_tokens -> {max_tokens}\")\n                break",
          "why": "A long unattended run must not silently train on NaNs or die on one oversized batch.",
          "from": "Student's own guards.",
          "gone": "A run whose loss became NaN would keep stepping and save useless weights. One oversized batch would crash the run and lose up to an hour of training.",
          "change": "Another cut factor than 0.75: not tested (the fallback never fired).",
          "alt": "The course's advice for out-of-memory: halve the batch size and double gradient accumulation (week-8 lecture notebook cell 48).",
          "num": "Never fired: every run exited with code 0 and kept final_max_tokens 8192 (metrics.json).",
          "say": "If the loss becomes NaN the run stops; if memory runs out, the batch size in tokens drops by a quarter."
         },
         {
          "id": "f-evaluate",
          "t": "evaluate(): score + keep best",
          "k": "func",
          "loc": "Cell 11 · train.py L451–472",
          "sum": "Predict the held-out fold, macro-F1 and accuracy, log, keep the best weights in memory.",
          "what": "Swaps in EMA weights (no-op), runs <code>predict(va_docs)</code>, computes macro-F1 and accuracy, appends to <code>history</code>, logs an EVAL line, and if the F1 is the best so far copies the trainable weights to CPU with the probabilities. Snapshots (off) would also be kept here.",
          "code": "    def evaluate(progress):\n        t = time.time()\n        swap_ema()                                    # averaged weights in (no-op without ema)\n        pv = predict(va_docs)\n        pred = pv.argmax(1)\n        f1 = f1_score(y_va, pred, average=\"macro\")\n        acc = accuracy_score(y_va, pred)\n        history.append(dict(progress=round(progress, 3), epoch=round(seen / len(tr_docs), 2),\n                            train_min=round(train_time / 60, 1), macro_f1=round(float(f1), 5),\n                            acc=round(float(acc), 5), loss=round(run_loss / max(run_n, 1), 4)))\n        log(f\"EVAL progress {progress:.2f} epoch {seen / len(tr_docs):.2f} train_min {train_time / 60:.1f} \"\n            f\"loss {run_loss / max(run_n, 1):.4f} | val macro-F1 {f1:.4f} acc {acc:.4f} \"\n            f\"(eval {time.time() - t:.0f}s)\")\n        if f1 > best[\"f1\"]:\n            best.update(f1=float(f1), acc=float(acc), probs=pv, progress=progress,\n                        state={n: p.detach().cpu().clone() for n, p in model.named_parameters()\n                               if p.requires_grad})\n...\n        swap_ema()                                    # back to the raw weights for further training",
          "why": "The best checkpoint is restored at the end. For teachers there is only one evaluation, so nothing is chosen.",
          "from": "Student's own function; macro-F1 from scikit-learn.",
          "gone": "No held-out score, no saved validation probabilities, no teacher probabilities for stage 2.",
          "change": "See <code>n_evals</code>.",
          "alt": "Save checkpoints to disk; keeping only the trainable weights (about 3–4M) in memory is enough.",
          "say": "Evaluation scores the held-out fold with macro-F1 and keeps the best trainable weights."
         }
        ]
       },
       {
        "id": "m-step5-outputs",
        "t": "5 · Restore best, save outputs",
        "k": "step",
        "loc": "Cell 11 · train.py L543–614",
        "sum": "Restore the best weights; write val_probs, val_pred.csv, metrics.json; then test probs + submission.",
        "what": "Copies the best trainable weights back, saves the held-out probabilities and predictions, writes <code>metrics.json</code> (config, counts, scores, history, per-class F1, speed, memory), then predicts the test set if asked, runs any inference variants in a try block, and logs DONE.",
        "code": "    # ---- 5. restore the best adapter, predict test, save everything\n    with torch.no_grad():\n        for n, p in model.named_parameters():\n            if n in best[\"state\"]:\n                p.copy_(best[\"state\"][n].to(p.device))\n    np.save(os.path.join(out_dir, \"val_probs.npy\"), best[\"probs\"])\n    pd.DataFrame(dict(id=train[\"id\"].values[va_idx], label=[classes[i] for i in y_va],\n                      pred=[classes[i] for i in best[\"probs\"].argmax(1)])\n                 ).to_csv(os.path.join(out_dir, \"val_pred.csv\"), index=False)\n    per_class = f1_score(y_va, best[\"probs\"].argmax(1), average=None, labels=list(range(K)))\n    metrics = dict(exp=cfg[\"exp\"], config=cfg, classes=classes, n_train=len(tr_idx), n_val=len(va_idx),\n                   params_total=n_total, params_trainable=n_train_params, head_trainable=head_trainable,\n                   best_macro_f1=best[\"f1\"], best_acc=best[\"acc\"], best_progress=best[\"progress\"],\n                   history=history, per_class_f1=[round(float(x), 4) for x in per_class],\n                   train_min=round(train_time / 60, 2), docs_per_s=round(seen / max(train_time, 1e-9), 2),\n                   epochs_done=round(seen / len(tr_docs), 2), final_max_tokens=max_tokens,\n                   gpu_mem_gb=round(torch.cuda.max_memory_allocated() / 2**30, 1) if device == \"cuda\" else 0,\n                   token_len_p50_p95=[int(x) for x in np.percentile(doc_len, [50, 95])])",
        "why": "Everything cell 16 and cell 20 need is on disk per run, so the notebook can combine the runs afterwards.",
        "gone": "Without restoring, the last weights are used. Here that changes nothing: teachers have one evaluation, and the students' last evaluation was the best in every run. Without the saved files, cells 16 and 20 have nothing to combine.",
        "change": "Saving full model weights too: not needed, the probabilities are enough for the ensemble, and they are small.",
        "alt": "Trainer's <code>load_best_model_at_end</code> with a saved checkpoint (week-7 lecture notebook cell 41).",
        "c": [
         {
          "id": "c-metrics-first",
          "t": "metrics.json saved before test",
          "k": "check",
          "loc": "Cell 11 · train.py L561–570",
          "sum": "Scores are on disk before the test pass, so a failure there cannot lose them.",
          "what": "<code>metrics.json</code> is written, then <code>predict(te_docs)</code> runs, its length is asserted, and <code>test_probs.npy</code> and <code>submission.csv</code> are written.",
          "code": "    with open(os.path.join(out_dir, \"metrics.json\"), \"w\") as f:      # saved now, so a failure in the\n        json.dump(metrics, f, indent=1)                              # test pass cannot lose the scores\n    if cfg[\"predict_test\"]:\n        t = time.time()\n        pt = predict(te_docs)\n        assert len(pt) == len(test), f\"{len(pt)} test predictions for {len(test)} ids\"\n        np.save(os.path.join(out_dir, \"test_probs.npy\"), pt)\n        pd.DataFrame(dict(id=test[\"id\"].values, label=[classes[i] for i in pt.argmax(1)])\n                     ).to_csv(os.path.join(out_dir, \"submission.csv\"), index=False)\n        metrics[\"test_predict_s\"] = round(time.time() - t, 1)",
          "why": "The test pass is the last long step (about 95 s or 250 s); a crash there should not cost the validation work.",
          "from": "Student's own design (author notes, step 5).",
          "gone": "If the test pass crashed, the run's validation results would be lost with it, wasting 25–60 minutes of training.",
          "change": "Writing metrics.json once at the very end: simpler, but a late crash loses everything.",
          "alt": "Save after every evaluation: not needed for runs under 70 minutes.",
          "num": "Students' test_predict_s: 95–97 s (science), 251–252 s (long) (metrics.json).",
          "say": "I save the validation results before predicting the test set, so a late failure can't lose them."
         },
         {
          "id": "m-variants-done",
          "t": "Inference variants, DONE line",
          "k": "step",
          "loc": "Cell 11 · train.py L579–614",
          "sum": "Optional variants in try/except; total minutes added; final metrics.json; DONE log line.",
          "what": "Variants (snapshots, eval_lens, geometric, shuffles) run only if switched on and cannot crash the run. Then <code>total_min</code> is added and metrics.json rewritten. The DONE line is what run_all echoes.",
          "code": "    try:      # optional inference variants; the main outputs above are already on disk\n        mf1 = lambda p: float(f1_score(y_va, p.argmax(1), average=\"macro\"))\n...\n        log(\"variants:\", {k: round(v, 4) for k, v in metrics.items() if k.endswith(\"_macro_f1\")})\n    except Exception as e:\n        log(\"inference variants failed:\", repr(e))\n    metrics[\"total_min\"] = round((time.time() - T0) / 60, 2)\n    with open(os.path.join(out_dir, \"metrics.json\"), \"w\") as f:\n        json.dump(metrics, f, indent=1)\n    log(f\"DONE {cfg['exp']} best val macro-F1 {best['f1']:.4f} at progress {best['progress']:.2f} | \"\n        f\"total {metrics['total_min']} min\")",
          "why": "Extra experiments must never risk the main outputs, which are already saved.",
          "gone": "Without the try block, a bug in an experimental variant could end the run with an error, and run_all would report a failure although the main outputs were fine.",
          "change": "Switching variants on adds inference passes; all were neutral (author notes B–C).",
          "alt": "Score variants later in a separate script; that would need the trained weights saved.",
          "num": "Every run logged <code>variants: {'best_macro_f1': …}</code> only, since all variants were off.",
          "say": "The optional variants are inside a try block, so they can never break the main outputs."
         }
        ]
       }
      ]
     }
    ]
   },
   {
    "id": "s11-stage1",
    "t": "11 · Configs & stage 1 (teachers)",
    "k": "stage",
    "loc": "Cells 12–13",
    "sum": "COMMON + ENCODERS + make_config build 12 configs; run_all trains the 6 teachers one by one.",
    "what": "Defines the shared settings (<code>COMMON</code>), the six encoders (<code>ENCODERS</code>), <code>make_config(role, encoder, fold, minutes)</code>, the teacher and student lists, saves all configs to <code>run_configs.json</code>, and trains the six teachers with <code>run_all</code>, each as its own process.",
    "code": "print(\"Stage 1 models\")\nshow(TEACHERS)\nprint()\nrun_all(TEACHERS)",
    "why": "Every model's full configuration is built in one place and saved, so the run is reproducible and the examiner can see each model's settings in one table.",
    "from": "Student's own pipeline (author notes, cell 13). Subprocess and threading: Python standard library.",
    "gone": "Nothing would be trained; cell 16 would have no outputs to read.",
    "change": "SMOKE = True keeps 3 teachers and 2 students with 1-minute budgets.",
    "alt": "Train inside the notebook process with a loop over configs; GPU memory would build up between models and one crash would stop everything.",
    "num": "All six teachers: exit code 0. Held-out macro-F1: gte f0 0.8014, gte f1 0.7866, granite f2 0.8009, specter2 f0 0.8021, scibert f1 0.7972, scincl f2 0.8018. Minutes 27.6–45.3. Epochs 3.2 (long) and 7.4 (science) (run log run log).",
    "say": "COMMON holds what every model shares, ENCODERS what differs per encoder, and make_config adds the role and fold. Six teachers run one after another; each finished with exit code 0.",
    "ask": [
     [
      "Why does each teacher run as a separate process?",
      "Fresh GPU memory for each model, a crash or hang cannot kill the notebook, and each model has its own log."
     ],
     [
      "Why are gte fold 1 (0.7866) and the others different?",
      "Folds differ in difficulty: in development gte also scored 0.819 on fold 0 and 0.787 on fold 1. Two seeds of one recipe also differ by up to 0.8 points."
     ]
    ],
    "c": [
     {
      "id": "cf-common",
      "t": "COMMON (shared settings)",
      "k": "config",
      "loc": "Cell 13 lines 1–7",
      "sum": "LoRA r 16/α 32/dropout 0.1, lr 3e-4, wd 0.01, warm-up 0.06, clip 1, smoothing 0.05, fp16, windows.",
      "what": "The settings every model shares, overriding DEFAULTS: PEFT, optimiser, schedule, loss, precision, batch caps, long-document handling, seed and two evaluations (teachers later change it to one).",
      "code": "COMMON = dict(                                            # shared by every model in this notebook\n    peft=\"lora\", r=16, alpha=32, dropout=0.1,             # LoRA on every linear layer; the head is trained in full\n    lr=3e-4, wd=0.01, warmup=0.06, grad_clip=1.0,         # AdamW, warmup then cosine decay\n    label_smoothing=0.05, fp16=True,\n    max_tokens=8192, bs=32,                               # batch: at most 8,192 padded tokens and 32 documents\n    crop=\"random\", shuffle_sent=0.5, tta_windows=4,       # long-document handling (section 4)\n    seed=SEED, n_evals=2)                                 # students: two evaluations, the better checkpoint is kept",
      "why": "One source of truth for the recipe; only model, length, pooling, folds and minutes differ between models.",
      "from": "Values chosen in section 8 (cell 14) or held fixed (cell 10 table).",
      "gone": "Every run would fall back to DEFAULTS, for example n_evals 4 and no explicit seed.",
      "change": "See the DEFAULTS nodes for each setting's measured alternatives.",
      "alt": "Settings tuned per encoder: only the learning rate was compared on several encoders, and 3e-4 was best or tied on every one (author notes F).",
      "say": "COMMON is the recipe that all twelve models share."
     },
     {
      "id": "cf-encoders",
      "t": "ENCODERS + SOFT path",
      "k": "config",
      "loc": "Cell 13 lines 9–17",
      "sum": "Six checkpoints with max_len, pooling and an epoch cap; SOFT = teacher_probs.npy path.",
      "what": "gte and granite: 1,024 tokens, cls pooling, epochs ≤ 8. specter2, scibert, scincl, specter: 512 tokens, pooling \"mean\" (ignored by BERT), epochs ≤ 40. <code>SOFT</code> is where cell 19 saves the teacher probabilities.",
      "code": "ENCODERS = {    # epochs is only an upper bound; the time budget ends training first\n    \"gte\":      dict(model=\"Alibaba-NLP/gte-modernbert-base\",          max_len=1024, pooling=\"cls\",  epochs=8),\n    \"granite\":  dict(model=\"ibm-granite/granite-embedding-english-r2\", max_len=1024, pooling=\"cls\",  epochs=8),\n    \"specter2\": dict(model=\"allenai/specter2_base\",                    max_len=512,  pooling=\"mean\", epochs=40),\n    \"scibert\":  dict(model=\"allenai/scibert_scivocab_uncased\",         max_len=512,  pooling=\"mean\", epochs=40),\n    \"scincl\":   dict(model=\"malteos/scincl\",                           max_len=512,  pooling=\"mean\", epochs=40),\n    \"specter\":  dict(model=\"sentence-transformers/allenai-specter\",    max_len=512,  pooling=\"mean\", epochs=40),\n}\nSOFT = WORK + \"/teacher_probs.npy\"                        # out-of-fold teacher probabilities, written in section 10",
      "why": "The epoch cap is only an upper bound: the time budget ends training first.",
      "from": "Model selection, cell 9.",
      "gone": "make_config would have no models to build.",
      "change": "A fifth science model would get 1/10 of the vote (and the other four less); the long models keep 1/4 each. Not tested.",
      "alt": "Other encoder sets: the six best of 13 compared checkpoints were kept; adding weaker backbones to the average lowered it (author write-up item 7).",
      "warn": "<code>pooling=\"mean\"</code> has no effect on the four BERT models (they always use the [CLS] pooler).",
      "say": "Two long-context encoders read 1,024 tokens; four science encoders read 512."
     },
     {
      "id": "f-make-config",
      "t": "make_config(role, encoder, fold, min)",
      "k": "func",
      "loc": "Cell 13 lines 20–29",
      "sum": "COMMON + ENCODERS[encoder] + name/fold/minutes; teacher or student overrides; SMOKE overrides.",
      "what": "Teacher: <code>n_folds=3, predict_test=False, n_evals=1</code> (scored once, at the end). Student: <code>n_folds=5, predict_test=True, soft_labels=SOFT, soft_alpha=0.5</code> (n_evals stays 2). The run name is <code>role_encoder_foldN</code>.",
      "code": "def make_config(role, encoder, fold, minutes):\n    \"\"\"Full train.py configuration of one model. role: \"teacher\" (stage 1) or \"student\" (stage 2).\"\"\"\n    cfg = dict(COMMON, **ENCODERS[encoder], exp=\"%s_%s_fold%d\" % (role, encoder, fold), fold=fold, train_min=minutes)\n    if role == \"teacher\":                                 # 3-fold split, scored once at the end, no test predictions\n        cfg.update(n_folds=3, predict_test=False, n_evals=1)\n    else:                                                 # label + teacher probabilities, predicts the test set\n        cfg.update(n_folds=5, predict_test=True, soft_labels=SOFT, soft_alpha=0.5)\n    if SMOKE:\n        cfg.update(train_min=1.0, subsample=0.1, val_subsample=0.3, test_limit=len(test) if role == \"student\" else 0)\n    return cfg",
      "why": "One shared function builds every configuration, so teachers and students differ only where intended.",
      "from": "Student's own function (the notebook review guide asked for a shared config function, author notes).",
      "gone": "Twelve hand-written dictionaries, with room for copy mistakes.",
      "change": "Teacher n_evals 2 would pick a checkpoint on the held-out fold and make 0.8095 optimistic.",
      "alt": "A dataclass or a YAML file per model.",
      "say": "One function builds every model's configuration from the shared settings, the encoder table, the role and the fold.",
      "ask": [
       [
        "Why n_evals = 1 for teachers?",
        "With one evaluation no checkpoint is chosen on the held-out fold, so the out-of-fold score stays clean."
       ]
      ]
     },
     {
      "id": "d-fold-plan",
      "t": "TEACHERS / STUDENTS fold plan",
      "k": "decision",
      "loc": "Cell 13 lines 32–35",
      "sum": "Teachers: each of 3 folds held out by one long and one science model. Students: 5-fold, 60/25 min.",
      "what": "Teachers: gte f0, gte f1, granite f2 (40 min); specter2 f0, scibert f1, scincl f2 (25 min). Students: gte f3, granite f1 (60 min); specter2 f2, scibert f0, scincl f4, specter f1 (25 min).",
      "code": "TEACHERS = [make_config(\"teacher\", e, f, 40) for e, f in ((\"gte\", 0), (\"gte\", 1), (\"granite\", 2))] + \\\n           [make_config(\"teacher\", e, f, 25) for e, f in ((\"specter2\", 0), (\"scibert\", 1), (\"scincl\", 2))]\nSTUDENTS = [make_config(\"student\", e, f, 60) for e, f in ((\"gte\", 3), (\"granite\", 1))] + \\\n           [make_config(\"student\", e, f, 25) for e, f in ((\"specter2\", 2), (\"scibert\", 0), (\"scincl\", 4), (\"specter\", 1))]",
      "why": "Each teacher fold is held out by exactly one model of each family, so every training document gets one out-of-fold prediction per family. Long models get longer budgets because they are about 4× slower.",
      "from": "Student's own plan: six teachers on three folds, so that both stages fit one T4 session.",
      "gone": "Missing a fold for one family would leave documents without that family's prediction.",
      "change": "More teachers per fold (for example 5 folds) would give better soft targets but did not fit one session.",
      "alt": "Two models of each family per fold (more compute).",
      "warn": "author notes says each student holds out a different 20%. Not exactly: granite and specter both hold out fold 1. Within each family the held-out folds differ, and all five folds are held out by some student.",
      "say": "Each fold is left out by exactly one long model and one science model, so every training document gets one prediction from each family, from a model that never saw it.",
      "ask": [
       [
        "Why 3 folds for teachers but 5 for students?",
        "Teachers only need one clean prediction per document per family, and 3 folds is the cheapest way. Students use 5 folds so each trains on 80% and keeps only 20% to pick a checkpoint."
       ]
      ]
     },
     {
      "id": "st-run-configs",
      "t": "run_configs.json + show()",
      "k": "step",
      "loc": "Cell 13 lines 36–44",
      "sum": "SMOKE subset, all configs saved to run_configs.json, show() prints a table per stage.",
      "what": "In SMOKE mode only 3 teachers and 2 students are kept. All configurations are dumped to <code>run_configs.json</code>. <code>show()</code> prints run, model, max_len, pooling, folds, held-out fold, minutes, evaluations and predict_test.",
      "code": "if SMOKE:                                                 # dry run: three teachers and two students are enough\n    TEACHERS, STUDENTS = [TEACHERS[0], TEACHERS[3], TEACHERS[4]], [STUDENTS[0], STUDENTS[2]]\nwith open(WORK + \"/run_configs.json\", \"w\") as f:\n    json.dump({\"common\": COMMON, \"encoders\": ENCODERS, \"teachers\": TEACHERS, \"students\": STUDENTS}, f, indent=1)\n...\ndef show(configs):\n    cols = [\"exp\", \"model\", \"max_len\", \"pooling\", \"n_folds\", \"fold\", \"train_min\", \"n_evals\", \"predict_test\"]\n    print(pd.DataFrame(configs)[cols].rename(columns={\"exp\": \"run\", \"fold\": \"held-out fold\"}).to_string(index=False))",
      "why": "Reproducibility: every model's exact settings are saved with the outputs and printed before training.",
      "gone": "The settings would exist only in memory and in 12 separate logs.",
      "change": "SMOKE = True: 3 teachers and 2 students, 1-minute budgets, 10% of the training folds and 30% of the held-out fold (author notes D).",
      "alt": "An experiment tracker such as Weights &amp; Biases, which the course's pretraining-gpt notebook uses.",
      "num": "Printed table: teachers n_folds 3, n_evals 1, predict_test False; students n_folds 5, n_evals 2, predict_test True (run log run log).",
      "say": "Every configuration is saved to run_configs.json and printed, so nothing is hidden."
     },
     {
      "id": "f-run-all",
      "t": "run_all(): one process per model",
      "k": "func",
      "loc": "Cell 13 lines 51–75",
      "sum": "Popen(python train.py &lt;json&gt;) per config; log to file, echo key lines; watchdog; one retry.",
      "what": "For each config: start <code>train.py</code> with <code>CUDA_VISIBLE_DEVICES=0</code>, <code>TOKENIZERS_PARALLELISM=false</code>, <code>PYTHONUNBUFFERED=1</code>; write every line to <code>logs/&lt;run&gt;.log</code> and echo lines containing SHOW keywords (gpu, train docs, params, EVAL, DONE, Error, Traceback, OOM); record exit code and minutes in <code>STATUS</code>.",
      "code": "def run_all(configs):\n...\n    os.makedirs(WORK + \"/logs\", exist_ok=True)\n    env = dict(os.environ, CUDA_VISIBLE_DEVICES=\"0\", TOKENIZERS_PARALLELISM=\"false\", PYTHONUNBUFFERED=\"1\")\n    for cfg in configs:\n        for attempt in (1, 2):\n            t = time.time()\n            p = subprocess.Popen([sys.executable, \"train.py\", json.dumps(cfg)], stdout=subprocess.PIPE,\n                                 stderr=subprocess.STDOUT, text=True, env=env)\n            guard = threading.Timer((cfg[\"train_min\"] + 40) * 60, p.kill)\n            guard.start()\n            with open(\"%s/logs/%s.log\" % (WORK, cfg[\"exp\"]), \"w\") as f:\n                for line in p.stdout:\n                    f.write(line)\n                    if any(k in line for k in SHOW):\n                        print(\"[%s] %s\" % (cfg[\"exp\"], line), end=\"\", flush=True)\n            code = p.wait()\n            guard.cancel()\n            minutes = (time.time() - t) / 60\n            if code == 0 or minutes > 8 or attempt == 2:\n                break\n            print(\"[%s] failed after %.1f minutes, trying once more\" % (cfg[\"exp\"], minutes), flush=True)\n        STATUS[cfg[\"exp\"]] = dict(exit_code=code, minutes=round(minutes, 1))\n        print(\"[%s] finished: exit code %d, %.1f minutes\\n\" % (cfg[\"exp\"], code, minutes), flush=True)",
      "why": "A fresh process frees all GPU memory between models; one crash or hang cannot stop the notebook; each model has a full log while the notebook output stays short.",
      "from": "Student's own runner; <code>subprocess</code> and <code>threading</code> from the Python standard library.",
      "gone": "Training in the notebook process: memory would build up across 12 models and one error would end the run.",
      "change": "Running two models at once would need two GPUs, which the single-T4 rule forbids.",
      "alt": "<code>!python train.py ...</code> shell cells, one per model (no watchdog, no retry, no status table).",
      "num": "STATUS: 12 runs, exit code 0, 27.6 to 69.9 minutes (cell 20 output).",
      "say": "Each model runs as its own process, so it starts with fresh GPU memory and a crash can't stop the others.",
      "c": [
       {
        "id": "c-watchdog-retry",
        "t": "Watchdog + one retry",
        "k": "check",
        "loc": "Cell 13 lines 61–62, 68–73",
        "sum": "Kill a run after budget + 40 min; retry once only if it failed within its first 8 minutes.",
        "what": "<code>threading.Timer((train_min + 40) × 60, p.kill)</code> stops a hung run. A non-zero exit within 8 minutes (for example a failed model download) gets a second attempt; a later failure is not retried.",
        "code": "            guard = threading.Timer((cfg[\"train_min\"] + 40) * 60, p.kill)\n            guard.start()\n...\n            code = p.wait()\n            guard.cancel()\n            minutes = (time.time() - t) / 60\n            if code == 0 or minutes > 8 or attempt == 2:\n                break\n            print(\"[%s] failed after %.1f minutes, trying once more\" % (cfg[\"exp\"], minutes), flush=True)",
        "why": "A hang must not block the remaining models; a start-up failure is worth one retry, a failure after real training is not (it would waste the session).",
        "from": "Student's own design (author notes, cell 13).",
        "gone": "A hung run would block every later model until the session ends.",
        "change": "A margin much shorter than 40 minutes could kill healthy runs: the gte student took 69.9 minutes for a 60-minute training budget.",
        "alt": "<code>subprocess.run(timeout=...)</code> gives a similar kill (Python standard library), but no live log echo.",
        "num": "Limits: 80 min for a 40-min teacher (took 44.5–45.3), 100 min for a 60-min student (took 69.8–69.9). No run was killed or retried.",
        "say": "A watchdog kills a run that hangs, and a run that fails while starting up is tried once more."
       }
      ]
     }
    ]
   },
   {
    "id": "s12-ablations",
    "t": "12 · Ablation study (section 8)",
    "k": "stage",
    "loc": "Cell 14 (markdown)",
    "sum": "Development runs, fold 0 (2,000 docs): windows, PEFT, rank, lr, length, regularisers, distillation.",
    "what": "Reports the experiments run during development with the same train.py, each a separate run on one T4, all scored on held-out fold 0. It warns that differences under about half a point are within seed noise.",
    "why": "The competition asked for ablations of truncation/chunking, PEFT method, rank and learning rate; each table supports one design choice.",
    "from": "Student's own experiments: author write-up, author write-up, author run notes experiment log. Write-up rule 7.",
    "gone": "The choices in cells 10 and 13 would be claims without evidence.",
    "change": "Not applicable (reported results).",
    "alt": "Repeat each ablation with 2–3 seeds or on all folds (more compute); the big effects are already far outside the noise.",
    "num": "8.5: specter2 20 vs 40 min 0.811 vs 0.813; gte 60 vs 100 min no gain. Train ≈ 0.93 vs held-out 0.80–0.81. Regularisers: 15% masking ±0.5 (seed), strong dropout/smoothing/decay +0.1, EMA none. Post-processing of the ensemble: class biases 0.817, equal counts 0.820, stacker ≤ 0.817 vs plain average 0.821.",
    "say": "These are my development experiments on one held-out fold. The big effects are windows (+2.6), LoRA over head-only (+1.9) and the encoder choice; small ones are only hints.",
    "ask": [
     [
      "These are single runs on one fold. Can you trust them?",
      "The small effects, no: seed noise is up to 0.8 points. The big ones, yes: windows +2.6, LoRA vs head +1.9 and encoder choice 2 to 6 points are far outside the noise."
     ]
    ],
    "c": [
     {
      "id": "r-abl-windows",
      "t": "8.1 Truncation vs windows",
      "k": "result",
      "loc": "Cell 14 §8.1",
      "sum": "First 512: 0.7856; first 256 + last 256: 0.7824; random window + averaged windows: 0.8112.",
      "what": "specter2, 20 training minutes, same model and time; only the window strategy changed.",
      "num": "+2.6 points for windows. Related: ModernBERT-base 1,024 vs 512 tokens 0.795 vs 0.790; 1,536 tokens worse (gte 0.806 vs ~0.815); three windows in the loss worse (specter2 0.806 vs 0.813, scibert 0.801 vs 0.813).",
      "say": "Reading the whole document through windows beat truncation by 2.6 points: the category cues are spread through the text."
     },
     {
      "id": "r-abl-peft-rank-lr",
      "t": "8.2–8.4 PEFT, rank, learning rate",
      "k": "result",
      "loc": "Cell 14 §8.2–8.4",
      "sum": "Head 0.7922 · DoRA 0.8009 · LoRA 0.8112; r 4/16/64 0.8059/0.8112/0.8118; lr 3e-4 best, 1e-3 diverged.",
      "what": "PEFT and rank on specter2 (20 min); learning rate on bge-base (40 min).",
      "num": "lr on bge: 5e-5 0.7893, 1e-4 0.7933, 3e-4 0.7963, 1e-3 0.7159 (diverged after the first evaluation). 3e-4 also beat 1e-4 on gte (~0.815 vs 0.805) and DeBERTa-v3 (0.757 vs 0.724). Rank 64 not better on bge (0.793 vs 0.796) or gte (0.806 vs ~0.815). QLoRA: the quantised model's head could not be trained.",
      "warn": "The learning-rate table is on bge-base, which is not one of the six final encoders; the 3e-4 choice was confirmed on gte and DeBERTa-v3.",
      "say": "LoRA won against head-only and DoRA; rank 16 was enough; 3e-4 was the best learning rate and 1e-3 diverged."
     },
     {
      "id": "r-abl-distill",
      "t": "8.6 Distillation: flawed vs leak-free",
      "k": "result",
      "loc": "Cell 14 §8.6",
      "sum": "Flawed test +2.1 per model; leak-free +0.7 per model (12/12 positive), ensemble not measurably better.",
      "what": "Students were trained on half label, half out-of-fold teacher probabilities, in two tests on six encoders.",
      "num": "Flawed (teachers had trained on the students' scoring fold): +2.1 points on average over 18 runs; six-model ensembles +0.9 to +1.5 on three folds. Leak-free (teachers never trained on that fold, using <code>exclude_fold</code>): +0.7 over 12 runs, all positive; ensembles 0.8085 → 0.8146 (fold 1) and 0.8252 → 0.8201 (fold 2) (author write-up item 9).",
      "warn": "The first test overstated the gain about three times: teachers that saw a fold pass that knowledge to the student through their probabilities. This is why the students' scores in cell 20 are diagnostic only.",
      "say": "My first distillation test was leaky and showed +2.1. When I removed the leak, each model still gained 0.7, but the ensemble did not measurably gain."
     }
    ]
   },
   {
    "id": "s13-results",
    "t": "13 · Results & error analysis",
    "k": "stage",
    "loc": "Cells 15–17",
    "sum": "Teacher table, out-of-fold macro-F1 per family and combined (0.8095), per-class F1, confusions, label 7.",
    "what": "Reads each teacher's <code>metrics.json</code> and held-out probabilities, combines them into out-of-fold predictions for all 10,000 documents (family log-prob average, then families equally), and prints macro-F1 and accuracy per family and combined, per-class precision/recall/F1, the confusion matrix (also plotted) and the most frequent confusions.",
    "code": "print(summary(TEACHERS).to_string(index=False))\noof, parts = held_out(TEACHERS)\nhave = ~np.isnan(oof[:, 0])\npred = oof[have].argmax(1)\nprint(\"\\nClean out-of-fold validation: %d of %d training documents, each scored only by models that never trained on it\" % (have.sum(), len(ids)))\nfor name, part in parts.items():\n    h = ~np.isnan(part[:, 0])\n    print(\"  %-28s macro-F1 %.4f | accuracy %.4f | %d documents\" % (name, f1_score(y[h], part[h].argmax(1), average=\"macro\"),\n                                                                      accuracy_score(y[h], part[h].argmax(1)), h.sum()))\nprint(\"  %-28s macro-F1 %.4f | accuracy %.4f\" % (\"both families averaged\", f1_score(y[have], pred, average=\"macro\"),\n                                                  accuracy_score(y[have], pred)))",
    "why": "This is the clean validation of the notebook and the evidence for the second stage: errors concentrate in a few overlapping labels.",
    "from": "Metrics from scikit-learn (<code>f1_score</code>, <code>precision_recall_fscore_support</code>, <code>confusion_matrix</code>). Precision, recall and F1 in the course: macro-F1 of NPPE-1 (author run notes).",
    "gone": "No validation number and no error analysis; stage 2 would have no soft targets (cell 19 uses <code>oof</code>).",
    "change": "Not applicable (analysis). Averaging probabilities instead of log-probabilities across models: 0.8209 vs 0.8207 in development, the same.",
    "alt": "Report each teacher's own score only (0.787–0.802); the ensemble out-of-fold score is the honest one for an ensemble method.",
    "num": "Out-of-fold, 10,000 of 10,000 documents: 1,024-token family 0.7964 (acc 0.7981), science family 0.8004 (acc 0.8026), both 0.8095 (acc 0.8116) (run log run log).",
    "say": "This is my validation score: every training document is scored only by models that never trained on it. Long family 0.7964, science family 0.8004, both together 0.8095.",
    "ask": [
     [
      "The teachers alone score 0.787 to 0.802. Why is the validation higher?",
      "0.8095 is the ensemble: for each document the two teachers that held it out, one per family, are averaged, and the families make different mistakes."
     ],
     [
      "Is 0.8095 optimistic in any way?",
      "No checkpoint was chosen on it (one evaluation), no weights were fitted, and every document is scored by models that never trained on it."
     ]
    ],
    "c": [
     {
      "id": "f-finished-summary",
      "t": "finished() and summary()",
      "k": "func",
      "loc": "Cell 16 lines 10–27",
      "sum": "Check a run's output files exist; tabulate params, trainable %, epochs, held-out F1, minutes.",
      "what": "<code>finished</code> returns True only if <code>metrics.json</code>, <code>val_pred.csv</code>, <code>val_probs.npy</code> (and <code>test_probs.npy</code> when needed) exist. <code>summary</code> builds one row per run from metrics.json.",
      "code": "def finished(cfg, need_test=False):\n    d = os.path.join(WORK, \"out\", cfg[\"exp\"])\n    return all(os.path.exists(os.path.join(d, f)) for f in\n               (\"metrics.json\", \"val_pred.csv\", \"val_probs.npy\") + ((\"test_probs.npy\",) if need_test else ()))\n\n\ndef summary(configs):\n    rows = []\n    for cfg in configs:\n        row = {\"run\": cfg[\"exp\"], \"finished\": finished(cfg, cfg[\"predict_test\"])}\n        if finished(cfg):\n            m = json.load(open(os.path.join(WORK, \"out\", cfg[\"exp\"], \"metrics.json\")))\n            row.update({\"params (M)\": round(m[\"params_total\"] / 1e6, 1), \"trainable (M)\": round(m[\"params_trainable\"] / 1e6, 2),\n                        \"trainable %\": round(100 * m[\"params_trainable\"] / m[\"params_total\"], 2),\n                        \"epochs\": round(m[\"epochs_done\"], 1), \"held-out docs\": m[\"n_val\"],\n                        \"held-out macro-F1\": round(m[\"best_macro_f1\"], 4), \"minutes\": round(m[\"total_min\"], 1)})\n        rows.append(row)\n    return pd.DataFrame(rows)",
      "why": "A run that did not finish must be reported, never silently dropped or half-read.",
      "from": "Student's own helpers.",
      "gone": "A missing file would crash cell 16, or a half-finished run could slip into the average.",
      "change": "Not applicable.",
      "alt": "Read the exit codes only; file checks are stricter.",
      "num": "Teachers: 149.6M / 3.98M / 2.66% and 109.9M / 3.25M / 2.96%; held-out docs 3,333–3,334.",
      "say": "These helpers check that every run's files exist and print one row per model."
     },
     {
      "id": "f-held-out",
      "t": "held_out(): out-of-fold combine",
      "k": "func",
      "loc": "Cell 16 lines 30–46",
      "sum": "Mean log-prob per family over the models that held a document out, then nanmean over families.",
      "what": "For each finished run, maps <code>val_pred.csv</code> ids to positions in the id-sorted order, adds <code>log(val_probs + 1e-9)</code> to its family's sum and counts. Family average = sum / count (NaN where no model held the document out); <code>both</code> = mean of the families that scored it.",
      "code": "def held_out(configs):\n    \"\"\"Out-of-fold log-probabilities, one row per training document (NaN where no model held the\n    document out): averaged inside each family, then across the families that scored the document.\"\"\"\n    acc = {}\n    for cfg in configs:\n        if not finished(cfg):\n            continue\n        d = os.path.join(WORK, \"out\", cfg[\"exp\"])\n        idx = np.array([pos[i] for i in pd.read_csv(os.path.join(d, \"val_pred.csv\"))[\"id\"].values])\n        s, n = acc.setdefault(family(cfg), [np.zeros((len(ids), K)), np.zeros(len(ids))])\n        s[idx] += np.log(np.load(os.path.join(d, \"val_probs.npy\")) + 1e-9)\n        n[idx] += 1\n    parts = {f: np.where(n[:, None] > 0, s / np.maximum(n[:, None], 1), np.nan) for f, (s, n) in acc.items()}\n    with warnings.catch_warnings():\n        warnings.simplefilter(\"ignore\")\n        both = np.nanmean(list(parts.values()), axis=0)\n    return both, parts",
      "why": "Log-probabilities averaged = a geometric mean, which respects a confident \"no\". Families get equal weight whatever their size, matching the final ensemble rule.",
      "from": "Student's own function (author notes, cell 16).",
      "gone": "No out-of-fold predictions, no validation, no soft targets.",
      "change": "Arithmetic mean of probabilities instead: 0.8209 vs 0.8207 in development (no difference).",
      "alt": "Per-model weights fitted on folds; tested in development (stacking ≤ 0.817), not better.",
      "say": "I average log-probabilities inside each family, then give the two families equal weight."
     },
     {
      "id": "r-per-class-label7",
      "t": "Per-class F1, confusions, label 7",
      "k": "result",
      "loc": "Cell 16 lines 61–91 · output",
      "sum": "Best labels 10, 9, 4 (F1 ≥ 0.91); worst label 7 (F1 0.611, recall 0.564), lost to 6, 5 and 4.",
      "what": "Per-class precision, recall and F1; the confusion matrix; the eight most frequent confusions; the hardest label.",
      "code": "prec, rec, f1c, sup = precision_recall_fscore_support(y[have], pred, labels=list(range(K)), zero_division=0)\nreport = pd.DataFrame({\"label\": classes, \"documents\": sup, \"precision\": prec.round(3), \"recall\": rec.round(3), \"F1\": f1c.round(3)})\n...\ncm = confusion_matrix(y[have], pred, labels=list(range(K)))\n...\noff = cm.copy()\nnp.fill_diagonal(off, 0)\nprint(\"most frequent confusions\")\nfor n, i, j in sorted(((off[i, j], i, j) for i in range(K) for j in range(K) if i != j), reverse=True)[:8]:\n    print(\"  true %s predicted as %s: %d documents (%.1f%% of label %s)\" % (classes[i], classes[j], n, 100 * share[i, j], classes[i]))\nw = int(np.argmin(f1c))\nprint(\"hardest label: %s (F1 %.3f, recall %.3f). Its errors go to: %s\" % (\n    classes[w], f1c[w], rec[w], \", \".join(\"label %s (%d)\" % (classes[j], off[w, j]) for j in np.argsort(-off[w])[:3])))",
      "num": "F1 per label 0–10: 0.839, 0.823, 0.756, 0.811, 0.910, 0.803, 0.709, 0.611, 0.812, 0.912, 0.919. Top confusions: 7→6 122, 6→5 101, 7→5 88, 6→7 88, 7→4 61, 3→0 61, 5→6 60, 2→1 59. Labels 9 and 10 confuse each other (53 and 52). Label 7: P 0.667, R 0.564 (run log run log).",
      "warn": "author write-up item 8 says label 7 stays \"near 0.65\" for every model; in this run the combined F1 is 0.611. Quote the notebook's number.",
      "say": "The worst class is label 7, F1 0.611. Most of its errors go to labels 6, 5 and 4, so labels 5, 6 and 7 form one confused group, probably neighbouring fields."
     },
     {
      "id": "d-reading-results",
      "t": "Reading the results → stage 2",
      "k": "decision",
      "loc": "Cell 17 (markdown)",
      "sum": "Errors sit on a few label pairs; with train ≈ 0.93 vs held-out 0.81, soft targets are the next step.",
      "what": "Cell 17 reads the numbers: two families about a point above either alone; label 7 lowest in every development run; errors concentrated on pairs of labels. That suggests documents genuinely between categories, which motivates training on soft targets.",
      "why": "Forcing one hard label onto a document that is really between 6 and 7 teaches the model a wrong certainty; a soft target says how it is split.",
      "from": "Data observation (cell 16 output) + development runs (author write-up items 6–8).",
      "gone": "Stage 2 would look unmotivated.",
      "change": "Per-class bias terms and forced equal class counts were tried instead (0.817 and 0.820 vs 0.821): no gain.",
      "alt": "More data or a bigger model for label 7: not allowed (no external data) or not in the budget.",
      "say": "The errors fall on a few neighbouring labels, so instead of forcing one hard label I give the students a soft target that says how a document is split.",
      "ask": [
       [
        "Why not just fix label 7 with class weights?",
        "Label 7 is not rare (908 documents); it overlaps with labels 4, 5 and 6. Weighting it would move errors between these labels, not remove them."
       ]
      ]
     }
    ]
   },
   {
    "id": "s14-final-plan",
    "t": "14 · Final model & ensemble plan",
    "k": "stage",
    "loc": "Cell 18 (markdown)",
    "sum": "Student target = 0.5 smoothed label + 0.5 OOF teacher probs; student scores leaky; family-balanced mean.",
    "what": "Defines the stage-2 target, states what is known about the gain (+0.7 per model, ensemble not measurably different), states the limitation (student check scores are diagnostic only) and the ensemble rule (mean log-probability per family, families equally, no fitted weights).",
    "why": "It says honestly why distillation is used (stronger single models in a budget that allows six final models) and that a plain ensemble would be equally defensible.",
    "from": "Knowledge distillation: <code>notes/speech/speech-part-3.md</code> p92 (FastSpeech, teacher-student); measured in cell 14, 8.6.",
    "gone": "No effect on the run (markdown), but the student scores could be misread as validation.",
    "change": "Not applicable (text).",
    "alt": "Ensemble of plain models of the same cost (S5-style); validation did not separate the two.",
    "say": "Each student learns from half the label and half the teachers' out-of-fold probabilities. Only training documents are used; the test set is never pseudo-labelled.",
    "ask": [
     [
      "Is distillation pseudo-labelling of the test set?",
      "No. q comes from out-of-fold predictions on training documents only. Test documents are never trained on."
     ]
    ],
    "c": [
     {
      "id": "c-student-leak",
      "t": "Student scores: diagnostic only",
      "k": "check",
      "loc": "Cell 18 · cell 20 output",
      "sum": "Each student's 20% check split was in the teachers' training data, so 0.806–0.828 is optimistic.",
      "what": "The students' check documents were training documents for some teachers. The teachers' knowledge of those labels shapes q for the students' other documents, so the student does unfairly well on its check split. The notebook prints these scores as \"diagnostic only, NOT a validation score\".",
      "why": "Reporting them as validation would overstate the result about three times (cell 14, 8.6).",
      "from": "Student's own analysis.",
      "gone": "Without the label, 0.806–0.828 could be read as validation and overstate the result.",
      "change": "A clean student score needs teachers that never saw that student's check fold: more teacher runs; not done.",
      "alt": "Report the stage-1 out-of-fold score (done: 0.8095) and the leak-free test from development (+0.7 per model).",
      "num": "Student check scores: gte 0.8220, granite 0.8091, specter2 0.8172, scibert 0.8281, scincl 0.8159, specter 0.8064.",
      "warn": "The leak affects only these check scores, never the test documents, so the submission is valid.",
      "say": "The students' own scores are leaky, and the notebook says so. My validation number is the stage-1 0.8095."
     }
    ]
   },
   {
    "id": "s15-soft-targets",
    "t": "15 · Teacher probs → stage 2",
    "k": "stage",
    "loc": "Cell 19",
    "sum": "Softmax of the out-of-fold log-probs → teacher_probs.npy (10,000 × 11); then run_all(STUDENTS).",
    "what": "Turns the combined out-of-fold log-probabilities into probabilities q for every training document (in the id-sorted order train.py uses), saves them, prints how many documents have a teacher and the mean probability on the true label, then trains the six students.",
    "code": "# Teacher probabilities for every training document, in the id-sorted order train.py uses.\n# A row of zeros would mean \"no teacher for this document\"; the student then uses the label alone.\nsoft = np.zeros((len(ids), K), np.float32)\nsoft[have] = np.exp(oof[have] - oof[have].max(1, keepdims=True))\nsoft[have] /= soft[have].sum(1, keepdims=True)\nnp.save(SOFT, soft)\nprint(\"teacher probabilities saved for %d of %d training documents | mean probability given to the true label %.3f\"\n      % (have.sum(), len(ids), soft[have, y[have]].mean()))\n\nprint(\"\\nStage 2 models\")\nshow(STUDENTS)\nprint()\nrun_all(STUDENTS)",
    "why": "The students need one probability row per training document, aligned with train.py's sorted order.",
    "from": "Student's own code; distillation idea from cell 14, 8.6 and the course's FastSpeech slide (<code>notes/speech/speech-part-3.md</code> p92).",
    "gone": "Students would get <code>soft_labels</code> that do not exist and crash, or train on labels only.",
    "change": "A zero row means \"no teacher\": train.py then uses the label alone for that document (a = 0).",
    "alt": "Temperature-scaled probabilities (T > 1) as in classic distillation; not tested.",
    "num": "teacher probabilities saved for 10,000 of 10,000 training documents; mean probability given to the true label 0.730 (run log run log). Students: exit code 0, 29.0–69.9 minutes.",
    "say": "q is the softmax of the averaged teacher log-probabilities. Every document has one, and on average it gives 0.73 to the true label.",
    "ask": [
     [
      "Why subtract the row maximum before exp?",
      "A numerically stable softmax: exp of large numbers overflows; subtracting the maximum changes nothing after normalising."
     ]
    ],
    "c": [
     {
      "id": "st-stable-softmax",
      "t": "Stable softmax of OOF log-probs",
      "k": "step",
      "loc": "Cell 19 lines 3–6",
      "sum": "q = exp(oof − row max), normalised per row; the renormalised geometric mean of the two teachers.",
      "what": "<code>oof</code> already holds the family-balanced mean log-probabilities; exponentiating and normalising gives a proper distribution.",
      "code": "soft = np.zeros((len(ids), K), np.float32)\nsoft[have] = np.exp(oof[have] - oof[have].max(1, keepdims=True))\nsoft[have] /= soft[have].sum(1, keepdims=True)\nnp.save(SOFT, soft)",
      "why": "Subtracting the maximum avoids overflow without changing the result.",
      "from": "Beyond the course (numerically stable softmax).",
      "gone": "Here the values are averaged log-probabilities between about −20.7 (log 1e-9) and 0, so plain exp would also work. Subtracting the maximum is a safe habit.",
      "change": "Dividing by a temperature before exp would flatten (T > 1) or sharpen (T &lt; 1) the targets; not tested.",
      "alt": "<code>torch.softmax</code> or <code>scipy.special.softmax</code> give the same result.",
      "num": "Worked example: a label-7 document with q(7) = 0.5, q(6) = 0.4 gets the student target 0.727 on 7 and 0.202 on 6.",
      "say": "This is a softmax; subtracting the row maximum first stops the numbers from overflowing."
     }
    ]
   },
   {
    "id": "s16-ensemble",
    "t": "16 · Completeness & ensemble",
    "k": "stage",
    "loc": "Cell 20",
    "sum": "12/12 finished; student scores (diagnostic); family-balanced mean of log-probs; agreement 93–95%.",
    "what": "Lists any model that did not finish, prints the exit-code table, prints the students' diagnostic scores, then averages the students' test log-probabilities inside each family and the two families equally, and prints how often each student agrees with the ensemble.",
    "code": "# Completeness: a model that did not finish is reported here, never silently dropped.\nmissing = [c[\"exp\"] for c in TEACHERS if not finished(c)] + [c[\"exp\"] for c in STUDENTS if not finished(c, need_test=True)]\nprint(\"models expected: %d | finished: %d\" % (len(TEACHERS) + len(STUDENTS), len(TEACHERS) + len(STUDENTS) - len(missing)))\nprint(\"ALL MODELS FINISHED\" if not missing else \"WARNING - NOT FINISHED, NOT PART OF THE RESULT: %s\" % missing)\nprint(pd.DataFrame(STATUS).T.to_string())\n\nprint(\"\\nStudents - diagnostic only, NOT a validation score (their 20% check split was in the teachers' training data)\")\nprint(summary(STUDENTS).to_string(index=False))\n\n# Test-set inference: family-balanced average of the students' log-probabilities\ntest_logp, used = {}, []\nfor cfg in STUDENTS:\n    if finished(cfg, need_test=True):\n        tp = np.load(os.path.join(WORK, \"out\", cfg[\"exp\"], \"test_probs.npy\"))\n        assert tp.shape == (len(test), K) and np.isfinite(tp).all(), cfg[\"exp\"]\n        test_logp.setdefault(family(cfg), []).append(np.log(tp + 1e-9))\n        used.append(cfg[\"exp\"])\nassert used, \"no student finished\"\nensemble_logp = np.mean([np.mean(v, axis=0) for v in test_logp.values()], axis=0)\ntest_pred = ensemble_logp.argmax(1)\nprint(\"\\nensemble of %d of %d students: %s\" % (len(used), len(STUDENTS), {f: len(v) for f, v in test_logp.items()}))\nfor cfg in STUDENTS:\n    if cfg[\"exp\"] in used:\n        tp = np.load(os.path.join(WORK, \"out\", cfg[\"exp\"], \"test_probs.npy\"))\n        print(\"  %-24s agrees with the ensemble on %.1f%% of the test documents\" % (cfg[\"exp\"], 100 * (tp.argmax(1) == test_pred).mean()))",
    "why": "Every expected model is accounted for, and the final answer uses the same family-balanced rule as the validation in cell 16.",
    "from": "Student's own code (author notes, cell 20).",
    "gone": "No test predictions to submit.",
    "change": "Equal weight per model would give the four science students 2/3 of the vote; family weight 0.5 was the best of 0.3–0.7 in development.",
    "alt": "Fitted ensemble weights or a stacker: tested in development, not better than the plain average (0.817 vs 0.821).",
    "num": "models expected 12, finished 12, ALL MODELS FINISHED; every exit code 0; ensemble of 6 of 6 students {1,024-token: 2, science: 4} (run log run log).",
    "say": "All twelve models finished. The final answer averages log-probabilities inside each family, then the two families equally: the two long-context students weigh a quarter each, the four science students an eighth each.",
    "ask": [
     [
      "What are the weights of the six students?",
      "Long-context family ½ split over 2 students = ¼ each; science family ½ over 4 = ⅛ each."
     ],
     [
      "Why average log-probabilities?",
      "A geometric mean respects a confident 'no' from one model; in development it was equal to the arithmetic mean."
     ]
    ],
    "c": [
     {
      "id": "c-completeness",
      "t": "Completeness check",
      "k": "check",
      "loc": "Cell 20 lines 1–5",
      "sum": "Any model without its output files is listed as NOT FINISHED, never silently dropped.",
      "what": "Teachers need val outputs; students also need <code>test_probs.npy</code>. The STATUS table shows exit codes and minutes.",
      "code": "# Completeness: a model that did not finish is reported here, never silently dropped.\nmissing = [c[\"exp\"] for c in TEACHERS if not finished(c)] + [c[\"exp\"] for c in STUDENTS if not finished(c, need_test=True)]\nprint(\"models expected: %d | finished: %d\" % (len(TEACHERS) + len(STUDENTS), len(TEACHERS) + len(STUDENTS) - len(missing)))\nprint(\"ALL MODELS FINISHED\" if not missing else \"WARNING - NOT FINISHED, NOT PART OF THE RESULT: %s\" % missing)\nprint(pd.DataFrame(STATUS).T.to_string())",
      "why": "A silently missing model would change the ensemble without anyone noticing.",
      "from": "Notebook review guide adopted on 11 Nov.",
      "gone": "A crashed model would drop out silently and shift the family weights; for example, with one science student missing, each of the other three would get 1/6 of the vote instead of 1/8.",
      "change": "A strict version (stop if any model is missing): not done; here all 12 finished anyway.",
      "alt": "<code>assert len(used) == len(STUDENTS)</code>. Not used, so a partial ensemble could still be submitted in an emergency, with the warning printed.",
      "num": "12 of 12 finished; teachers 27.6–45.3 min, students 29.0–69.9 min.",
      "say": "The notebook reports any model that didn't finish; here all twelve finished with exit code 0."
     },
     {
      "id": "r-student-diag",
      "t": "Student check scores (leaky)",
      "k": "result",
      "loc": "Cell 20 lines 7–8 · output",
      "sum": "0.8064 to 0.8281 on each student's 20% split; last checkpoint best every time (+0.8 to +1.9).",
      "what": "summary(STUDENTS), printed under a heading that says it is not a validation score.",
      "code": "print(\"\\nStudents - diagnostic only, NOT a validation score (their 20% check split was in the teachers' training data)\")\nprint(summary(STUDENTS).to_string(index=False))",
      "num": "gte f3 0.8220 (50%: 0.8093); granite f1 0.8091 (0.8015); specter2 f2 0.8172 (0.8047); scibert f0 0.8281 (0.8106); scincl f4 0.8159 (0.7969); specter f1 0.8064 (0.7954). Epochs 4.0 (long) and 6.2 (science).",
      "say": "These are diagnostic only. They show each student trained normally and improved to the end."
     },
     {
      "id": "d-family-ensemble",
      "t": "Family-balanced log-prob average",
      "k": "decision",
      "loc": "Cell 20 lines 10–20",
      "sum": "mean over families of (mean over the family's students of log p); argmax is the label.",
      "what": "<code>np.mean([np.mean(v, axis=0) for v in test_logp.values()], axis=0)</code>. Each student's test probabilities are checked for shape and finiteness first.",
      "code": "# Test-set inference: family-balanced average of the students' log-probabilities\ntest_logp, used = {}, []\nfor cfg in STUDENTS:\n    if finished(cfg, need_test=True):\n        tp = np.load(os.path.join(WORK, \"out\", cfg[\"exp\"], \"test_probs.npy\"))\n        assert tp.shape == (len(test), K) and np.isfinite(tp).all(), cfg[\"exp\"]\n        test_logp.setdefault(family(cfg), []).append(np.log(tp + 1e-9))\n        used.append(cfg[\"exp\"])\nassert used, \"no student finished\"\nensemble_logp = np.mean([np.mean(v, axis=0) for v in test_logp.values()], axis=0)\ntest_pred = ensemble_logp.argmax(1)",
      "why": "The two families make different mistakes; equal family weight was best in development and needs no fitting, so nothing is tuned on the data.",
      "from": "Student's own experiments (author write-up item 7; cell 14, 8.5).",
      "gone": "No submission.",
      "change": "Per-model equal weights, other family weights (0.818–0.819), stacking (≤ 0.817): none better than 0.821.",
      "alt": "Majority vote over the six students; not tested.",
      "say": "Mean log-probability per family, then the two families equally; the label is the highest score.",
      "ask": [
       [
        "Why no weights fitted on validation?",
        "Fitted weights, biases and a stacker were tested on held-out folds and did not beat the plain average."
       ]
      ]
     },
     {
      "id": "r-agreement",
      "t": "Student agreement with ensemble",
      "k": "result",
      "loc": "Cell 20 lines 21–25 · output",
      "sum": "Each student agrees with the ensemble on 93.4% to 95.3% of test documents.",
      "what": "For each student, the share of test documents where its own argmax equals the ensemble's.",
      "code": "print(\"\\nensemble of %d of %d students: %s\" % (len(used), len(STUDENTS), {f: len(v) for f, v in test_logp.items()}))\nfor cfg in STUDENTS:\n    if cfg[\"exp\"] in used:\n        tp = np.load(os.path.join(WORK, \"out\", cfg[\"exp\"], \"test_probs.npy\"))\n        print(\"  %-24s agrees with the ensemble on %.1f%% of the test documents\" % (cfg[\"exp\"], 100 * (tp.argmax(1) == test_pred).mean()))",
      "num": "gte 94.7%, granite 95.3%, specter2 94.4%, scibert 94.7%, scincl 94.0%, specter 93.4%.",
      "say": "The students agree with the ensemble on 93 to 95% of documents: similar but not identical, which is what makes averaging useful."
     }
    ]
   },
   {
    "id": "s17-submission",
    "t": "17 · Submission & checks",
    "k": "stage",
    "loc": "Cells 21–22",
    "sum": "Builds id/label rows in test order, asserts 8 checks before and after writing, prints counts and run time.",
    "what": "Maps the predicted class index back to the label value, checks the frame, writes <code>/kaggle/working/submission.csv</code>, re-reads the file and checks it again, prints the predicted counts per label, the number of models used and the total run time.",
    "code": "submission = pd.DataFrame({\"id\": test[\"id\"].values, \"label\": [classes[i] for i in test_pred]})\n...\ncheck(submission)\nsubmission.to_csv(WORK + \"/submission.csv\", index=False)\ncheck(pd.read_csv(WORK + \"/submission.csv\"))             # the file on disk passes the same checks\nprint(\"submission.csv written: %d rows, %d columns | all checks passed\" % submission.shape)\nprint(\"predicted documents per label:\", submission[\"label\"].value_counts().sort_index().to_dict())\nprint(\"models in the submission: %d of %d students | models not finished: %s\" % (len(used), len(STUDENTS), missing or \"none\"))\nprint(\"total run time of this notebook on one T4: %.2f hours\" % ((time.time() - T_START) / 3600))\nsubmission.head()",
    "why": "A wrong column, order or dtype would score badly or be rejected; checking the file on disk proves what was submitted.",
    "from": "Competition submission format (<code>sample_submission.csv</code>); notebook review guide.",
    "gone": "A format error would be found only by Kaggle.",
    "change": "Not applicable.",
    "alt": "Trust <code>to_csv</code> without re-reading; the re-check costs nothing.",
    "num": "submission.csv written: 3300 rows, 2 columns | all checks passed; models in the submission: 6 of 6 students; total run time of this notebook on one T4: 7.92 hours (run log run log).",
    "say": "The submission is checked before and after writing: columns, 3,300 rows, no missing values, no duplicate ids, the sample order, integer labels and only known labels. The whole notebook took 7.92 hours on one T4.",
    "ask": [
     [
      "Which output file is the notebook's answer?",
      "<code>submission.csv</code> in the output root. The per-model files under <code>out/</code> are single models (see Hard questions: the stray 0.83172 row)."
     ]
    ],
    "c": [
     {
      "id": "c-submission-check",
      "t": "check(): 8 assertions, twice",
      "k": "check",
      "loc": "Cell 22 lines 4–17",
      "sum": "Columns, row count, no NaN, unique ids, ids = test.csv and sample order, integer labels, known labels.",
      "what": "<code>check</code> runs on the DataFrame and again on the CSV read back from disk.",
      "code": "def check(sub):\n    assert list(sub.columns) == [\"id\", \"label\"], \"unexpected columns\"\n    assert len(sub) == len(test) == len(sample), \"wrong number of rows\"\n    assert not sub.isna().any().any(), \"missing values\"\n    assert not sub[\"id\"].duplicated().any(), \"duplicate ids\"\n    assert (sub[\"id\"].values == test[\"id\"].values).all(), \"ids differ from test.csv\"\n    assert (sub[\"id\"].values == sample[\"id\"].values).all(), \"ids are not in the order of the sample submission\"\n    assert pd.api.types.is_integer_dtype(sub[\"label\"]), \"labels are not integers\"\n    assert sub[\"label\"].isin(classes).all(), \"a label that does not occur in the training set\"\n...\ncheck(submission)\nsubmission.to_csv(WORK + \"/submission.csv\", index=False)\ncheck(pd.read_csv(WORK + \"/submission.csv\"))             # the file on disk passes the same checks",
      "why": "Each assertion closes one way a submission can be silently wrong.",
      "from": "Student's own checks.",
      "gone": "A wrong column, row order, dtype or a missing row would be found only by Kaggle: rejected or scored as wrong.",
      "change": "Checking only the table in memory, not the file on disk, would miss a writing error such as an extra index column.",
      "alt": "Submit a quick dry-run file first to test the format on Kaggle.",
      "num": "All checks passed.",
      "say": "The file on disk passes the same eight checks as the table in memory."
     },
     {
      "id": "r-pred-counts",
      "t": "Predicted counts per label",
      "k": "result",
      "loc": "Cell 22 output",
      "sum": "250 to 337 per label; label 7 only 250, against about 300 if test is balanced like train.",
      "what": "<code>value_counts</code> of the predicted labels.",
      "num": "0: 337, 1: 299, 2: 278, 3: 286, 4: 318, 5: 322, 6: 288, 7: 250, 8: 320, 9: 294, 10: 308.",
      "warn": "\"About 300\" assumes the test set is balanced like train (3,300 = 11 × 300); test labels are unknown.",
      "say": "Label 7 gets only 250 predictions, which fits its low recall in validation."
     }
    ]
   },
   {
    "id": "s18-summary",
    "t": "18 · Summary",
    "k": "stage",
    "loc": "Cell 23 (markdown)",
    "sum": "Mattered most: whole document, encoder choice. Moderately: LoRA, rank, lr, two families. Not: the rest.",
    "what": "What mattered most (windows +2.6 points; encoder choice 2 to 6 points), moderately (LoRA vs head +1.9, rank 16 vs 4 +0.5, lr 3e-4, two families about +1), not at all (context above 1,024, higher rank, extra regularisation, fitted weights or class biases), and the limitations (validation from stage 1 only; small effects are hints; label 7 remains the main error).",
    "why": "It ranks the evidence by size and states the limits plainly, which is what an examiner checks.",
    "from": "Cells 14 and 16 of this notebook.",
    "gone": "No effect on the run (markdown).",
    "change": "Not applicable (text).",
    "alt": "What would be changed next time: choose the final by cross-validation, not the public board; learned pooling over windows; more teachers per fold.",
    "say": "What mattered most was reading the whole document and choosing the right encoder. The limits: the students have no clean validation of their own, and label 7 is still the main error.",
    "ask": [
     [
      "What would you change?",
      "Choose the final submission by cross-validation, not the public board; try learned pooling over windows; more teachers per fold if time allows."
     ]
    ]
   },
   {
    "id": "x-results",
    "t": "19 · Results & numbers",
    "k": "result",
    "loc": "Whole notebook · run log · author notes",
    "sum": "Validation 0.8095 · public 0.81566 · private 0.84598 · 12/12 models · 7.92 h on one T4.",
    "what": "The numbers to know by heart, which notebook and which Kaggle row each belongs to, and where the time went.",
    "num": "Validation 0.8095 (accuracy 0.8116); families 0.7964 / 0.8004; students 0.8064–0.8281 (diagnostic); public 0.81566; private 0.84598; run time 7.92 h.",
    "say": "Validation 0.8095, public 0.81566, private 0.84598, all twelve models trained in this one notebook in 7.92 hours.",
    "c": [
     {
      "id": "r-numbers-card",
      "t": "Numbers card",
      "k": "result",
      "loc": "author notes",
      "sum": "What each number measures; never mix validation, student scores and leaderboard scores.",
      "what": "Validation = stage-1 out-of-fold macro-F1 on all 10,000 training documents. Student scores = each student's 20% split (leaky). Public / private = the students' ensemble on the two parts of the test set.",
      "num": "Validation 0.8095 (accuracy 0.8116). Families 0.7964 (1,024-token) / 0.8004 (science). Student scores 0.8064–0.8281, diagnostic only. Public 0.81566. Private 0.84598. One point = 0.01 macro-F1.",
      "warn": "Every submission of the project scored 1.8 to 4.2 points higher on private than on public: the private part is easier for everyone, not something this model did.",
      "say": "0.8095 is my validation; 0.81566 and 0.84598 are the leaderboard scores of the students' ensemble."
     },
     {
      "id": "r-kaggle-rows",
      "t": "Which Kaggle row is which",
      "k": "result",
      "loc": "author notes",
      "sum": "This notebook's submission.csv = S7: 0.81566 / 0.84598. The 0.81163 / 0.83172 row is one student alone.",
      "what": "Rows on the Submissions page: <code>s7_notebook_final_t4.csv</code> (this notebook's <code>submission.csv</code>, byte-identical) 0.81566 / 0.84598; \"nppe1-best-multisession - Version 1\" (the uploaded notebook) 0.81688 / 0.84598; <code>p1_kd18_students.csv</code> (P1) 0.81688 / 0.84598; \"nppe1-final-t4 - Version 1\" = <code>out/student_granite_fold1/submission.csv</code>, one student, 0.81163 / 0.83172.",
      "num": "Public / private as listed. The single granite student is 1.4 points below the ensemble on private.",
      "say": "This notebook's answer is the S7 row: 0.81566 public, 0.84598 private, the same private score as my uploaded notebook."
     },
     {
      "id": "r-time-split",
      "t": "Where the 7.92 hours went",
      "k": "result",
      "loc": "Cell 20 STATUS · cell 22 · logs",
      "sum": "Teachers 218 min (3.6 h), students 257 min (4.3 h); per model: training + evaluation + test pass.",
      "what": "Wall-clock minutes per model, including start-up, tokenising, evaluation and the test pass; the training budget alone is 40/25 (teachers) and 60/25 (students).",
      "num": "Teachers: 45.3, 44.5, 45.2, 27.6, 27.7, 27.8 min. Students: 69.9, 69.8, 29.1, 29.0, 29.1, 30.1 min. Total 475 min = 7.92 h. Example gte student: 60 min training + 2 evaluations of 155 s + test pass 252 s + start-up ≈ 69.8 min.",
      "say": "About 3.6 hours for the teachers and 4.3 for the students; everything ran on one T4 in one session."
     }
    ]
   },
   {
    "id": "x-hard",
    "t": "20 · Hard questions",
    "k": "check",
    "loc": "Hard questions · author notes",
    "sum": "The questions to expect, with honest answers: which notebook, the stray row, distillation, best file, noise.",
    "what": "Questions where the honest answer needs care. Each child gives the short answer and the evidence.",
    "why": "Knowing the weak points before the examiner finds them is the best defence.",
    "gone": "Not part of the notebook. Without preparing these, the examiner finds the weak points first.",
    "change": "Not applicable.",
    "alt": "The cell-by-cell defence in the author notes and spoken script.",
    "say": "If a question touches a limit of my work, I name the limit and give the number that measures it.",
    "c": [
     {
      "id": "hq-uploaded",
      "t": "\"This isn't the notebook you uploaded\"",
      "k": "check",
      "loc": "author notes",
      "sum": "Same train.py, same recipe at smaller scale, same private score 0.84598; every model trained here.",
      "what": "You uploaded <code>nppe1-best-multisession</code>, which rebuilds the best public CSV (P1, 0.81688) from saved outputs of 30 models (12 stage-1 models on 5 folds, out-of-fold 0.8135, and 18 students). This single-session notebook is the same two-stage recipe at a smaller scale, trained end to end on one T4.",
      "why": "The single-T4 rule is why this notebook exists, and only here can the examiner see every model being trained.",
      "gone": "Without this answer the examiner may think the defended notebook is not the submission. It is the same method and the same train.py.",
      "change": "Defending the uploaded notebook instead: its <code>RETRAIN = False</code> cell loads 30 saved runs, so no training can be shown in it.",
      "alt": "Show both: one minute on the uploaded one, then this one for the training.",
      "num": "Multi-session: seven separate Kaggle GPU sessions, 27.4 T4-hours; outputs saved and loaded with training switched off, which the instructor allowed on 11 Nov. Both private 0.84598. The train.py cell is identical (619 lines).",
      "say": "That notebook rebuilds my best public CSV from the saved outputs of 30 models, trained in seven separate Kaggle GPU sessions. This one is the same two-stage recipe at a smaller scale, trained end to end on one T4 in 7.92 hours. Both got the same private score, 0.84598.",
      "ask": [
       [
        "How much compute did the uploaded one use?",
        "Seven separate Kaggle GPU sessions, 27.4 T4-hours, with the outputs loaded and training switched off."
       ]
      ]
     },
     {
      "id": "hq-stray-row",
      "t": "The stray 0.83172 Kaggle row",
      "k": "check",
      "loc": "author notes",
      "sum": "That row is one student's file submitted by mistake; the notebook's submission.csv is 0.81566 / 0.84598.",
      "what": "From the notebook's output the file <code>out/student_granite_fold1/submission.csv</code> (one granite student) was submitted instead of the root <code>submission.csv</code>.",
      "why": "Every train.py run writes its own single-model <code>submission.csv</code>, so the output folder holds seven files with that name.",
      "gone": "Unexplained, 0.83172 looks like this notebook's private score, 1.4 points below the real one.",
      "change": "With the root <code>submission.csv</code> picked, the row would read 0.81566 / 0.84598, like the S7 CSV, which is byte-identical.",
      "alt": "Give the per-model files another name, so that only one file is called submission.csv. Not done.",
      "num": "Single student: public 0.81163, private 0.83172. Ensemble: 0.81566, 0.84598 (+1.4 private).",
      "say": "That row is a stray submission: I picked one student's file instead of the final submission.csv. The notebook's real answer scored 0.84598 private; the single student is 1.4 points lower, which is the ensemble doing its job."
     },
     {
      "id": "hq-distill",
      "t": "\"Does distillation really help?\"",
      "k": "check",
      "loc": "Cell 14 §8.6 · cell 18",
      "sum": "For one model, yes: +0.7 leak-free. For the ensemble, not measurably. The notebook says both.",
      "what": "The flawed first test showed +2.1 per model because the teachers had seen the scoring fold. The leak-free test (teachers excluded that fold) showed +0.7 per model, 12 of 12 positive, and ensembles +0.6 / −0.5.",
      "why": "Averaging already removes much of each model's random error, which is roughly what q teaches; distilled students are also more alike, so averaging them removes less.",
      "gone": "Without distillation the students would be plain models, about 0.7 points weaker each (leak-free test); the ensemble would be about the same.",
      "change": "soft_alpha other than 0.5: not tested.",
      "alt": "A plain ensemble, like S5 (12 plain models, out-of-fold 0.8135, private 0.85525); validation could not tell it apart from the distilled one.",
      "num": "Leak-free: +0.71 mean (standard error 0.12) over 12 runs; ensembles 0.8085 → 0.8146 and 0.8252 → 0.8201.",
      "say": "For a single model it helps by 0.7 points, measured without leakage. For the ensemble it is not measurable, and my notebook says a plain ensemble would be equally defensible."
     },
     {
      "id": "hq-best-private",
      "t": "\"Why not your best private file?\"",
      "k": "check",
      "loc": "author notes",
      "sum": "Best private was S5 (plain 12-model, 0.85525); it was lowest on public when finals had to be chosen.",
      "what": "S5 = notebook <code>nppe1-cv12-r1</code>: 12 plain LoRA models on 5 folds, no distillation, family-balanced; clean out-of-fold 0.8135. Public 0.81356, private 0.85525. It broke no rule.",
      "why": "Finals are chosen before the private board opens. On public S5 was the lowest notebook file and below P1; the notebook guide asked for one T4 (S5 used two T4s, about 10.4 h on one); distillation looked better on public.",
      "gone": "Without this answer the choice looks careless. It was a reasoned choice by the public board, which turned out to be noise.",
      "change": "With S5 among the finals, the counted private score would have been up to 0.85525 instead of 0.84598.",
      "alt": "Choose by clean validation: S5's out-of-fold 0.8135 was the highest of any notebook and did not depend on the public board.",
      "num": "Public: P1 0.81688, S7 0.81566, S5 0.81356. Private: S5 0.85525 vs 0.84598.",
      "say": "I chose by the public board, and public differences of 0.3 points turned out to be noise. My clean validation already said the plain ensemble was as good. Next time I'd choose by cross-validation."
     },
     {
      "id": "hq-noise",
      "t": "\"Ablations are one run, one fold\"",
      "k": "check",
      "loc": "Cell 8 · cell 14",
      "sum": "True: seed noise is up to 0.8 points, so small effects are hints; the big effects are far outside it.",
      "what": "Fold 0, 2,000 documents, one run per setting.",
      "why": "Compute: each ablation is a 20–70 minute T4 run.",
      "gone": "Without a noise estimate, a +0.5 hint (like masking with one seed) would be taken as real.",
      "change": "Repeat each ablation with 2–3 seeds or on all 5 folds: 2 to 5 times the compute per question; not done.",
      "alt": "Paired comparisons on the same fold and seed (done: every ablation on fold 0, seed 42); significance tests over several seeds (Beyond the course).",
      "num": "Big effects: windows +2.6, LoRA vs head +1.9, encoder choice 2–6 points. Hints only: rank 64 vs 16 (+0.06), extra windows, geometric mean, EMA. Masking showed +0.5 then −0.5 with another seed.",
      "say": "Yes, and I treat anything under half a point as noise. The decisions that matter rest on effects of 2 to 6 points."
     },
     {
      "id": "hq-val-vs-lb",
      "t": "Validation 0.81 vs public / private",
      "k": "metric",
      "loc": "author notes",
      "sum": "Different models (teachers vs students) and different documents (training vs test); private is easier.",
      "what": "0.8095 scores the stage-1 teachers on training documents; the leaderboard scores the stage-2 students, each about 0.7 points stronger, on test documents. The private part was easier for everyone.",
      "why": "So a gap between validation and the leaderboard is not overfitting: overfitting would show validation well above the unseen-data score, and here it is the other way round.",
      "gone": "Without the out-of-fold validation, the only numbers would be the public board (0.3-point differences there were noise) and the leaky student scores.",
      "change": "Using the students' check scores (0.806–0.828) as validation would look better but be leaky, about three times the real gain (cell 14, 8.6).",
      "alt": "A nested validation for stage 2 (teachers that never saw the students' check folds), as in the leak-free test: clean, but more teacher runs.",
      "num": "0.8095 → public 0.81566 → private 0.84598. All 10 project submissions rose 1.8–4.2 points from public to private.",
      "say": "Validation measures the teachers on training documents; the leaderboard measures the students on test documents. The private part is simply easier for everyone."
     }
    ]
   }
  ]
 }
};
